import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage, isSupported, deleteToken } from "firebase/messaging";
import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";
import { LocalNotifications } from "@capacitor/local-notifications";

export const DEFAULT_NOTIFICATION_CHANNEL_ID = "gelis_umum_channel";
export const TAHFIDZ_NOTIFICATION_CHANNEL_ID = "gelis_tahfidz_channel";
export const YAUMI_NOTIFICATION_CHANNEL_ID = "gelis_yaumi_channel";
const NATIVE_FCM_TOKEN_KEY = "native_fcm_token";

export const isTahfidzNotification = (data = {}) => {
    const tipe = String(data?.tipe || data?.jenis || "").toLowerCase();
    const link = String(data?.link || "").toLowerCase();
    return tipe === "akademik" || link.startsWith("/akademik");
};

export const isNativeApp = () => Capacitor.isNativePlatform();

let nativeChannelReady = false;
let nativeListenersInitialized = false;
let nativeMessageCallback = null;
let nativeActionCallback = null;

export const ensureNativeNotificationChannel = async () => {
    if (!isNativeApp() || nativeChannelReady) return;
    try {
        const channels = [
            {
                id: DEFAULT_NOTIFICATION_CHANNEL_ID,
                name: "Notifikasi Umum Gelis",
                description: "Notifikasi penting tagihan, dan informasi sekolah",
                sound: "umum_notification_sound",
            },
            {
                id: TAHFIDZ_NOTIFICATION_CHANNEL_ID,
                name: "Notifikasi Tahfidz",
                description: "Notifikasi setoran hafalan, nilai, dan tugas akademik tahfidz",
                sound: "tahfidz_notification",
            },
            {
                id: YAUMI_NOTIFICATION_CHANNEL_ID,
                name: "Notifikasi Yaumi",
                description: "Notifikasi aktivitas harian yaumi",
                sound: "yaumi_notification",
            },
        ];

        for (const ch of channels) {
            await PushNotifications.createChannel({
                id: ch.id,
                name: ch.name,
                description: ch.description,
                importance: 5,
                visibility: 1,
                sound: ch.sound,
                vibration: true,
                lights: true,
                lightColor: "#2892EB"
            });
            await LocalNotifications.createChannel({
                id: ch.id,
                name: ch.name,
                description: ch.description,
                importance: 5,
                visibility: 1,
                sound: ch.sound,
                vibration: true,
                lights: true,
                lightColor: "#2892EB"
            });
        }
        nativeChannelReady = true;
    } catch (err) {
        console.warn("[Native Push] Gagal membuat notification channel:", err);
    }
};

const setupNativeListeners = () => {
    if (!isNativeApp() || nativeListenersInitialized) return;
    nativeListenersInitialized = true;

    PushNotifications.addListener("pushNotificationReceived", (notification) => {
        if (nativeMessageCallback) {
            nativeMessageCallback({
                notification: {
                    title: notification.title,
                    body: notification.body
                },
                data: notification.data || {},
                messageId: notification.id
            });
        }
    });

    PushNotifications.addListener("pushNotificationActionPerformed", (action) => {
        const data = action.notification?.data || {};
        if (nativeActionCallback) {
            nativeActionCallback(data);
        }
    });

    LocalNotifications.addListener("localNotificationActionPerformed", (action) => {
        const data = action.notification?.extra || {};
        if (nativeActionCallback) {
            nativeActionCallback(data);
        }
    });
};

export const onNotificationAction = (callback) => {
    nativeActionCallback = callback;
    if (isNativeApp()) {
        setupNativeListeners();
    }
};

export const clearNativeNotifications = async () => {
    if (!isNativeApp()) return;
    try {
        await PushNotifications.removeAllDeliveredNotifications();
        await LocalNotifications.removeAllDeliveredNotifications();
    } catch (err) {
        console.warn("[Native Push] Gagal membersihkan notifikasi:", err);
    }
};

export const showNativeLocalNotification = async ({ title, body, data = {} }) => {
    if (!isNativeApp()) return;
    try {
        await ensureNativeNotificationChannel();
        const perm = await LocalNotifications.checkPermissions();
        if (perm.display !== "granted") {
            const req = await LocalNotifications.requestPermissions();
            if (req.display !== "granted") return;
        }
        const useTahfidz = isTahfidzNotification(data);
        const channelId = useTahfidz ? TAHFIDZ_NOTIFICATION_CHANNEL_ID : DEFAULT_NOTIFICATION_CHANNEL_ID;
        const soundFile = useTahfidz ? "tahfidz_notification.ogg" : "umum_notification_sound.ogg";
        await LocalNotifications.schedule({
            notifications: [
                {
                    id: Math.floor(Date.now() % 2147483647),
                    title,
                    body,
                    channelId,
                    sound: soundFile,
                    smallIcon: "ic_stat_notification",
                    iconColor: "#2892EB",
                    extra: data
                }
            ]
        });
    } catch (err) {
        console.warn("[Native Push] Gagal menampilkan local notification:", err);
    }
};

const requestNativeFirebaseToken = async () => {
    await ensureNativeNotificationChannel();
    setupNativeListeners();

    let permStatus = await PushNotifications.checkPermissions();
    if (permStatus.receive === "prompt") {
        permStatus = await PushNotifications.requestPermissions();
    }
    if (permStatus.receive !== "granted") {
        console.warn("[Native Push] Izin notifikasi ditolak:", permStatus.receive);
        return null;
    }

    return new Promise((resolve) => {
        let settled = false;
        let regListener = null;
        let errListener = null;

        const finish = (value) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            regListener?.remove?.();
            errListener?.remove?.();
            resolve(value);
        };

        const timer = setTimeout(() => {
            console.warn("[Native Push] Timeout menunggu FCM registration token.");
            finish(localStorage.getItem(NATIVE_FCM_TOKEN_KEY) || null);
        }, 15000);

        Promise.all([
            PushNotifications.addListener("registration", (token) => {
                if (token?.value) {
                    localStorage.setItem(NATIVE_FCM_TOKEN_KEY, token.value);
                    finish(token.value);
                } else {
                    finish(null);
                }
            }),
            PushNotifications.addListener("registrationError", (err) => {
                console.error("[Native Push] Registration error:", err);
                finish(null);
            })
        ]).then(([r, e]) => {
            regListener = r;
            errListener = e;
            return PushNotifications.register();
        }).catch((err) => {
            console.error("[Native Push] Gagal memanggil register():", err);
            finish(null);
        });
    });
};

const firebaseConfig = {
    apiKey: "AIzaSyCHPB-WyahSMlyIgJkjSqWv8EAHJuaaC1c",
    authDomain: "alabidin-payment-notification.firebaseapp.com",
    projectId: "alabidin-payment-notification",
    storageBucket: "alabidin-payment-notification.firebasestorage.app",
    messagingSenderId: "201051978488",
    appId: "1:201051978488:web:c8340ce4382b382349d90d",
    measurementId: "G-YZKH253VFS"
};

let app = null;
if (!isNativeApp()) {
    console.log("%c🔥 [Firebase] Memulai Inisialisasi Firebase App...", "color: #ff9800; font-weight: bold;", {
        projectId: firebaseConfig.projectId,
        messagingSenderId: firebaseConfig.messagingSenderId,
        appId: firebaseConfig.appId
    });

    try {
        app = initializeApp(firebaseConfig);
        console.log("%c✅ [Firebase] Firebase App Berhasil Diinisialisasi.", "color: #4caf50; font-weight: bold;");
    } catch (initErr) {
        console.error("%c❌ [Firebase] Gagal Inisialisasi Firebase App:", "color: #f44336; font-weight: bold;", initErr);
    }
}

let messaging = null;
let requestingTokenPromise = null;

export const requestFirebaseToken = async () => {
    if (requestingTokenPromise) {
        return requestingTokenPromise;
    }

    requestingTokenPromise = (async () => {
        if (isNativeApp()) {
            try {
                return await requestNativeFirebaseToken();
            } catch (err) {
                console.error("[Native Push] Error fatal saat mengambil token:", err);
                return null;
            } finally {
                requestingTokenPromise = null;
            }
        }

        console.log("%c🔥 [Firebase] requestFirebaseToken() dipanggil...", "color: #2196f3; font-weight: bold;");
        try {
            console.log("%c🔍 [Firebase 1/5] Mengecek dukungan Firebase Messaging di browser...", "color: #03a9f4;");
            const supported = await isSupported();
            if (!supported) {
                console.error("%c❌ [Firebase] Browser ini TIDAK mendukung Firebase Messaging (Service Worker / Push API tidak tersedia).", "color: #f44336; font-weight: bold;");
                return null;
            }
            console.log("%c✅ [Firebase 1/5] Browser mendukung Firebase Messaging!", "color: #4caf50;");

            if (!messaging && app) {
                messaging = getMessaging(app);
                console.log("%c✅ [Firebase] Messaging instance berhasil dibuat.", "color: #4caf50;");
            }

            console.log("%c🔔 [Firebase 2/5] Status izin Notifikasi browser saat ini:", "color: #9c27b0; font-weight: bold;", Notification.permission);
            let permission = Notification.permission;
            if (permission === 'default') {
                console.log("%c🔔 [Firebase 2/5] Meminta izin notifikasi dari pengguna (popup dialog)...", "color: #9c27b0;");
                permission = await Notification.requestPermission();
                console.log("%c🔔 [Firebase 2/5] Hasil respons pengguna:", "color: #9c27b0; font-weight: bold;", permission);
            }

            if (permission !== 'granted') {
                console.warn("%c⚠️ [Firebase 2/5] Izin notifikasi DITOLAK atau DIBLOKIR (" + permission + ")! Notifikasi tidak dapat diterima sampai izin diberikan di pengaturan browser.", "background: #fff3e0; color: #e65100; font-weight: bold; padding: 4px;");
                return null;
            }
            console.log("%c✅ [Firebase 2/5] Izin notifikasi DIIZINKAN (granted)!", "color: #4caf50; font-weight: bold;");

            let swRegistration = null;
            if ('serviceWorker' in navigator) {
                console.log("%c⚙️ [Firebase 3/5] Mendaftarkan Service Worker /firebase-messaging-sw.js dengan scope terisolasi...", "color: #00bcd4;");
                try {
                    // Bersihkan Service Worker lama jika pernah terdaftar di root scope '/' agar tidak bentrok dengan Workbox PWA
                    const allRegs = await navigator.serviceWorker.getRegistrations();
                    for (const reg of allRegs) {
                        if (reg.active?.scriptURL?.includes('firebase-messaging-sw.js') && reg.scope === window.location.origin + '/') {
                            console.log("%c🧹 [Firebase] Unregister legacy Firebase SW dengan scope '/'", "color: #ff9800;");
                            await reg.unregister();
                        }
                    }

                    // Daftarkan Service Worker Firebase dengan scope terisolasi khusus Firebase
                    swRegistration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', { 
                        scope: '/firebase-cloud-messaging-push-scope' 
                    });
                    console.log("%c✅ [Firebase 3/5] Service Worker terdaftar:", "color: #4caf50;", {
                        scope: swRegistration.scope,
                        active: swRegistration.active ? 'Aktif' : 'Belum aktif',
                    });

                    // Tunggu hingga Service Worker aktif
                    await navigator.serviceWorker.ready;
                    console.log("%c✅ [Firebase 3/5] Service Worker READY!", "color: #4caf50; font-weight: bold;");
                } catch (swErr) {
                    console.error("%c❌ [Firebase 3/5] Gagal mendaftarkan Service Worker:", "color: #f44336; font-weight: bold;", swErr);
                }
            } else {
                console.warn("%c⚠️ [Firebase 3/5] Service Worker tidak didukung oleh navigator browser ini.", "color: #ff9800;");
            }

            console.log("%c🔑 [Firebase 4/5] Mengambil FCM Registration Token dari Google FCM Server...", "color: #ff5722; font-weight: bold;");
            const token = await getToken(messaging, {
                vapidKey: "BF26aga93lyycwCh54_piM4ehcpNhR_3wJUbfxyX_p5fnGy8j6F3-d4zVh-VJ_IWIm06NwnLGrloimGyA4avVrk",
                serviceWorkerRegistration: swRegistration
            });

            if (token) {
                console.log("%c🎉 [Firebase 5/5] FCM Token BERHASIL Diperoleh!", "background: #1b5e20; color: #a5d6a7; font-size: 13px; font-weight: bold; padding: 4px 8px; border-radius: 4px;");
                console.log("%c📋 [FCM Token Lengkap]:", "color: #2196f3; font-weight: bold;", token);
                return token;
            } else {
                console.warn("%c❌ [Firebase 5/5] getToken() tidak menghasilkan token (hasil kosong).", "color: #f44336; font-weight: bold;");
            }
        } catch (error) {
            console.error("%c❌ [Firebase] Error Fatal saat mengambil token:", "color: #f44336; font-weight: bold;", error);
        } finally {
            requestingTokenPromise = null;
        }
        return null;
    })();
    return requestingTokenPromise;
};

export const removeFirebaseToken = async () => {
    if (isNativeApp()) {
        const cached = localStorage.getItem(NATIVE_FCM_TOKEN_KEY) || null;
        try {
            await PushNotifications.unregister();
        } catch (err) {
            console.warn("[Native Push] Gagal unregister:", err);
        }
        localStorage.removeItem(NATIVE_FCM_TOKEN_KEY);
        return cached;
    }

    try {
        console.log("%c🗑️ [Firebase] Mengambil token saat ini sebelum dihapus...", "color: #ff9800;");
        const supported = await isSupported();
        if (!supported) return null;

        if (!messaging && app) messaging = getMessaging(app);

        const currentToken = await Promise.race([
            getToken(messaging, {
                vapidKey: "BF26aga93lyycwCh54_piM4ehcpNhR_3wJUbfxyX_p5fnGy8j6F3-d4zVh-VJ_IWIm06NwnLGrloimGyA4avVrk"
            }),
            new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 3000))
        ]).catch(() => null);

        console.log("%c✅ [Firebase] Token berhasil diperoleh untuk dihapus di backend:", "color: #4caf50;", currentToken);
        return currentToken;
    } catch (error) {
        console.error("❌ An error occurred while removing token: ", error);
        return null;
    }
};

export const removeFirebaseTokenLocal = async () => {
    if (isNativeApp()) {
        try {
            await PushNotifications.unregister();
        } catch (err) {
            console.warn("[Native Push] Gagal unregister lokal:", err);
        }
        localStorage.removeItem(NATIVE_FCM_TOKEN_KEY);
        return true;
    }

    try {
        console.log("%c🗑️ [Firebase] Menghapus FCM token lokal pada browser ini...", "color: #ff9800;");
        const supported = await isSupported();
        if (!supported) return false;

        if (!messaging && app) messaging = getMessaging(app);

        const deleted = await deleteToken(messaging);
        console.log("%c✅ [Firebase] FCM token lokal berhasil dihapus:", "color: #4caf50;", deleted);
        return deleted;
    } catch (error) {
        console.error("❌ [Firebase] Failed to delete local FCM token:", error);
        return false;
    }
};

export const onMessageListener = async (callback) => {
    if (isNativeApp()) {
        nativeMessageCallback = callback;
        setupNativeListeners();
        return;
    }

    try {
        const supported = await isSupported();
        if (!supported) {
            console.warn("⚠️ [Firebase] onMessageListener: Browser tidak support Firebase Messaging.");
            return;
        }
        if (!messaging && app) messaging = getMessaging(app);

        console.log("%c🎧 [Firebase] Listener onMessage (Foreground) AKTIF & siap menerima push notification.", "color: #4caf50; font-weight: bold;");

        return onMessage(messaging, (payload) => {
            console.log("%c📬 [Firebase] Pesan Diterima via Foreground Listener (onMessage):", "background: #2e7d32; color: #fff; font-size: 13px; font-weight: bold; padding: 3px 6px;", payload);
            callback(payload);
        });
    } catch (e) {
        console.error("❌ [Firebase] Gagal memasang onMessage listener:", e);
    }
};
