<template>
  <div class="relative flex min-h-screen w-full max-w-[430px] mx-auto flex-col bg-[#f8f9fc] overflow-x-hidden pb-28 text-slate-800">
    
    <!-- ========================================================================= -->
    <!-- 1. HEADER PORTAL SISWA (KONSISTEN PERSIS SEPERTI DI /home)                -->
    <!-- ========================================================================= -->
    <header class="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-[0_1px_8px_rgba(0,0,0,0.03)]">
      <div class="h-16 px-4 flex items-center justify-between gap-2 max-w-[430px] mx-auto">
        <!-- Student Info & Selector -->
        <div class="flex items-center gap-2.5 min-w-0 flex-1">
          <div class="relative flex-shrink-0 cursor-pointer" @click="showChildModal = true">
            <template v-if="loading">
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
              Kelas {{ selectedStudent?.grade?.level || '' }} {{ selectedStudent?.grade?.label || '' }} • Riwayat Pembayaran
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

          <!-- Notification Bell Button -->
          <button
            @click="router.push('/notification')"
            aria-label="Notifikasi"
            class="w-10 h-10 rounded-full flex items-center justify-center text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/70 transition-colors relative cursor-pointer"
            title="Notifikasi"
          >
            <i class="bx bx-bell text-[21px]" :class="{ 'shake-bell text-rose-600': isRinging }"></i>
            <span
              v-if="unreadCount > 0"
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

    <!-- LOADING STATE SKELETON -->
    <div v-if="loading" class="p-4 space-y-3">
      <div class="h-44 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
      <div class="h-20 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
      <div class="h-48 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
    </div>

    <!-- MAIN CONTENT AREA -->
    <main v-else class="flex flex-col relative w-full pt-3 pb-8 px-4 space-y-3.5">
      
      <!-- ========================================================================= -->
      <!-- 2. HERO CARD RINGKASAN RIWAYAT PEMBAYARAN                                 -->
      <!-- ========================================================================= -->
      <section class="bg-gradient-to-br from-emerald-800 via-emerald-900 to-slate-900 text-white rounded-2xl p-4 shadow-sm space-y-3 relative overflow-hidden">
        <!-- Dekorasi latar belakang halus -->
        <div class="absolute -right-10 -bottom-10 w-44 h-44 rounded-full border-8 border-white/5 pointer-events-none"></div>

        <div class="flex items-center justify-between gap-2">
          <span class="bg-white/15 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-[10px] font-semibold text-emerald-100">
            Histori &amp; Bukti Pembayaran
          </span>
          <span class="inline-flex items-center gap-1 bg-white text-emerald-900 text-[10px] px-2.5 py-0.5 rounded-full font-bold shadow-xs">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
            {{ detail && detail.length > 0 ? detail.length + ' Transaksi' : 'Belum Ada Transaksi' }}
          </span>
        </div>

        <div>
          <span class="text-[10px] text-emerald-200 font-medium tracking-wide">
            Total Pembayaran {{ bulan }} {{ tahun }}
          </span>
          <h2 class="text-2xl font-black text-white leading-tight mt-0.5 tracking-tight">
            Rp {{ formatNumber(totalNominalRiwayat) }}
          </h2>
          <p class="text-[11px] text-emerald-100/90 mt-1 leading-snug">
            {{ detail && detail.length > 0 
              ? 'Seluruh catatan transaksi pembayaran yang telah terverifikasi oleh madrasah.' 
              : 'Belum ada transaksi pembayaran yang tercatat pada periode ini.' }}
          </p>
        </div>

        <div class="pt-2 border-t border-white/15 grid grid-cols-2 gap-2 text-xs">
          <div class="bg-white/10 backdrop-blur-xs rounded-xl p-2 flex items-center gap-2">
            <i class="bx bx-receipt text-amber-300 text-lg flex-shrink-0"></i>
            <div class="min-w-0">
              <span class="text-[9px] text-emerald-200 block truncate">Invoice Selesai</span>
              <span class="font-bold text-white text-[11px] truncate block">
                {{ detail?.length || 0 }} Pembayaran
              </span>
            </div>
          </div>
          <div class="bg-white/10 backdrop-blur-xs rounded-xl p-2 flex items-center gap-2">
            <i class="bx bx-calendar text-amber-300 text-lg flex-shrink-0"></i>
            <div class="min-w-0">
              <span class="text-[9px] text-emerald-200 block truncate">Periode Terpilih</span>
              <span class="font-bold text-white text-[11px] truncate block">
                {{ bulan }} {{ tahun }}
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- 3. FILTER BULAN & TAHUN                                                  -->
      <!-- ========================================================================= -->
      <section class="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div class="grid grid-cols-2 gap-2.5">
          <!-- Bulan -->
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Bulan</label>
            <div class="relative">
              <select 
                v-model="bulan"
                class="w-full appearance-none bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl py-2 px-3 pr-7 text-xs font-semibold text-slate-800 focus:outline-emerald-800 focus:bg-white transition cursor-pointer"
              >
                <option v-for="m in months" :key="m" :value="m">{{ m }}</option>
              </select>
              <i class="bx bx-chevron-down absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-base"></i>
            </div>
          </div>

          <!-- Tahun -->
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Tahun</label>
            <div class="relative">
              <select 
                v-model="tahun"
                class="w-full appearance-none bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl py-2 px-3 pr-7 text-xs font-semibold text-slate-800 focus:outline-emerald-800 focus:bg-white transition cursor-pointer"
              >
                <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
              </select>
              <i class="bx bx-chevron-down absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-base"></i>
            </div>
          </div>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- 4. RINCIAN RIWAYAT TABLE COMPONENT                                       -->
      <!-- ========================================================================= -->
      <Riwayat 
        :detail="detail" 
        :loading="loadingDetail" 
      />

    </main>

    <!-- CHILD SELECTOR DRAWER (PERSIS SEPERTI DI /home) -->
    <StudentSelector
      :show="showChildModal"
      :students="student"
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
import { ref, computed, onMounted, watch } from 'vue'
import api from '../api/axios'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'
import StudentSelector from '../components/StudentSelector.vue'
import PanggilanModal from '../components/PanggilanModal.vue'
import Riwayat from '../components/Riwayat0.vue'

const auth = useAuthStore()
const router = useRouter()

const loading = ref(true)
const loadingDetail = ref(false)

const student = ref([])
const detail = ref([])

const selectedStudent = ref(null)
const showChildModal = ref(false)
const showPanggilanModal = ref(false)
const unreadCount = ref(0)
const isRinging = ref(false)

const months = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
]

// default bulan sekarang (nama bulan)
const bulan = ref(
  new Date().toLocaleString('en-US', { month: 'long' })
)

// default tahun sekarang
const tahun = ref(
  new Date().getFullYear()
)

// generate list tahun
const currentYear = new Date().getFullYear()
const years = Array.from({ length: 8 }, (_, i) => currentYear - 5 + i)

// Format angka ribuan ke format rupiah
const formatNumber = (value) => {
  return new Intl.NumberFormat('id-ID').format(Number(value) || 0)
}

// Inisial Nama Siswa (Konsisten dengan /home)
const getInitials = (nama) => {
  if (!nama) return 'ST'
  const parts = nama.trim().split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return nama.substring(0, 2).toUpperCase()
}

// Hitung total akumulasi pembayaran di bulan terpilih
const totalNominalRiwayat = computed(() => {
  if (!Array.isArray(detail.value)) return 0
  return detail.value.reduce((acc, cur) => acc + (Number(cur.nominal) || 0), 0)
})

// Cek login
if (!auth.token) {
  router.push('/login')
}

// Ambil notifikasi unread
const fetchUnreadCount = async () => {
  try {
    const res = await api.post('/notifications/unread-count', { student: auth.student })
    unreadCount.value = res.data?.unread_count || 0
  } catch (err) {
    console.warn('Gagal ambil unread count')
  }
}

// Ambil daftar siswa
const fetchStudent = async () => {
  loading.value = true
  try {
    student.value = await auth.getStudents()

    if (student.value.length > 0) {
      selectedStudent.value = student.value.find(s => s.kode === auth.student) || student.value[0]
      const remember = !!localStorage.getItem('token')
      auth.setStudent(selectedStudent.value.kode, remember)
      await getTransaksi(selectedStudent.value.kode)
    }

  } catch (err) {
    console.error(err)
    alert('Gagal mengambil data siswa')
  } finally {
    loading.value = false
  }
}

// Ambil detail riwayat
const getTransaksi = async (studentKode = null) => {
  const kode = studentKode || selectedStudent.value?.kode
  if (!kode) return

  detail.value = []
  loadingDetail.value = true

  try {
    const form = new FormData()
    form.append("student", kode)
    form.append("bulan", bulan.value + ' ' + tahun.value)

    const response = await api.post('eTadris/riwayat', form, {
      headers: { Authorization: auth.token }
    })

    detail.value = response.data || []

  } catch (err) {
    console.error(err)
    alert("Tidak dapat mengambil detail transaksi.")
  } finally {
    loadingDetail.value = false
  }
}

// Ganti siswa
const handleSelectStudent = async (item) => {
  selectedStudent.value = item
  showChildModal.value = false
  const remember = !!localStorage.getItem('token')
  auth.setStudent(item.kode, remember)
  await getTransaksi(item.kode)
  fetchUnreadCount()
}

// Jika bulan berubah → reload
watch(bulan, async () => {
  if (selectedStudent.value) {
    await getTransaksi(selectedStudent.value.kode)
  }
})

// Jika tahun berubah → reload
watch(tahun, async () => {
  if (selectedStudent.value) {
    await getTransaksi(selectedStudent.value.kode)
  }
})

onMounted(() => {
  fetchStudent()
  fetchUnreadCount()
})
</script>
