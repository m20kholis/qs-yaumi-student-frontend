<template>
  <!-- Modal Backdrop -->
  <div 
    v-if="show" 
    class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[60] flex justify-center items-end sm:items-center transition-all duration-300"
    @click.self="$emit('close')"
  >
    <!-- Modal Content Drawer -->
    <div 
      class="bg-white w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl flex flex-col max-h-[85vh] shadow-2xl relative overflow-hidden"
      :class="show ? 'animate-slide-up' : ''"
    >
      <!-- Handle for mobile -->
      <div class="flex justify-center pt-2.5 pb-1 sm:hidden">
        <div class="w-12 h-1.5 bg-slate-200 rounded-full"></div>
      </div>

      <!-- Header -->
      <div class="px-5 py-3.5 flex items-center justify-between border-b border-slate-100">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200/60">
            <i class="bx bx-megaphone text-lg"></i>
          </div>
          <div>
            <h3 class="font-bold text-slate-900 text-sm leading-tight">Panggilan Siswa</h3>
            <p class="text-[10px] text-slate-500 font-medium">Panggil ananda menuju titik lokasi penjemputan</p>
          </div>
        </div>

        <button 
          @click="$emit('close')" 
          class="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition cursor-pointer"
        >
          <i class="bx bx-x text-xl"></i>
        </button>
      </div>

      <!-- Content -->
      <div class="p-5 overflow-y-auto flex-1 space-y-4 custom-scrollbar">
        <!-- Loading -->
        <div v-if="loading" class="flex flex-col items-center justify-center py-8">
          <div class="w-8 h-8 border-3 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
          <p class="text-xs text-slate-500 mt-2 font-medium">Memuat titik lokasi penjemputan...</p>
        </div>

        <!-- No Data / Error -->
        <div v-else-if="!students.length" class="text-center py-8">
          <div class="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-2 text-slate-400">
            <i class="bx bx-error-circle text-2xl"></i>
          </div>
          <h4 class="font-bold text-slate-700 text-xs">Lokasi Belum Diatur</h4>
          <p class="text-[11px] text-slate-400 mt-0.5">Admin madrasah belum mengonfigurasi titik lokasi panggilan.</p>
        </div>

        <!-- List Anak & Lokasi -->
        <div v-else class="space-y-3">
          <div 
            v-for="student in students" 
            :key="student.kode" 
            class="border border-slate-200/80 rounded-2xl p-4 bg-slate-50/50 space-y-3"
          >
            <div class="flex items-center gap-3 pb-3 border-b border-slate-200/60">
              <div class="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-700 font-bold text-sm shadow-xs shrink-0">
                {{ student.nama.charAt(0) }}
              </div>
              <div class="min-w-0">
                <h4 class="font-bold text-slate-900 text-xs truncate leading-snug">{{ student.nama }}</h4>
                <p class="text-[10px] text-slate-500 mt-0.5">
                  {{ student.grade?.level }} {{ student.grade?.label }} ({{ student.grade?.laqob }})
                </p>
              </div>
            </div>

            <div v-if="student.lokasi && student.lokasi.length > 0">
              <p class="text-[11px] font-semibold text-slate-600 mb-2">Pilih lokasi penjemputan:</p>
              <div class="grid grid-cols-2 gap-2">
                <button 
                  v-for="lok in student.lokasi" 
                  :key="lok.id"
                  @click="panggil(student, lok.nama_lokasi)"
                  :disabled="isCalling"
                  class="px-3 py-2.5 bg-white border border-slate-200/90 hover:border-slate-400 rounded-xl text-xs font-semibold text-slate-800 hover:bg-slate-50 transition flex items-center justify-center gap-1.5 shadow-2xs active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <i class="bx bx-map-pin text-emerald-600 text-sm"></i>
                  <span class="truncate">{{ lok.nama_lokasi }}</span>
                </button>
              </div>
            </div>
            <div v-else class="text-[11px] text-center text-slate-400 py-3 italic bg-white rounded-xl border border-dashed border-slate-200">
              Titik lokasi belum tersedia untuk jenjang ini.
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import api from '../api/axios'
import Swal from 'sweetalert2'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

const loading = ref(false)
const isCalling = ref(false)
const students = ref([])

watch(() => props.show, async (newVal) => {
  if (newVal) {
    await loadLokasi()
  } else {
    students.value = []
  }
})

const loadLokasi = async () => {
  loading.value = true
  try {
    const res = await api.post('/dashboard/panggilan-lokasi')
    students.value = res.data
  } catch (e) {
    console.error('Gagal mengambil lokasi pemanggilan:', e)
    students.value = []
  } finally {
    loading.value = false
  }
}

const panggil = async (student, lokasiNama) => {
  isCalling.value = true
  try {
    await api.post('/dashboard/panggilan-siswa', {
      id: student.kode,
      unit: student.unit,
      dimana: lokasiNama
    })

    Swal.fire({
      icon: 'success',
      title: 'Panggilan Terkirim',
      text: `Memanggil ${student.nama.split(' ')[0]} ke ${lokasiNama}`,
      toast: true,
      position: 'top',
      showConfirmButton: false,
      timer: 3000
    })
  } catch (e) {
    console.error(e)
    const errMsg = e.response?.data?.message || 'Gagal memanggil siswa.'
    Swal.fire({
      icon: 'error',
      title: 'Gagal',
      text: errMsg,
      confirmButtonColor: '#0f172a'
    })
  } finally {
    isCalling.value = false
  }
}
</script>

<style scoped>
.animate-slide-up {
  animation: slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes slideUp {
  0% { transform: translateY(100%); }
  100% { transform: translateY(0); }
}

.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 20px;
}
</style>
