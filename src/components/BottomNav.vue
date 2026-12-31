<template>
  <nav
    v-if="shouldShowNav"
    class="fixed bottom-0 left-0 right-0 z-40 max-w-[430px] mx-auto bg-white/95 backdrop-blur-xl border-t border-slate-200/60 shadow-[0_-2px_12px_rgba(0,0,0,0.04)]"
  >
    <div class="flex items-center justify-around h-14 px-1 max-w-[430px] mx-auto">
      <button
        v-for="item in navItems"
        :key="item.path"
        @click="navigate(item.path)"
        class="flex flex-col items-center justify-center min-w-[54px] h-full gap-0.5 transition-colors duration-150 cursor-pointer"
        :class="isActive(item.path) ? 'text-emerald-800 font-bold' : 'text-slate-500 hover:text-emerald-800 font-medium'"
      >
        <!-- Icon dengan badge notifikasi (tanpa background pill) -->
        <div class="relative flex items-center justify-center">
          <i :class="[item.icon, 'text-[22px] leading-none transition-transform duration-150']"></i>

          <!-- Unread Badge on Notification -->
          <span
            v-if="item.badge && unreadCount > 0"
            class="absolute -top-1 -right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white animate-pulse"
          ></span>
        </div>

        <!-- Label -->
        <span class="text-[10px] leading-tight transition-colors duration-150 tracking-tight">
          {{ item.label }}
        </span>
      </button>
    </div>
  </nav>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const unreadCount = ref(0)

const isCivitas = computed(() => auth.role === 'guru')

const shouldShowNav = computed(() => {
  const hiddenOn = ['/login']
  return !hiddenOn.includes(route.path)
})

const navItems = computed(() => {
  if (isCivitas.value) {
    return [
      { label: 'Beranda', path: '/home/civitas', icon: 'bx bx-home-alt-2' },
      { label: 'Akademik', path: '/akademik', icon: 'bx bx-book-open' },
      { label: 'E-Money', path: '/emoney/civitas', icon: 'bx bx-credit-card' },
      { label: 'Notifikasi', path: '/notification', icon: 'bx bx-bell', badge: true },
      { label: 'Profil', path: '/profile', icon: 'bx bx-user' }
    ]
  }

  return [
    { label: 'Beranda', path: '/home', icon: 'bx bx-home-alt-2' },
    { label: 'Tahfidz', path: '/tahfidz', icon: 'bx bx-book-open' },
    { label: 'Daily', path: '/daily', icon: 'bx bx-calendar-check' },
    { label: 'Feed', path: '/feed', icon: 'bx bx-news' },
    { label: 'Chat AI', path: '/chat-ai', icon: 'bx bx-bot' }
  ]
})

const isActive = (path) => {
  if (path === '/chat-ai') {
    return route.path === '/chat-ai'
  }

  // Jika sedang di halaman riwayat (riwayat-akademik, daily/riwayat, riwayat), menu yang aktif diarahkan sesuai halaman induk
  const isRiwayatPage = route.path === '/riwayat-akademik' || 
                        route.path.startsWith('/daily/riwayat') || 
                        route.path === '/riwayat'
  if (isRiwayatPage) {
    return path === '/daily'
  }

  if (path === '/home' || path === '/home/civitas') {
    return route.path === '/home' || route.path === '/home/civitas'
  }
  return route.path.startsWith(path)
}

const navigate = (path) => {
  if (route.path !== path) {
    router.push(path)
  }
}

onMounted(() => {
  // Listen for incoming notifications to update badge
  window.addEventListener('new-firebase-notification', () => {
    unreadCount.value++
  })
})
</script>
