import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import './assets/tailwind.css'
import { registerSW } from 'virtual:pwa-register'
import { Capacitor } from '@capacitor/core'

if (!Capacitor.isNativePlatform()) {
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      console.log('%c🔄 [PWA] Versi baru ditemukan. Memperbarui Service Worker...', 'color: #00bcd4; font-weight: bold;')
      updateSW(true)
    },
    onOfflineReady() {
      console.log('%c✅ [PWA] Aplikasi siap dijalankan secara offline.', 'color: #4caf50;')
    }
  })
}

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')