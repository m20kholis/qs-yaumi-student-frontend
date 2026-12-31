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
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4 shrink-0">
            <div>
              <h3 class="text-base font-semibold text-slate-900 tracking-tight">Pilih Siswa</h3>
              <p class="text-xs text-slate-500">Pilih akun siswa untuk melihat data & tagihan</p>
            </div>
            <button
              @click="$emit('close')"
              class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors"
            >
              <i class="bx bx-x text-lg"></i>
            </button>
          </div>

          <!-- Students List -->
          <div class="space-y-2.5 overflow-y-auto pr-0.5">
            <div
              v-for="s in students"
              :key="s.kode"
              @click="selectStudent(s)"
              class="group flex items-center justify-between p-3.5 rounded-xl cursor-pointer transition-all duration-150 border"
              :class="selected?.kode === s.kode
                ? 'border-slate-900 bg-slate-50/80 shadow-xs ring-1 ring-slate-900/10'
                : 'border-slate-200/80 bg-white hover:bg-slate-50/60 hover:border-slate-300'"
            >
              <div class="flex items-center gap-3 min-w-0">
                <!-- Avatar with Badge -->
                <div
                  class="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-base transition-colors shrink-0"
                  :class="selected?.kode === s.kode
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200'"
                >
                  {{ s.nama?.charAt(0) || '-' }}
                </div>

                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 mb-0.5">
                    <span
                      class="inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium border"
                      :class="selected?.kode === s.kode
                        ? 'bg-slate-200/60 text-slate-900 border-slate-300'
                        : 'bg-slate-100 text-slate-600 border-slate-200/60'"
                    >
                      {{ s.grade?.level }} {{ s.grade?.label }}
                    </span>
                    <span v-if="s.grade?.laqob" class="text-[10px] text-slate-600 truncate">
                      • {{ s.grade?.laqob }}
                    </span>
                  </div>
                  <p class="font-semibold text-sm text-slate-900 truncate">
                    {{ s.nama }}
                  </p>
                </div>
              </div>

              <!-- Selected Radio Circle Indicator -->
              <div class="shrink-0 ml-3">
                <div
                  class="w-5 h-5 rounded-full flex items-center justify-center transition-all border"
                  :class="selected?.kode === s.kode
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-300 bg-transparent'"
                >
                  <i v-if="selected?.kode === s.kode" class="bx bx-check text-sm font-bold"></i>
                </div>
              </div>

            </div>
          </div>

        </div>
      </transition>

    </div>
  </transition>
</template>

<script setup>
defineProps({
  show: Boolean,
  students: Array,
  selected: Object
})

const emit = defineEmits(['close', 'select'])

const selectStudent = (student) => {
  emit('select', student)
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

.slide-up-enter-active {
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.slide-up-leave-active {
  transition: transform 0.2s ease-in;
}
.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
}
</style>