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
            <h1 class="text-base font-bold text-slate-900 leading-tight">eMoney Civitas</h1>
            <p class="text-[11px] text-slate-500 font-medium">Mutasi saldo kantin akun guru</p>
          </div>
        </div>
        <div class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
          <i class="bx bx-credit-card text-lg"></i>
        </div>
      </div>
    </header>

    <main class="flex-1 px-4 py-5 space-y-4 max-w-md mx-auto w-full">
      <!-- NAMA CIVITAS CARD -->
      <section class="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div v-if="loading" class="w-11 h-11 rounded-full bg-slate-200 animate-pulse"></div>
            <div v-else class="w-11 h-11 rounded-full bg-indigo-50 border border-indigo-200/80 flex items-center justify-center text-indigo-700 font-bold text-base shadow-xs">
              {{ civitasName?.charAt(0) || 'G' }}
            </div>

            <div>
              <template v-if="loading">
                <div class="h-3 w-24 bg-slate-200 rounded animate-pulse mb-1.5"></div>
                <div class="h-4 w-36 bg-slate-200 rounded animate-pulse"></div>
              </template>
              <template v-else>
                <div class="flex items-center gap-1.5">
                  <span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/60 uppercase">
                    Akun Civitas / Guru
                  </span>
                </div>
                <p class="text-sm font-bold text-slate-900 mt-0.5 truncate max-w-[220px]">
                  {{ civitasName || 'Civitas' }}
                </p>
              </template>
            </div>
          </div>
        </div>
      </section>

      <!-- FILTER TANGGAL MUTASI -->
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

      <!-- RINCIAN EMONEY COMPONENT -->
      <Emoney 
        :emoney="emoney" 
        :loading="loadingEmoney"
        @show-jajane="handleShowJajane"
      />

      <!-- DETAIL JAJANE DRAWER -->
      <Jajane 
        :show="showJajaneModal"
        :transaksi="selectedTransaksi"
        :studentKode="auth.student"
        @close="showJajaneModal = false" 
      />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api/axios'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'
import Emoney from '../components/Emoney0.vue'
import Jajane from '../components/Jajane.vue'

const today = new Date().toISOString().split('T')[0]

const startDate = ref(today)
const endDate = ref(today)

const auth = useAuthStore()
const router = useRouter()

const loading = ref(true)
const loadingEmoney = ref(false)

const emoney = ref({ balance: 0, list: [] })
const civitasName = ref('')
const showJajaneModal = ref(false)
const selectedTransaksi = ref(null)

if (!auth.token || auth.role !== 'guru') {
  router.push('/login')
}

const fetchCivitasData = async () => {
  loading.value = true
  try {
    const response = await api.post('/dashboardCivitas', {}, {
      headers: { Authorization: auth.token }
    })
    civitasName.value = response.data.user?.nama || response.data.user?.name || 'Civitas'
    await getTransaksi()
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const getTransaksi = async () => {
  emoney.value = { balance: 0, list: [] }
  loadingEmoney.value = true

  try {
    const form = new FormData()
    form.append("student", auth.student)
    form.append("mulai", startDate.value)
    form.append("selesai", endDate.value)

    const response = await api.post('eMaqsaf/emoney', form, {
      headers: { Authorization: auth.token }
    })

    emoney.value = response.data
  } catch (err) {
    console.error(err)
    alert("Tidak dapat mengambil riwayat emoney.")
  } finally {
    loadingEmoney.value = false
  }
}

const handleFilter = async () => {
  await getTransaksi()
}

const handleExport = () => {
  alert("Fitur Export belum tersedia")
}

const handleShowJajane = (item) => {
  selectedTransaksi.value = item
  showJajaneModal.value = true
}

const goHome = () => {
  router.push('/home/civitas')
}

onMounted(() => {
  fetchCivitasData()
})
</script>
