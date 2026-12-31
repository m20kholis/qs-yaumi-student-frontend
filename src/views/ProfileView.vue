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
              Kelas {{ selectedStudent?.grade?.level || '' }} {{ selectedStudent?.grade?.label || '' }} • Profil Siswa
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

          <!-- Mini Profile Button (Active on this page) -->
          <button
            class="w-8 h-8 rounded-full bg-emerald-800 text-white flex items-center justify-center shadow-xs cursor-pointer ring-2 ring-emerald-600/40"
            title="Halaman Profil"
          >
            <i class="bx bx-user text-sm"></i>
          </button>
        </div>
      </div>
    </header>

    <!-- LOADING STATE SKELETON -->
    <div v-if="loading" class="p-4 space-y-3">
      <div class="h-56 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
      <div class="h-36 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
      <div class="h-48 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
    </div>

    <!-- MAIN CONTENT AREA -->
    <main v-else class="flex flex-col relative w-full pt-3 pb-8 px-4 space-y-3.5">
      
      <!-- ========================================================================= -->
      <!-- 2. HERO CARD PROFIL SISWA (BERNUANSA EMERALD PORTAL)                     -->
      <!-- ========================================================================= -->
      <section class="bg-gradient-to-br from-emerald-800 via-emerald-900 to-slate-900 text-white rounded-2xl p-5 shadow-sm space-y-4 relative overflow-hidden text-center">
        <!-- Dekorasi latar belakang halus -->
        <div class="absolute -right-10 -bottom-10 w-44 h-44 rounded-full border-8 border-white/5 pointer-events-none"></div>

        <!-- Top status bar -->
        <div class="flex items-center justify-between gap-2">
          <span class="bg-white/15 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-[10px] font-semibold text-emerald-100">
            Data Siswa Terdaftar
          </span>
          <span class="inline-flex items-center gap-1.5 bg-white text-emerald-950 text-[10px] px-2.5 py-0.5 rounded-full font-bold shadow-xs">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            {{ studentHalaqohName }}
          </span>
        </div>

        <!-- Avatar & Nama -->
        <div class="flex flex-col items-center justify-center">
          <div class="relative">
            <div class="w-20 h-20 rounded-full bg-white/15 backdrop-blur-xs border-2 border-emerald-300/40 text-white flex items-center justify-center font-extrabold text-2xl shadow-lg ring-4 ring-white/10">
              {{ selectedStudent?.nama ? getInitials(selectedStudent.nama) : 'ST' }}
            </div>
            <span class="absolute bottom-0 right-0 w-5 h-5 bg-emerald-400 border-2 border-emerald-950 rounded-full"></span>
          </div>

          <h2 class="mt-3 text-lg font-black text-white leading-tight">
            {{ selectedStudent?.nama || '-' }}
          </h2>
          <p class="text-xs text-emerald-200/90 mt-0.5">
            Kelas {{ selectedStudent?.grade?.level }} {{ selectedStudent?.grade?.label }} • {{ selectedStudent?.grade?.laqob || 'Reguler' }}
          </p>
        </div>

        <!-- Quick ID Info Strip -->
        <div class="pt-3 border-t border-white/15 grid grid-cols-2 gap-2 text-xs">
          <div class="bg-white/10 backdrop-blur-xs rounded-xl p-2.5 flex items-center gap-2 text-left">
            <i class="bx bx-id-card text-amber-300 text-xl flex-shrink-0"></i>
            <div class="min-w-0">
              <span class="text-[9px] text-emerald-200 block truncate">NIS</span>
              <span class="font-bold text-white text-[11px] truncate block font-mono">
                {{ selectedStudent?.nis || '-' }}
              </span>
            </div>
          </div>
          <div class="bg-white/10 backdrop-blur-xs rounded-xl p-2.5 flex items-center gap-2 text-left">
            <i class="bx bx-book-bookmark text-amber-300 text-xl flex-shrink-0"></i>
            <div class="min-w-0">
              <span class="text-[9px] text-emerald-200 block truncate">Kelas</span>
              <span class="font-bold text-white text-[11px] truncate block">
                {{ [selectedStudent?.grade?.level, selectedStudent?.grade?.label, selectedStudent?.grade?.laqob].filter(Boolean).join(' ') || (selectedStudent?.kelas || '-') }}
              </span>
            </div>
          </div>
        </div>

        <!-- Tombol Pintas Riwayat & Grafik -->
        <div class="pt-2.5 border-t border-white/15 flex items-center justify-between">
          <span class="text-[11px] text-emerald-200 font-medium flex items-center gap-1.5">
            <i class="bx bx-line-chart text-emerald-300"></i>
            <span>Grafik tren &amp; capaian ananda</span>
          </span>
          <button
            @click="router.push('/riwayat-akademik')"
            class="px-3 py-1 rounded-full bg-emerald-400 text-emerald-950 font-bold text-xs shadow-xs hover:bg-emerald-300 active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
          >
            <span>Riwayat</span>
            <i class="bx bx-chevron-right text-base"></i>
          </button>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- 2.5. CARD MENU RIWAYAT & GRAFIK AKADEMIK                                  -->
      <!-- ========================================================================= -->
      <section class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <i class="bx bx-history text-emerald-700 text-base"></i>
            <span>Aktivitas &amp; Prestasi Akademik</span>
          </h3>
          <span class="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
            Terpusat
          </span>
        </div>

        <button
          @click="router.push('/riwayat-akademik')"
          class="w-full p-3 rounded-xl bg-gradient-to-r from-emerald-50/80 via-teal-50/50 to-white border border-emerald-200/80 flex items-center justify-between gap-3 text-left hover:border-emerald-400 active:scale-98 transition-all cursor-pointer group shadow-2xs"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-xl bg-emerald-800 text-emerald-100 flex items-center justify-center flex-shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <i class="bx bx-line-chart text-xl"></i>
            </div>
            <div class="min-w-0">
              <h4 class="text-xs font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                Riwayat &amp; Grafik Akademik
              </h4>
              <p class="text-[11px] text-slate-500 mt-0.5 leading-snug">
                Lihat akumulasi poin harian, konsistensi setoran tahfidz, wazifah &amp; pembiasaan ibadah di rumah.
              </p>
            </div>
          </div>
          <div class="w-7 h-7 rounded-full bg-white border border-emerald-200 text-emerald-800 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-800 group-hover:text-white transition-colors">
            <i class="bx bx-chevron-right text-base"></i>
          </div>
        </button>
      </section>

      <!-- ========================================================================= -->
      <!-- 3. GANTI KATA SANDI CARD                                                 -->
      <!-- ========================================================================= -->
      <section class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3">
        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <i class="bx bx-lock-alt text-emerald-700 text-base"></i>
          <span>Ganti Kata Sandi</span>
        </h3>

        <div class="space-y-3">
          <!-- Password Saat Ini -->
          <div class="space-y-1">
            <label class="text-[11px] font-semibold text-slate-600 block">Kata Sandi Saat Ini</label>
            <div class="relative">
              <input
                v-model="currentPassword"
                :type="showCurrent ? 'text' : 'password'"
                class="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 hover:bg-slate-100/80 text-xs text-slate-900 rounded-xl border border-slate-200 focus:outline-emerald-800 focus:bg-white transition"
                placeholder="Masukkan kata sandi lama"
              />
              <button
                type="button"
                @click="showCurrent = !showCurrent"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <i :class="showCurrent ? 'bx bx-show' : 'bx bx-hide'" class="text-lg"></i>
              </button>
            </div>
          </div>

          <!-- Password Baru -->
          <div class="space-y-1">
            <label class="text-[11px] font-semibold text-slate-600 block">Kata Sandi Baru</label>
            <div class="relative">
              <input
                v-model="newPassword"
                :type="showNew ? 'text' : 'password'"
                class="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 hover:bg-slate-100/80 text-xs text-slate-900 rounded-xl border border-slate-200 focus:outline-emerald-800 focus:bg-white transition"
                placeholder="Minimal 6 karakter"
              />
              <button
                type="button"
                @click="showNew = !showNew"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <i :class="showNew ? 'bx bx-show' : 'bx bx-hide'" class="text-lg"></i>
              </button>
            </div>
          </div>

          <!-- Konfirmasi Password -->
          <div class="space-y-1">
            <label class="text-[11px] font-semibold text-slate-600 block">Ulangi Kata Sandi Baru</label>
            <div class="relative">
              <input
                v-model="confirmPassword"
                :type="showConfirm ? 'text' : 'password'"
                class="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 hover:bg-slate-100/80 text-xs text-slate-900 rounded-xl border border-slate-200 focus:outline-emerald-800 focus:bg-white transition"
                placeholder="Konfirmasi kata sandi baru"
              />
              <button
                type="button"
                @click="showConfirm = !showConfirm"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <i :class="showConfirm ? 'bx bx-show' : 'bx bx-hide'" class="text-lg"></i>
              </button>
            </div>
          </div>
        </div>

        <button
          @click="updatePassword"
          :disabled="loadingPassword"
          class="w-full mt-2 py-3 font-bold text-xs uppercase tracking-wider text-white bg-emerald-800 hover:bg-emerald-900 rounded-xl shadow-xs transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <span v-if="!loadingPassword">Perbarui Kata Sandi</span>
          <span v-else class="flex items-center gap-2">
            <i class="bx bx-loader-alt animate-spin text-base"></i>
            <span>Menyimpan...</span>
          </span>
        </button>
      </section>

      <!-- ========================================================================= -->
      <!-- 5. KELUAR APLIKASI (LOGOUT)                                              -->
      <!-- ========================================================================= -->
      <section class="pt-1 pb-4">
        <button
          @click="confirmLogout"
          class="w-full py-3 bg-white hover:bg-rose-50 text-rose-600 font-bold text-xs uppercase tracking-wider rounded-xl border border-rose-200/80 shadow-2xs transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
        >
          <i class="bx bx-log-out text-lg"></i>
          <span>Keluar dari Aplikasi</span>
        </button>
      </section>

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
import { ref, computed, onMounted } from 'vue'
import api from '../api/axios'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'
import StudentSelector from '../components/StudentSelector.vue'
import PanggilanModal from '../components/PanggilanModal.vue'
import Swal from 'sweetalert2'
import confetti from 'canvas-confetti'

const auth = useAuthStore()
const router = useRouter()

const showCurrent = ref(false)
const showNew = ref(false)
const showConfirm = ref(false)

const loading = ref(true)
const student = ref([])
const selectedStudent = ref(null)
const showChildModal = ref(false)
const showPanggilanModal = ref(false)
const unreadCount = ref(0)
const isRinging = ref(false)

const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const loadingPassword = ref(false)

if (!auth.token) {
  router.push('/login')
}

// Nama Halaqoh Siswa (Konsisten dengan /tahfidz dan /daily)
const studentHalaqohName = computed(() => {
  if (selectedStudent.value?.halaqoh_detail?.nama) {
    return selectedStudent.value.halaqoh_detail.nama
  }
  if (selectedStudent.value?.halaqohDetail?.nama) {
    return selectedStudent.value.halaqohDetail.nama
  }
  if (selectedStudent.value?.halaqoh_nama) {
    return selectedStudent.value.halaqoh_nama
  }
  const halaqohVal = selectedStudent.value?.halaqoh
  if (halaqohVal) {
    if (typeof halaqohVal === 'string' && isNaN(Number(halaqohVal))) {
      return halaqohVal
    }
    return `Halaqoh ${halaqohVal}`
  }
  return '-'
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

// Ambil notifikasi unread
const fetchUnreadCount = async () => {
  try {
    const res = await api.post('/notifications/unread-count', { student: auth.student })
    unreadCount.value = res.data?.unread_count || 0
  } catch (err) {
    console.warn('Gagal ambil unread count')
  }
}

const fetchStudentDetail = async (kodeStudent = null) => {
  const targetKode = kodeStudent || selectedStudent.value?.kode || auth.student
  if (!targetKode) return
  try {
    const res = await api.post('/akademik/summary', {
      student: targetKode,
    })
    if (res.data?.status === 'success' && res.data.student) {
      selectedStudent.value = {
        ...(selectedStudent.value || {}),
        ...res.data.student,
      }
      auth.updateStudentData(targetKode, res.data.student)
    }
  } catch (err) {
    console.warn('Gagal memuat detail akademik siswa:', err)
  }
}

const fetchStudent = async () => {
  loading.value = true
  try {
    student.value = await auth.getStudents()

    if (student.value.length > 0) {
      selectedStudent.value = student.value.find(s => s.kode === auth.student) || student.value[0]
      const remember = !!localStorage.getItem('token')
      auth.setStudent(selectedStudent.value.kode, remember)
      await fetchStudentDetail(selectedStudent.value.kode)
    }
  } catch (err) {
    console.error(err)
    alert('Gagal mengambil data siswa')
  } finally {
    loading.value = false
  }
}

const updatePassword = async () => {
  if (!selectedStudent.value) return

  if (!currentPassword.value || !newPassword.value || !confirmPassword.value) {
    Swal.fire('Form Belum Lengkap', 'Silakan isi semua kolom kata sandi', 'warning')
    return
  }

  if (newPassword.value.length < 6) {
    Swal.fire('Kata Sandi Terlalu Pendek', 'Kata sandi baru minimal 6 karakter', 'warning')
    return
  }

  if (newPassword.value !== confirmPassword.value) {
    Swal.fire('Error', 'Kata sandi baru dan konfirmasi tidak cocok', 'error')
    return
  }

  const confirm = await Swal.fire({
    title: 'Ganti Kata Sandi?',
    text: 'Pastikan Anda mengingat kata sandi yang baru',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Ya, Simpan',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#065f46',
    cancelButtonColor: '#64748b',
    customClass: {
      popup: 'rounded-2xl'
    }
  })

  if (!confirm.isConfirmed) return

  loadingPassword.value = true

  try {
    await api.post(
      'profile/password',
      {
        student: selectedStudent.value.kode,
        unit: selectedStudent.value.unit,
        password_lama: currentPassword.value,
        password_baru: newPassword.value,
        password_konfirmasi: confirmPassword.value
      },
      {
        headers: { Authorization: auth.token }
      }
    )

    await premiumSuccess('Kata sandi berhasil diperbarui')

    currentPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
  } catch (err) {
    Swal.fire('Gagal', 'Gagal memperbarui kata sandi. Periksa kata sandi lama Anda.', 'error')
  } finally {
    loadingPassword.value = false
  }
}

const confirmLogout = async () => {
  const result = await Swal.fire({
    title: 'Keluar Aplikasi?',
    text: 'Sesi Anda saat ini akan diakhiri.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Ya, Keluar',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    reverseButtons: true,
    customClass: {
      popup: 'rounded-2xl'
    }
  })

  if (result.isConfirmed) {
    await auth.logout()
  }
}

const handleSelectStudent = async (item) => {
  selectedStudent.value = item
  showChildModal.value = false
  const remember = !!localStorage.getItem('token')
  auth.setStudent(item.kode, remember)
  fetchUnreadCount()
  await fetchStudentDetail(item.kode)
}

const premiumSuccess = async (message) => {
  await Swal.fire({
    title: 'Berhasil 🎉',
    text: message,
    icon: 'success',
    confirmButtonColor: '#065f46',
    showConfirmButton: false,
    timer: 1800,
    timerProgressBar: true,
    customClass: {
      popup: 'rounded-2xl shadow-xl'
    },
    didOpen: () => {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      })
    }
  })
}

onMounted(() => {
  fetchStudent()
  fetchUnreadCount()
})
</script>
