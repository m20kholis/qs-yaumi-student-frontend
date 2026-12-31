<template>
  <transition name="fade">
    <div v-if="show" class="fixed inset-0 z-[60] flex items-end justify-center">

      <!-- BACKDROP WITH BLUR -->
      <div
        class="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        @click="$emit('close')"
      ></div>

      <!-- BOTTOM SHEET DRAWER (SHADCN/UI STYLE) -->
      <transition name="slide-up">
        <div
          class="relative w-full max-w-[430px] bg-white rounded-t-2xl border-t border-slate-200 shadow-2xl p-5 z-10 max-h-[85vh] flex flex-col"
        >
          <!-- Drag Handle -->
          <div class="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-4 shrink-0"></div>

          <!-- Sheet Header -->
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-3 shrink-0">
            <div>
              <h3 class="text-base font-semibold text-slate-900 tracking-tight">Pilih Halaqoh</h3>
              <p class="text-xs text-slate-500">
                {{ activeGradeLabel ? `Kelompok halaqoh ${activeGradeLabel}` : 'Filter kelompok belajar tahfidz' }}
              </p>
            </div>
            <button
              @click="$emit('close')"
              class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
            >
              <i class="bx bx-x text-lg"></i>
            </button>
          </div>

          <!-- Halaqoh List -->
          <div class="space-y-2 overflow-y-auto pr-0.5 max-h-[60vh]">
            
            <!-- Opsi 1: Semua Halaqoh -->
            <div
              @click="handleSelect({ id: 'ALL', nama: 'Semua Halaqoh', pengampu: 'Semua Siswa di Kelas' })"
              class="group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-150 border"
              :class="selected?.id === 'ALL'
                ? 'border-emerald-700 bg-emerald-50/70 shadow-xs ring-1 ring-emerald-600/30'
                : 'border-slate-200/80 bg-white hover:bg-slate-50/70 hover:border-slate-300'"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div
                  class="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg transition-colors shrink-0"
                  :class="selected?.id === 'ALL'
                    ? 'bg-emerald-800 text-white'
                    : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200'"
                >
                  <i class="bx bx-grid-alt"></i>
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="font-bold text-xs text-slate-900 truncate">Semua Halaqoh</span>
                    <span class="px-1.5 py-0.2 rounded text-[9px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                      Seluruh Kelas
                    </span>
                  </div>
                  <span class="text-[11px] text-slate-500 block mt-0.5 truncate">
                    Menampilkan data seluruh siswa di kelas
                  </span>
                </div>
              </div>

              <div class="flex items-center gap-2 flex-shrink-0 ml-2">
                <i
                  v-if="selected?.id === 'ALL'"
                  class="bx bx-check-circle text-emerald-700 text-xl font-bold"
                ></i>
                <i v-else class="bx bx-chevron-right text-slate-300 group-hover:text-slate-500 text-lg"></i>
              </div>
            </div>

            <!-- Separator jika ada daftar halaqoh -->
            <div v-if="halaqohList && halaqohList.length > 0" class="pt-1 pb-0.5">
              <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-1">
                Daftar Halaqoh di Kelas
              </span>
            </div>

            <!-- List Halaqoh dari Database -->
            <div
              v-for="h in halaqohList"
              :key="h.id"
              @click="handleSelect(h)"
              class="group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-150 border"
              :class="selected?.id === h.id
                ? 'border-emerald-700 bg-emerald-50/70 shadow-xs ring-1 ring-emerald-600/30'
                : (isStudentHalaqoh(h.id) ? 'border-amber-300/80 bg-amber-50/30 hover:bg-amber-50/60' : 'border-slate-200/80 bg-white hover:bg-slate-50/70 hover:border-slate-300')"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div
                  class="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-colors shrink-0"
                  :class="selected?.id === h.id
                    ? 'bg-emerald-800 text-white'
                    : (isStudentHalaqoh(h.id) ? 'bg-amber-400 text-amber-950 font-black' : 'bg-emerald-100 text-emerald-800 group-hover:bg-emerald-200')"
                >
                  <i class="bx bx-book-bookmark text-base"></i>
                </div>

                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="font-bold text-xs text-slate-900 truncate">{{ h.nama }}</span>
                    <!-- Badge Ananda jika halaqoh siswa aktif -->
                    <span
                      v-if="isStudentHalaqoh(h.id)"
                      class="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-400 text-amber-950 flex items-center gap-1 shadow-2xs border border-amber-300"
                    >
                      <i class="bx bx-star text-[10px]"></i>
                      Halaqoh Ananda
                    </span>
                  </div>
                  <span class="text-[11px] text-slate-500 block mt-0.5 truncate">
                    Pengampu: {{ h.pengampu || '-' }}
                    <template v-if="h.total_santri !== undefined">
                      • {{ h.total_santri }} siswa
                    </template>
                  </span>
                </div>
              </div>

              <div class="flex items-center gap-2 flex-shrink-0 ml-2">
                <i
                  v-if="selected?.id === h.id"
                  class="bx bx-check-circle text-emerald-700 text-xl font-bold"
                ></i>
                <i v-else class="bx bx-chevron-right text-slate-300 group-hover:text-slate-500 text-lg"></i>
              </div>
            </div>

            <div v-if="(!halaqohList || halaqohList.length === 0)" class="text-center py-6 text-xs text-slate-400">
              Belum ada data kelompok halaqoh di kelas ini
            </div>

          </div>

        </div>
      </transition>
    </div>
  </transition>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  halaqohList: {
    type: Array,
    default: () => [],
  },
  selected: {
    type: Object,
    default: null,
  },
  currentStudent: {
    type: Object,
    default: null,
  },
  activeGradeLabel: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['close', 'select'])

// Helper apakah ID merupakan halaqoh ananda
const isStudentHalaqoh = (hId) => {
  if (!props.currentStudent) return false
  const sHalaqohId = props.currentStudent.halaqoh || props.currentStudent.halaqohDetail?.id
  return sHalaqohId != null && String(sHalaqohId) === String(hId)
}

const handleSelect = (halaqoh) => {
  emit('select', halaqoh)
  emit('close')
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
}
</style>
