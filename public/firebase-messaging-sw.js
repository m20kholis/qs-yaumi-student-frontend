importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js');

console.log('[firebase-messaging-sw.js] 🚀 Service Worker file loaded.');

const firebaseConfig = {
    apiKey: "AIzaSyCHPB-WyahSMlyIgJkjSqWv8EAHJuaaC1c",
    authDomain: "alabidin-payment-notification.firebaseapp.com",
    projectId: "alabidin-payment-notification",
    storageBucket: "alabidin-payment-notification.firebasestorage.app",
    messagingSenderId: "201051978488",
    appId: "1:201051978488:web:c8340ce4382b382349d90d",
    measurementId: "G-YZKH253VFS"
};

try {
    firebase.initializeApp(firebaseConfig);
    console.log('[firebase-messaging-sw.js] ✅ Firebase App Compat initialized.');
} catch (e) {
    console.error('[firebase-messaging-sw.js] ❌ Error initializing Firebase App Compat:', e);
}

const messaging = firebase.messaging();

// Siklus hidup Service Worker: Install & Activate
self.addEventListener('install', (event) => {
    console.log('[firebase-messaging-sw.js] 📦 Service Worker installing...');
});

self.addEventListener('activate', (event) => {
    console.log('[firebase-messaging-sw.js] ⚡ Service Worker activated.');
});

messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] 🌙 BACKGROUND PUSH RECEIVED:', payload);

    const title = payload.notification?.title || payload.data?.title || 'Informasi Sekolah';
    const body = payload.notification?.body || payload.data?.body || payload.data?.pesan || 'Pesan notifikasi baru untuk Anda.';

    const notificationOptions = {
        body: body,
        icon: '/icons/192.png',
        badge: '/icons/192.png',
        data: payload.data || {},
        tag: payload.data?.id || 'gelis-notification',
        renotify: true,
        vibrate: [200, 100, 200]
    };

    console.log('[firebase-messaging-sw.js] 🔔 Menampilkan native notification:', { title, notificationOptions });

    // Tampilkan notifikasi di tray browser / OS saat background
    self.registration.showNotification(title, notificationOptions);

    // Kirim pesan ke semua window client yang sedang terbuka (misal PWA di HP)
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
        console.log(`[firebase-messaging-sw.js] 📤 Menyiarkan ke ${windowClients.length} window client(s)...`);
        for (let i = 0; i < windowClients.length; i++) {
            windowClients[i].postMessage({
                type: 'FIREBASE_PUSH_EVENT',
                payload: payload
            });
        }
    });
});

// Menangani event klik notifikasi (saat aplikasi di background/tertutup)
self.addEventListener('notificationclick', function(event) {
    console.log('[firebase-messaging-sw.js] 👆 Notification click Received:', event);
    
    try {
        event.notification.close();
    } catch (e) {
        console.warn('Failed to close notification:', e);
    }

    const targetPath = event.notification?.data?.link || '/notification';
    const targetUrl = new URL(targetPath, self.location.origin).href;

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then((windowClients) => {
                for (let i = 0; i < windowClients.length; i++) {
                    const client = windowClients[i];
                    if (client.url && client.url.indexOf(self.location.origin) !== -1 && 'focus' in client) {
                        if ('navigate' in client) {
                            client.navigate(targetUrl);
                        }
                        return client.focus();
                    }
                }
                if (clients.openWindow) {
                    return clients.openWindow(targetUrl);
                }
            })
            .catch((err) => {
                console.error('Error handling notification click:', err);
                if (clients.openWindow) {
                    return clients.openWindow(targetUrl);
                }
            })
    );
});

