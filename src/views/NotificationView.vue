<template>
  <div class="relative flex min-h-screen w-full max-w-[430px] mx-auto flex-col bg-[#f8f9fc] overflow-x-hidden pb-28 text-slate-800">
    
    <header class="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-[0_1px_8px_rgba(0,0,0,0.03)]">
      <div class="h-16 px-4 flex items-center justify-between gap-2 max-w-[430px] mx-auto">
        <!-- Student Info & Selector -->
        <div class="flex items-center gap-2.5 min-w-0 flex-1">
          <div class="relative flex-shrink-0 cursor-pointer" @click="showChildModal = true">
            <template v-if="loadingStudent">
              <div class="w-10 h-10 rounded-full bg-slate-200 animate-pulse"></div>
            </template>
            <template v-else>
              <div class="w-10 h-10 rounded-full bg-emerald-800 text-emerald-100 flex items-center justify-center font-bold text-sm shadow-xs ring-2 ring-emerald-50">
                {{ selectedStudent?.nama ? getInitials(selectedStudent.nama) : 'ST' }}
              </div>
            </template>
            <span class="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white"></span>
          </div>

          <button 
            @click="showChildModal = true"
            class="flex flex-col items-start min-w-0 text-left cursor-pointer group"
          >
            <div class="flex items-center gap-1 w-full">
              <span class="font-bold text-sm text-slate-900 truncate group-hover:text-emerald-700 transition-colors">
                {{ selectedStudent?.nama || 'Pilih Siswa' }}
              </span>
              <i class="bx bx-chevron-down text-slate-400 text-base flex-shrink-0 group-hover:text-emerald-700 transition-colors"></i>
            </div>
            <span class="text-[11px] text-slate-500 font-medium truncate">
              Kelas {{ selectedStudent?.grade?.level || '' }} {{ selectedStudent?.grade?.label || '' }} • Pemberitahuan
            </span>
          </button>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center gap-1 flex-shrink-0">
          <!-- Megaphone Button (Pengumuman / Pemanggilan) -->
          <button
            @click="showPanggilanModal = true"
            aria-label="Pengumuman / Pemanggilan"
            class="w-10 h-10 rounded-full flex items-center justify-center text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/70 transition-colors relative cursor-pointer"
            title="Pengumuman / Pemanggilan Siswa"
          >
            <i class="bx bx-megaphone text-[21px]"></i>
            <span class="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-white"></span>
          </button>

          <!-- Notification Bell Button (Active on this page) -->
          <button
            aria-label="Notifikasi"
            class="w-10 h-10 rounded-full flex items-center justify-center text-emerald-800 bg-emerald-50/80 transition-colors relative cursor-pointer"
            title="Notifikasi"
          >
            <i class="bx bx-bell text-[21px]"></i>
            <span
              v-if="unreadCountTotal > 0"
              class="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white animate-pulse"
            ></span>
          </button>

          <!-- Mini Profile Button -->
          <button
            @click="router.push('/profile')"
            class="w-8 h-8 rounded-full bg-emerald-800 text-white flex items-center justify-center hover:opacity-90 transition-opacity ml-1 shadow-xs cursor-pointer"
            title="Profil Siswa"
          >
            <i class="bx bx-user text-sm"></i>
          </button>
        </div>
      </div>
    </header>

    <!-- MAIN CONTENT AREA -->
    <main class="flex flex-col relative w-full pt-3 pb-8 px-4 space-y-3.5">
      
      <!-- Sub-Bar: Status & Tombol Tandai Semua Dibaca -->
      <section class="flex items-center justify-between px-1 pt-1">
        <div class="flex items-center gap-1.5">
          <span class="text-xs font-bold text-slate-900">Notifikasi </span>
          <span 
            v-if="unreadCountTotal > 0"
            class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200"
          >
            {{ unreadCountTotal }} Belum dibaca
          </span>
        </div>

        <button 
          @click="markAllAsRead" 
          :disabled="unreadCountTotal === 0"
          class="text-[11px] font-semibold text-emerald-800 hover:text-emerald-900 px-2.5 py-1 bg-white hover:bg-emerald-50 rounded-xl transition flex items-center gap-1 active:scale-95 cursor-pointer border border-slate-200/80 shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <i class="bx bx-check-double text-sm text-emerald-600"></i>
          <span>Tandai Semua Dibaca</span>
        </button>
      </section>

      <section>
        <div class="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide py-1">
          <button 
            v-for="tab in tabs" 
            :key="tab.value"
            @click="activeTab = tab.value"
            class="whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-bold transition active:scale-95 cursor-pointer flex items-center gap-1.5 shrink-0"
            :class="activeTab === tab.value 
              ? 'bg-emerald-800 text-white shadow-xs' 
              : 'bg-white text-slate-600 hover:text-emerald-800 hover:bg-slate-50 border border-slate-200/80'"
          >
            <i v-if="tab.icon" :class="[tab.icon, 'text-sm']"></i>
            <span>{{ tab.label }}</span>
            <span 
              v-if="tab.badge && tab.badge > 0"
              class="px-1.5 py-0.2 rounded-full text-[9px] font-extrabold"
              :class="activeTab === tab.value ? 'bg-white text-emerald-800' : 'bg-rose-500 text-white'"
            >
              {{ tab.badge }}
            </span>
          </button>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- 4. LIST NOTIFIKASI                                                       -->
      <!-- ========================================================================= -->
      <!-- Loading State Skeleton -->
      <div v-if="loading" class="space-y-3">
        <div v-for="i in 4" :key="i" class="animate-pulse bg-white p-4 rounded-2xl border border-slate-200/80 flex gap-3.5">
          <div class="w-10 h-10 bg-slate-200 rounded-xl shrink-0"></div>
          <div class="flex-1 space-y-2 py-1">
            <div class="h-3.5 bg-slate-200 rounded w-3/4"></div>
            <div class="h-3 bg-slate-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="filteredNotifications.length === 0" class="flex flex-col items-center justify-center py-16 px-6 text-center bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <div class="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-3 text-slate-300">
          <i class="bx bx-bell-off text-3xl"></i>
        </div>
        <h3 class="text-sm font-bold text-slate-700">Tidak Ada Pesan</h3>
        <p class="text-xs text-slate-400 mt-1 max-w-[240px] leading-relaxed">
          Filter "{{ tabs.find(t => t.value === activeTab)?.label }}" kosong atau belum ada notifikasi terbaru.
        </p>
      </div>

      <!-- Notifications List -->
      <div v-else class="space-y-3">
        <div 
          v-for="item in filteredNotifications" 
          :key="item.id" 
          class="relative bg-white p-4 rounded-2xl transition-all border overflow-hidden shadow-xs hover:border-slate-300"
          :class="[
            !item.read_at ? 'bg-emerald-50/20 border-emerald-300/80' : 'border-slate-200/80',
            expandedId === item.id ? 'ring-2 ring-emerald-800/10' : ''
          ]"
        >
          <!-- Unread Dot Indicator -->
          <div 
            v-if="!item.read_at" 
            class="absolute top-4 right-4 w-2 h-2 bg-emerald-600 rounded-full shadow-[0_0_6px_rgba(5,150,105,0.8)]"
          ></div>

          <!-- Item Trigger untuk Expand -->
          <div class="flex gap-3 items-start cursor-pointer" @click="toggleAccordion(item.id)">
            <!-- Icon Avatar -->
            <div 
              class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
              :class="getIconConfig(item.type).bgClass"
            >
              <i class="bx text-xl" :class="getIconConfig(item.type).iconClass"></i>
            </div>
            
            <div class="flex-1 pr-5">
              <h4 class="text-xs font-bold text-slate-900 leading-snug">
                {{ item.data.title || 'Informasi Madrasah' }}
              </h4>
              
              <!-- Message preview or expanded -->
              <div 
                class="text-xs text-slate-600 leading-relaxed mt-1 whitespace-pre-line"
                :class="expandedId === item.id ? '' : 'line-clamp-2'"
                v-html="formatMessage(item.data.body || item.data.message)"
              ></div>

              <div 
                class="text-[10px] font-medium flex items-center gap-1.5 mt-2"
                :class="!item.read_at ? 'text-emerald-700 font-semibold' : 'text-slate-400'"
              >
                <i class="bx text-xs" :class="!item.read_at ? 'bx-time-five' : 'bx-check-double'"></i> 
                <span>{{ formatDate(item.created_at) }}</span>
              </div>
            </div>
          </div>

          <!-- Extended Accordion Actions -->
          <div 
            v-show="expandedId === item.id" 
            class="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2"
          >
            <!-- Link Bawaan (jika Payload bawa link) misal /tagihan -->
            <div class="flex-1">
              <button 
                v-if="item.data.link" 
                @click="goToLink(item.data.link)" 
                class="w-full px-3 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs active:scale-[0.98] cursor-pointer"
              >
                <i class="bx bx-link-external text-sm"></i>
                <span>Buka Detail</span>
              </button>
            </div>
            
            <div class="flex gap-1.5 justify-end shrink-0">
              <button 
                @click.stop="archiveNotification(item.id)" 
                class="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition flex items-center gap-1 active:scale-95 cursor-pointer"
                title="Pindahkan ke Arsip"
              >
                <i class="bx bx-archive-in text-sm"></i>
                <span>Arsip</span>
              </button>
              <button 
                @click.stop="deleteNotification(item.id)" 
                class="w-8 h-8 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center transition active:scale-95 cursor-pointer border border-rose-200/60"
                title="Hapus Notifikasi"
              >
                <i class="bx bx-trash text-sm"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

    </main>

    <!-- CHILD SELECTOR DRAWER (PERSIS SEPERTI DI /home) -->
    <StudentSelector
      :show="showChildModal"
      :students="studentList"
      :selected="selectedStudent"
      @close="showChildModal = false"
      @select="handleSelectStudent"
    />

    <!-- PANGGILAN MODAL (PEMANGGILAN / PENGUMUMAN PERSIS SEPERTI DI /home) -->
    <PanggilanModal 
      :show="showPanggilanModal" 
      @close="showPanggilanModal = false" 
    />

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api/axios'
import Swal from 'sweetalert2'
import { useAuthStore } from '../stores/auth'
import StudentSelector from '../components/StudentSelector.vue'
import PanggilanModal from '../components/PanggilanModal.vue'

const router = useRouter()
const auth = useAuthStore()
const notifications = ref([])
const loading = ref(true)

const selectedStudent = ref(null)
const studentList = ref([])
const showChildModal = ref(false)
const showPanggilanModal = ref(false)
const loadingStudent = ref(true)

// Tab categories (Menambahkan kategori Akademik)
const tabs = computed(() => {
  const unreadAkademik = notifications.value.filter(n => !n.read_at && !n.is_archived && ['akademik', 'tahfidz', 'mutabaah', 'presensi', 'daily'].includes(n.type)).length
  const unreadTagihan = notifications.value.filter(n => !n.read_at && !n.is_archived && ['tagihan', 'pembayaran'].includes(n.type)).length
  const unreadTabungan = notifications.value.filter(n => !n.read_at && !n.is_archived && n.type === 'tabungan').length
  const unreadEmoney = notifications.value.filter(n => !n.read_at && !n.is_archived && ['emoney', 'kantin'].includes(n.type)).length

  return [
    { label: 'Semua', value: 'all', icon: 'bx bx-layer' },
    { label: 'Akademik', value: 'akademik', icon: 'bx bx-book-open', badge: unreadAkademik },
    { label: 'Tagihan', value: 'tagihan', icon: 'bx bx-receipt', badge: unreadTagihan },
    { label: 'Tabungan', value: 'tabungan', icon: 'bx bx-wallet', badge: unreadTabungan },
    { label: 'E-Money', value: 'emoney', icon: 'bx bx-credit-card', badge: unreadEmoney },
    { label: 'Informasi', value: 'informasi', icon: 'bx bx-info-circle' },
    { label: 'Arsip', value: 'arsip', icon: 'bx bx-archive' }
  ]
})

const activeTab = ref('all')

const unreadCountTotal = computed(() => {
  return notifications.value.filter(n => !n.read_at && !n.is_archived).length
})

// Inisial Nama Siswa (Konsisten dengan /home)
const getInitials = (nama) => {
  if (!nama) return 'ST'
  const parts = nama.trim().split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return nama.substring(0, 2).toUpperCase()
}

const filteredNotifications = computed(() => {
  if (activeTab.value === 'arsip') {
    return notifications.value.filter(n => n.is_archived)
  }
  
  const activeNotifs = notifications.value.filter(n => !n.is_archived)
  
  if (activeTab.value === 'all') return activeNotifs
  if (activeTab.value === 'akademik') return activeNotifs.filter(n => ['akademik', 'tahfidz', 'mutabaah', 'presensi', 'daily'].includes(n.type))
  if (activeTab.value === 'tagihan') return activeNotifs.filter(n => ['tagihan', 'pembayaran'].includes(n.type))
  if (activeTab.value === 'tabungan') return activeNotifs.filter(n => ['tabungan', 'keuangan'].includes(n.type))
  if (activeTab.value === 'emoney') return activeNotifs.filter(n => ['emoney', 'kantin'].includes(n.type))
  if (activeTab.value === 'informasi') return activeNotifs.filter(n => !['tagihan', 'pembayaran', 'tabungan', 'keuangan', 'emoney', 'kantin', 'akademik', 'tahfidz', 'mutabaah', 'presensi', 'daily'].includes(n.type))
  return activeNotifs
})

const expandedId = ref(null)
const toggleAccordion = async (id) => {
  if (expandedId.value === id) {
    expandedId.value = null
  } else {
    expandedId.value = id
    
    const item = notifications.value.find(n => n.id === id)
    if (item && !item.read_at) {
      item.read_at = new Date().toISOString()
      try {
        await api.post('/notifications/read', { id, student: selectedStudent.value?.kode || auth.student })
      } catch (e) {
        // silent
      }
    }
  }
}

const goToLink = (link) => {
  if (link) {
    router.push(link)
  }
}

const deleteNotification = async (id) => {
  try {
    await api.post('/notifications/delete', { id, student: selectedStudent.value?.kode || auth.student })
    notifications.value = notifications.value.filter(n => n.id !== id)
    Swal.fire({ toast: true, position: 'top', title: 'Notifikasi Dihapus', icon: 'success', showConfirmButton: false, timer: 2000 })
  } catch (err) {
    Swal.fire('Error', 'Gagal menghapus notifikasi', 'error')
  }
}

const archiveNotification = async (id) => {
  try {
    await api.post('/notifications/archive', { id, student: selectedStudent.value?.kode || auth.student })
    const item = notifications.value.find(n => n.id === id)
    if (item) {
      item.is_archived = true
    }
    expandedId.value = null
    Swal.fire({ toast: true, position: 'top', title: 'Dipindah ke Arsip', icon: 'info', showConfirmButton: false, timer: 2000 })
  } catch (err) {
    Swal.fire('Error', 'Gagal memindah arsip', 'error')
  }
}

const markAllAsRead = async () => {
  try {
    await api.post('/notifications/read-all', { student: selectedStudent.value?.kode || auth.student })
    notifications.value.forEach(item => {
      if (!item.read_at) item.read_at = new Date().toISOString()
    })
    Swal.fire({ toast: true, position: 'top', title: 'Semua tertandai dibaca', icon: 'success', showConfirmButton: false, timer: 2000 })
  } catch (err) {
    console.warn('Gagal read all ke server')
  }
}

const fetchNotifications = async () => {
  loading.value = true
  try {
    const res = await api.post('/notifications', { student: selectedStudent.value?.kode || auth.student })
    if (res.data && res.data.data) {
      notifications.value = res.data.data
    }
  } catch (error) {
    console.error("Gagal menarik notifikasi", error)
  } finally {
    loading.value = false
  }
}

const handleRealtimeNotification = (event) => {
  const payload = event.detail
  if (payload) {
    const notifId = payload.data?.id || payload.data?.notif_id || payload.messageId || Date.now().toString()
    
    if (notifications.value.some(n => n.id === notifId)) {
      return
    }

    const newNotif = {
      id: notifId,
      type: payload.data?.tipe || 'informasi',
      read_at: null,
      is_archived: false,
      created_at: new Date().toISOString(),
      data: {
        title: payload.notification?.title || payload.data?.title || 'Informasi Gelis',
        body: payload.notification?.body || payload.data?.body || payload.data?.pesan || payload.data?.message || 'Ada pesan baru.',
        link: payload.data?.link || null,
        admin: payload.data?.admin || null,
      }
    }

    notifications.value.unshift(newNotif)
  }
}

const fetchStudent = async () => {
  loadingStudent.value = true
  try {
    studentList.value = await auth.getStudents()
    
    if (studentList.value.length > 0) {
      selectedStudent.value = studentList.value.find(s => s.kode === auth.student) || studentList.value[0]
      const remember = !!localStorage.getItem('token')
      auth.setStudent(selectedStudent.value.kode, remember)
      
      await fetchNotifications()
    }
  } catch (err) {
    console.error("Gagal mengambil data siswa", err)
  } finally {
    loadingStudent.value = false
  }
}

const handleSelectStudent = async (item) => {
  selectedStudent.value = item
  showChildModal.value = false
  const remember = !!localStorage.getItem('token')
  auth.setStudent(item.kode, remember)
  await fetchNotifications()
}

const clearSystemNotifications = async () => {
  if ('serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations()
      for (const registration of registrations) {
        if (registration.getNotifications) {
          const sysNotifications = await registration.getNotifications()
          sysNotifications.forEach(n => n.close())
        }
      }
    } catch (error) {
      console.error('Failed to clear system notifications:', error)
    }
  }
}

onMounted(() => {
  fetchStudent()
  clearSystemNotifications()
  window.addEventListener('new-firebase-notification', handleRealtimeNotification)
})

onUnmounted(() => {
  window.removeEventListener('new-firebase-notification', handleRealtimeNotification)
})

const getIconConfig = (type) => {
  if (type === 'tagihan' || type === 'pembayaran') return { bgClass: 'bg-amber-50 text-amber-700 border-amber-200/60', iconClass: 'bx-receipt' }
  if (type === 'tabungan' || type === 'keuangan') return { bgClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/60', iconClass: 'bx-wallet' }
  if (type === 'emoney' || type === 'kantin') return { bgClass: 'bg-sky-50 text-sky-700 border-sky-200/60', iconClass: 'bx-credit-card' }
  if (type === 'akademik' || type === 'tahfidz' || type === 'mutabaah' || type === 'daily' || type === 'presensi') {
    return { bgClass: 'bg-teal-50 text-teal-700 border-teal-200/60', iconClass: 'bx-book-open' }
  }
  if (type === 'system' || type === 'informasi') return { bgClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/60', iconClass: 'bx-info-circle' }
  return { bgClass: 'bg-slate-100 text-slate-700 border-slate-200/60', iconClass: 'bx-bell' }
}

const formatDate = (dateString) => {
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).replace('.', ':')
  } catch (e) {
    return "Baru saja"
  }
}

const formatMessage = (text) => {
  if (!text) return ''
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*([^\*]+)\*/g, '<strong>$1</strong>')
    .replace(/_([^_]+)_/g, '<em>$1</em>')
}
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;  
  overflow: hidden;
}
</style>
