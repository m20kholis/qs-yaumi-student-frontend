<template>
  <div class="relative flex min-h-screen w-full max-w-[430px] mx-auto flex-col bg-slate-50/60 overflow-x-hidden pb-24 text-slate-900">
    <!-- STICKY HEADER -->
    <header class="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 py-3">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button 
            @click="goHome"
            class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition active:scale-95 cursor-pointer"
          >
            <i class="bx bx-chevron-left text-2xl"></i>
          </button>
          <div>
            <h1 class="text-base font-bold text-slate-900 leading-tight">Transaksi Belanja</h1>
            <p class="text-[11px] text-slate-500 font-medium">Rincian item belanja & barang kantin</p>
          </div>
        </div>
        <div class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
          <i class="bx bx-shopping-bag text-lg"></i>
        </div>
      </div>
    </header>

    <main class="flex-1 px-4 py-5 space-y-4 max-w-md mx-auto w-full">
      <!-- NAMA SISWA (STUDENT SELECTOR CARD) -->
      <section 
        @click="showChildModal = true"
        class="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all cursor-pointer active:scale-[0.99]"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <!-- Avatar -->
            <div v-if="loading" class="w-11 h-11 rounded-full bg-slate-200 animate-pulse"></div>
            <div v-else class="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-700 font-bold text-base shadow-xs">
              {{ selectedStudent?.nama?.charAt(0) || 'S' }}
            </div>

            <!-- Text Info -->
            <div>
              <template v-if="loading">
                <div class="h-3 w-24 bg-slate-200 rounded animate-pulse mb-1.5"></div>
                <div class="h-4 w-36 bg-slate-200 rounded animate-pulse"></div>
              </template>
              <template v-else>
                <div class="flex items-center gap-1.5">
                  <span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 uppercase">
                    {{ selectedStudent?.grade?.level }} {{ selectedStudent?.grade?.label }}
                  </span>
                  <span class="text-[11px] text-slate-400 font-medium">{{ selectedStudent?.grade?.laqob }}</span>
                </div>
                <p class="text-sm font-bold text-slate-900 mt-0.5 truncate max-w-[220px]">
                  {{ selectedStudent?.nama || '-' }}
                </p>
              </template>
            </div>
          </div>

          <div class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
            <i class="bx bx-chevron-down text-xl"></i>
          </div>
        </div>
      </section>

      <!-- FILTER TANGGAL -->
      <section class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <!-- Tanggal Mulai -->
          <div class="space-y-1.5">
            <label class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Tanggal Mulai</label>
            <input
              v-model="startDate"
              type="date"
              class="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition"
            />
          </div>

          <!-- Tanggal Selesai -->
          <div class="space-y-1.5">
            <label class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Tanggal Selesai</label>
            <input
              v-model="endDate"
              type="date"
              class="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition"
            />
          </div>
        </div>

        <div class="flex gap-2 pt-1">
          <button
            @click="handleFilter"
            class="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-2.5 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider shadow-xs active:scale-[0.98] transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <i class="bx bx-filter-alt text-sm"></i>
            <span>Tampilkan</span>
          </button>

          <button
            @click="handleExport"
            class="w-10 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl flex items-center justify-center transition active:scale-[0.98] cursor-pointer"
            title="Export / Opsi"
          >
            <i class="bx bx-cog text-lg"></i>
          </button>
        </div>
      </section>

      <!-- RINCIAN TRANSAKSI COMPONENT -->
      <Transaksi 
        :transaksi="transaksi" 
        :loading="loadingTransaksi"
        @show-jajane="handleShowJajane"
      />

      <!-- CHILD SELECTOR DRAWER -->
      <StudentSelector
        :show="showChildModal"
        :students="student"
        :selected="selectedStudent"
        @close="showChildModal = false"
        @select="handleSelectStudent"
      />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api/axios'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'
import StudentSelector from '../components/StudentSelector.vue'
import Transaksi from '../components/Transaksi0.vue'

const today = new Date().toISOString().split('T')[0]

const startDate = ref(today)
const endDate = ref(today)

const auth = useAuthStore()
const router = useRouter()

const loading = ref(true)
const loadingTransaksi = ref(false)

const student = ref([])
const transaksi = ref([])

const selectedStudent = ref(null)
const showChildModal = ref(false)

if (!auth.token) {
  router.push('/login')
}

const fetchStudent = async () => {
  loading.value = true
  try {
    student.value = await auth.getStudents()

    if (student.value.length > 0) {
      selectedStudent.value = student.value.find(s => s.kode === auth.student) || student.value[0]
      const remember = !!localStorage.getItem('token')
      auth.setStudent(selectedStudent.value.kode, remember)
      await getTransaksi()
    }
  } catch (err) {
    console.error(err)
    alert('Gagal mengambil data siswa')
  } finally {
    loading.value = false
  }
}

const getTransaksi = async () => {
  transaksi.value = []
  loadingTransaksi.value = true

  try {
    const form = new FormData()
    form.append("student", selectedStudent.value.kode)
    form.append("mulai", startDate.value)
    form.append("selesai", endDate.value)

    const response = await api.post('eMaqsaf/transaksi', form, {
      headers: { Authorization: auth.token }
    })

    transaksi.value = response.data
  } catch (err) {
    console.error(err)
    alert("Tidak dapat mengambil transaksi.")
  } finally {
    loadingTransaksi.value = false
  }
}

const handleSelectStudent = async (item) => {
  selectedStudent.value = item
  showChildModal.value = false
  const remember = !!localStorage.getItem('token')
  auth.setStudent(item.kode, remember)
  await getTransaksi()
}

const handleFilter = async () => {
  await getTransaksi()
}

const handleExport = () => {
  alert("Fitur Export belum tersedia")
}

const handleShowJajane = (item) => {
  // Optional trigger
}

const goHome = () => {
  router.push('/home')
}

onMounted(() => {
  fetchStudent()
})
</script>
