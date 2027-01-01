importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js');

console.log('[firebase-messaging-sw.js] 🚀 Service Worker file loaded.');

const firebaseConfig = {
    apiKey: "AIzaSyAcm44ELF6WS4IZlZb27y71OM8L_gxD3YE",
    authDomain: "qs-yaumi-a9171.firebaseapp.com",
    projectId: "qs-yaumi-a9171",
    storageBucket: "qs-yaumi-a9171.firebasestorage.app",
    messagingSenderId: "293619722545",
    appId: "1:293619722545:web:65ccb0abae53fd818c6810",
    measurementId: "G-G60FP5R1T3"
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

