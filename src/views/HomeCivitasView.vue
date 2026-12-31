<template>
  <div class="relative flex min-h-screen w-full flex-col bg-slate-50/50 pb-24 overflow-x-hidden text-slate-900">
    <!-- SHADCN TOP HEADER CIVITAS -->
    <header class="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 pt-3 pb-3">
      <div class="flex items-center justify-between">
        
        <!-- User Info -->
        <div class="flex items-center gap-2.5">
          <!-- Avatar Icon -->
          <div class="relative">
            <template v-if="loadingUser">
              <div class="w-10 h-10 rounded-xl bg-slate-200 animate-pulse"></div>
            </template>
            <template v-else>
              <div class="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-base shadow-xs ring-2 ring-slate-100">
                {{ dashboard.user?.nama?.charAt(0) || 'G' }}
              </div>
            </template>
            <div class="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></div>
          </div>

          <!-- Name & Role -->
          <div class="min-w-0">
            <template v-if="loadingUser">
              <div class="h-3 w-20 bg-slate-200 rounded animate-pulse mb-1.5"></div>
              <div class="h-4 w-32 bg-slate-300 rounded animate-pulse"></div>
            </template>
            <template v-else>
              <div class="flex items-center gap-1.5">
                <span class="inline-flex items-center px-1.5 py-0.2 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                  Civitas Guru
                </span>
              </div>
              <h1 class="text-sm font-bold text-slate-900 tracking-tight truncate max-w-[190px] mt-0.5">
                {{ dashboard.user?.nama }}
              </h1>
            </template>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center gap-1.5">
          <!-- Notification Bell -->
          <button
            @click="router.push('/notification')"
            class="relative w-9 h-9 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 hover:text-slate-950 transition-all active:scale-95 shadow-2xs"
            title="Notifikasi"
          >
            <i class="bx bx-bell text-lg" :class="{ 'shake-bell text-rose-600': isRinging }"></i>
            <span
              v-if="unreadCount > 0"
              class="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white animate-pulse"
            ></span>
          </button>
        </div>
      </div>
    </header>

    <!-- CONTENT BODY -->
    <main class="px-4 py-3 space-y-4">
      <!-- HOME SLIDER -->
      <div v-if="dashboard.slider && dashboard.slider.length" class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <HomeSlider :slider="dashboard.slider" />
      </div>

      <!-- KEUANGAN GURU -->
      <Keuangan
        :tabungan="dashboard.tabungan"
        :emoney="dashboard.emoney"
        :loading="loadingUser"
      />

      <!-- QUICK MENU -->
      <QuickMenu />
    </main>

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import api from '../api/axios'
import HomeSlider from '../components/HomeSlider.vue'
import Keuangan from '../components/Keuangan.vue'
import QuickMenu from '../components/QuickMenu.vue'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

const dashboard = ref({
  user: null,
  slider: [],
  tabungan: 0,
  emoney: 0
})

const loadingUser = ref(true)
const unreadCount = ref(0)
const isRinging = ref(false)

const fetchDashboard = async () => {
  loadingUser.value = true
  try {
    const response = await api.post('/dashBoard/civitas')
    dashboard.value = response.data
  } catch (e) {
    console.error('Error fetchDashboard civitas:', e)
  } finally {
    loadingUser.value = false
  }
}

const fetchUnreadCount = async () => {
  try {
    const res = await api.post('/notifications/unread-count')
    unreadCount.value = res.data.unread_count || 0
  } catch (err) {
    console.warn('Gagal ambil unread count')
  }
}

const handleRealtimeNotification = () => {
  unreadCount.value++
  isRinging.value = true
  setTimeout(() => {
    isRinging.value = false
  }, 1000)
}

onMounted(() => {
  fetchDashboard()
  fetchUnreadCount()
  window.addEventListener('new-firebase-notification', handleRealtimeNotification)
})

onUnmounted(() => {
  window.removeEventListener('new-firebase-notification', handleRealtimeNotification)
})
</script>