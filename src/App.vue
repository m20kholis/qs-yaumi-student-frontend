<script setup>
import { onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  onMessageListener,
  isNativeApp,
  clearNativeNotifications,
  showNativeLocalNotification,
  onNotificationAction
} from './firebase';
import axios from 'axios';

const router = useRouter();

let isUpdatingVersion = false;

// State untuk memeriksa versi terbaru dari server dan membersihkan cache secara otomatis
const checkVersion = async () => {
  if (isNativeApp()) return;
  if (isUpdatingVersion) return;
  try {
    const response = await fetch('/version.json?t=' + Date.now(), {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache'
      }
    });

    if (!response.ok) return;
    const data = await response.json();
    
    if (data && data.version) {
      const storedVersion = localStorage.getItem('app_version');

      // Jika versi di server berbeda dari versi yang tersimpan di browser perangkat pengguna
      if (storedVersion && data.version !== storedVersion) {
        isUpdatingVersion = true;
        console.log(`%c🔄 [Auto-Update] Versi baru terdeteksi (${data.version} != ${storedVersion}). Membersihkan cache & memuat ulang...`, 'color: #ff9800; font-weight: bold;');
        
        // Simpan versi baru sebelum reload agar tidak terjadi loop
        localStorage.setItem('app_version', data.version);

        // 1. Bersihkan seluruh Cache Storage browser (Workbox precache JS/CSS lama)
        if ('caches' in window) {
          try {
            const cacheNames = await caches.keys();
            for (const name of cacheNames) {
              await caches.delete(name);
              console.log(`🧹 Cache '${name}' berhasil dihapus.`);
            }
          } catch (cErr) {
            console.warn('Gagal menghapus cache storage:', cErr);
          }
        }

        // 2. Perbarui pendaftaran Service Worker PWA
        if ('serviceWorker' in navigator) {
          try {
            const registrations = await navigator.serviceWorker.getRegistrations();
            for (const reg of registrations) {
              if (reg.active?.scriptURL && !reg.active.scriptURL.includes('firebase-messaging-sw.js')) {
                await reg.update();
              }
            }
          } catch (swErr) {
            console.warn('Gagal update SW:', swErr);
          }
        }

        // 3. Reload halaman secara otomatis ke versi terbaru
        setTimeout(() => {
          window.location.reload();
        }, 300);
        return;
      }

      // Jika pertama kali buka aplikasi, simpan versi saat ini
      if (!storedVersion) {
        localStorage.setItem('app_version', data.version);
      }
    }
  } catch (e) {
    // Abaikan jika jaringan sedang offline
  }
};

let versionInterval;
let heartbeatInterval;

const sendHeartbeat = async () => {
  // Hanya jalankan request jika aplikasi sedang tampil di layar HP (tidak di-minimize)
  if (document.visibilityState === 'visible') {
    // Sesuaikan cara Anda mengambil token Sanctum (dari localStorage, sessionStorage, atau Pinia)
    const token = localStorage.getItem('token'); 

    if (token) {
      try {
        // awai fetch ...
        await axios.get('https://qs-yaumi.gelis.app/api/student/ping', {
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (e) {
        console.error('[Heartbeat] Gagal mengirim ping status aktif:', e);
      }
    }
  }
};

const clearNotifications = async () => {
  if (isNativeApp()) {
    await clearNativeNotifications();
    return;
  }
  // Membersihkan notifikasi ketika aplikasi di buka agar notifbar bersih
  if ('serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (const registration of registrations) {
        if (registration.getNotifications) {
          const notifications = await registration.getNotifications();
          notifications.forEach(notification => notification.close());
        }
      }
    } catch (error) {
      console.error('Failed to clear notifications:', error);
    }
  }
};

// Event listener saat aplikasi kembali dibuka (di-resume dari background)
document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === 'visible') {
        clearNotifications();
        checkVersion();
    }
});

onMounted(() => {
  // Bersihkan notifikasi saat pertama kali komponen diload
  clearNotifications();

  // Cek versi setiap 5 menit (300000 milidetik)
  checkVersion();
  versionInterval = setInterval(checkVersion, 300000);

  // Jalankan heartbeat saat aplikasi pertama kali dibuka
  sendHeartbeat();
  // Set interval heartbeat setiap 3 menit (180000 milidetik)
  heartbeatInterval = setInterval(sendHeartbeat, 180000);

  // Memeriksa status autentikasi & inisialisasi Firebase Push
  console.log("%c🚀 [App.vue] Memeriksa status autentikasi untuk push notifikasi...", "color: #3f51b5; font-weight: bold;");
  const persistentAuthToken = localStorage.getItem('token');
  
  // Opsi A: Hanya sinkronkan FCM Token jika login dengan "Tetap login" (token tersimpan di localStorage)
  if (persistentAuthToken) {
    console.log("%c👤 [App.vue] User sedang login (Tetap Login aktif). Memulai sinkronisasi FCM Token...", "color: #3f51b5;");
    import('./firebase').then(({ requestFirebaseToken }) => {
      requestFirebaseToken().then((fcm_token) => {
        if (fcm_token) {
           console.log("%c📡 [App.vue] Mengirim FCM Token ke backend API POST /fcm-token ...", "color: #00bcd4; font-weight: bold;", { fcm_token });
           import('./api/axios').then(({ default: api }) => {
             api.post('/fcm-token', { fcm_token })
               .then((res) => {
                 sessionStorage.setItem('fcm_token_synced', fcm_token);
                 console.log("%c✅ [App.vue] FCM Token BERHASIL disinkronkan ke Database Backend!", "background: #1b5e20; color: #a5d6a7; font-weight: bold; padding: 3px 6px; border-radius: 4px;", res.data);
               })
               .catch(e => {
                 console.error("%c❌ [App.vue] Gagal mengirim FCM Token ke Backend Database:", "color: #f44336; font-weight: bold;", e);
               });
           });
        } else {
           console.warn("%c⚠️ [App.vue] FCM Token tidak didapatkan dari requestFirebaseToken.", "color: #ff9800;");
        }
      }).catch(e => console.error("❌ [App.vue] Error saat eksekusi requestFirebaseToken:", e));
    });
  } else {
    console.log("%cℹ️ [App.vue] Tidak ada sesi login aktif. Menghapus FCM token lokal...", "color: #795548;");
    import('./firebase').then(({ removeFirebaseTokenLocal }) => {
      removeFirebaseTokenLocal();
    });
  }

  let lastHandledMessageId = null;
  let lastHandledTime = 0;

  const playSyntheticChime = () => {
    try {
      console.log("%c🎹 [Audio] Menjalankan Web Audio API Dual-Tone Chime...", "color: #ff9800;");
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        console.warn("[Audio] Web Audio API tidak disupport di browser ini.");
        return;
      }
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const now = ctx.currentTime;
      // Tone 1: E5 (659.25 Hz)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, now);
      gain1.gain.setValueAtTime(0.3, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.35);

      // Tone 2: G5 (783.99 Hz)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(783.99, now + 0.12);
      gain2.gain.setValueAtTime(0.35, now + 0.12);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.12);
      osc2.stop(now + 0.55);
      console.log("%c✅ [Audio] Web Audio API Dual-Tone Chime selesai diputar.", "color: #4caf50;");
    } catch (err) {
      console.warn('[Audio] Failed to play synthetic chime:', err);
    }
  };

  const playNotificationSound = (data = {}) => {
    try {
      const tipe = String(data?.tipe || data?.jenis || '').toLowerCase();
      const link = String(data?.link || '').toLowerCase();
      const isTahfidz = tipe === 'akademik' || link.startsWith('/akademik');
      const soundPath = isTahfidz ? '/sound/tahfidz_notification.ogg' : '/sound/umum_notification_sound.ogg';
      console.log(`%c🔊 [Audio] Memulai pemutaran audio file ${soundPath} ...`, "color: #00bcd4; font-weight: bold;");
      const audio = new Audio(soundPath);
      audio.volume = 1.0;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          console.log("%c✅ [Audio] File MP3 notifikasi berhasil berbunyi!", "color: #4caf50; font-weight: bold;");
        }).catch((err) => {
          console.warn('%c⚠️ [Audio] File MP3 dicegah oleh Autoplay Policy browser:', "color: #ff9800;", err);
          console.log("%c💡 [Audio] Beralih otomatis ke Web Audio Synthesizer...", "color: #03a9f4;");
          playSyntheticChime();
        });
      }
    } catch (e) {
      console.warn('[Audio] Exception saat memutar MP3:', e);
      playSyntheticChime();
    }
  };

  const handleIncomingPushPayload = (payload, source = 'Foreground onMessage') => {
    if (!payload) return;

    const title = payload.notification?.title || payload.data?.title || 'Informasi Sekolah';
    const body = payload.notification?.body || payload.data?.body || payload.data?.pesan || 'Pesan notifikasi baru untuk Anda.';
    const targetLink = payload.data?.link || '/notification';
    
    // Extract unique identifier consistently
    const msgId = payload.data?.id || payload.data?.notif_id || payload.messageId || (title + '_' + body);
    const now = Date.now();
    if (msgId && msgId === lastHandledMessageId && (now - lastHandledTime < 3000)) {
      console.log('%c⚡ [App.vue] Notifikasi duplikat diabaikan (kurang dari 3 detik):', 'color: #9e9e9e;', msgId);
      return;
    }
    lastHandledMessageId = msgId;
    lastHandledTime = now;

    console.log(`%c🔥 [FCM PUSH RECEIVED] Sumber: ${source}`, 'background: #00e676; color: #000; font-size: 14px; font-weight: bold; padding: 4px 10px; border-radius: 4px;', {
      waktu: new Date().toLocaleTimeString(),
      sumber: source,
      title: title,
      body: body,
      link: targetLink,
      rawPayload: payload
    });

    // 1. Mainkan Suara Notifikasi di Browser (di native APK suara diatur oleh channel/local notification)
    if (!isNativeApp()) {
      playNotificationSound(payload.data || {});
    }

    // 2. Tampilkan Notification sesuai platform
    if (isNativeApp()) {
      showNativeLocalNotification({
        title,
        body,
        data: payload.data || {}
      });
    } else if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      console.log("%c🔔 [App.vue] Menampilkan notifikasi browser/sistem...", "color: #2196f3;");
      const notifOptions = {
        body: body,
        icon: '/icons/192.png',
        badge: '/icons/192.png',
        data: payload.data || {},
        tag: payload.data?.id || 'gelis-notification',
        renotify: true,
        vibrate: [200, 100, 200]
      };

      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistration().then((registration) => {
          if (registration) {
            registration.showNotification(title, notifOptions);
          } else {
            try { new Notification(title, notifOptions); } catch (e) {}
          }
        }).catch(() => {
          try { new Notification(title, notifOptions); } catch (e) {}
        });
      } else {
        try { new Notification(title, notifOptions); } catch (e) {}
      }
    } else {
      console.warn("%c⚠️ [App.vue] System notification tidak ditampilkan karena izin browser bernilai: " + Notification.permission, "color: #ff9800;");
    }

    // 3. Siarkan Notifikasi ke seluruh komponen (agar icon lonceng bergoyang dan data realtime masuk)
    console.log("%c📢 [App.vue] Menyiarkan event 'new-firebase-notification' ke seluruh komponen (icon lonceng)...", "color: #607d8b;");
    window.dispatchEvent(new CustomEvent('new-firebase-notification', { detail: payload }));
  };

  // 1. Tangkap Notifikasi via Firebase Messaging Client Listener (Foreground)
  console.log("%c🎧 [App.vue] Memasang listener onMessage (Foreground)...", "color: #009688;");
  onMessageListener((payload) => {
    handleIncomingPushPayload(payload, 'Foreground onMessage');
  });

  // 1b. Tangkap aksi tap notifikasi di Android Native (termasuk saat dibuka dari kondisi tertutup)
  onNotificationAction((data) => {
    const targetLink = data?.link || '/notification';
    router.push(targetLink).catch(() => {});
  });

  // 2. Tangkap Notifikasi via Service Worker Message Event (Khusus PWA / Background resume)
  if ('serviceWorker' in navigator) {
    console.log("%c📥 [App.vue] Memasang ServiceWorker message event listener...", "color: #009688;");
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'FIREBASE_PUSH_EVENT') {
        console.log("%c📥 [App.vue] Pesan diterima dari Service Worker via FIREBASE_PUSH_EVENT:", "color: #00bcd4; font-weight: bold;", event.data);
        handleIncomingPushPayload(event.data.payload, 'ServiceWorker Background Event');
      }
    });
  }

  // Sediakan Helper Debug di window untuk pengujian manual dari Console DevTools
  window.debugFirebase = {
    testSound: () => {
      console.log("%c🧪 [Debug] Memutar audio notifikasi secara manual...", "color: #e91e63; font-weight: bold;");
      playNotificationSound();
    },
    testChime: () => {
      console.log("%c🧪 [Debug] Memutar Web Audio chime synthesizer secara manual...", "color: #e91e63; font-weight: bold;");
      playSyntheticChime();
    },
    testNotif: (title = 'Tes Notifikasi Gelis', pesan = 'Ini adalah tes notifikasi masuk dengan suara.') => {
      console.log("%c🧪 [Debug] Menjalankan simulasi notifikasi masuk...", "color: #e91e63; font-weight: bold;");
      handleIncomingPushPayload({
        notification: { title, body: pesan },
        data: { id: 'test-' + Date.now(), title, body: pesan, link: '/notification' }
      }, 'Simulasi Console Debug');
    },
    getToken: () => {
      console.log("%c🧪 [Debug] Mengambil FCM token manual...", "color: #e91e63; font-weight: bold;");
      import('./firebase').then(({ requestFirebaseToken }) => requestFirebaseToken().then(t => console.log("%c📋 FCM Token:", "color: #00e676; font-weight: bold;", t)));
    },
    status: () => {
      console.table({
        'Notification Permission': Notification.permission,
        'Service Worker Supported': 'serviceWorker' in navigator,
        'Auth Token Present': !!(localStorage.getItem('token') || sessionStorage.getItem('token')),
        'FCM Token Synced (Session)': sessionStorage.getItem('fcm_token_synced') || 'Belum'
      });
    }
  };

  console.log("%c🛠️ [Firebase Debug Helper Aktif] Anda dapat mengetik di console:%c\n• window.debugFirebase.testSound()\n• window.debugFirebase.testNotif()\n• window.debugFirebase.getToken()\n• window.debugFirebase.status()", "color: #9c27b0; font-weight: bold;", "color: #2196f3;");
})

onUnmounted(() => {
  if (versionInterval) clearInterval(versionInterval);
  // Bersihkan interval heartbeat saat komponen dilepas agar tidak memory leak
  if (heartbeatInterval) clearInterval(heartbeatInterval);
})

import BottomNav from './components/BottomNav.vue'
</script>

<template>
  <div class="relative w-full max-w-[430px] mx-auto min-h-screen bg-white shadow-xl border-x border-slate-200/60">
    <router-view />
    <BottomNav />
  </div>
</template>