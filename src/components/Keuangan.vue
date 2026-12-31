<template>
  <section class="mt-5">
    <div class="flex items-center justify-between mb-3 px-1">
      <div>
        <h2 class="text-sm font-semibold text-slate-900 tracking-tight">
          Ringkasan Keuangan
        </h2>
        <p class="text-[11px] text-slate-500">Saldo tabungan & kewajiban tagihan</p>
      </div>
    </div>

    <Swiper
      :modules="[Pagination]"
      :space-between="10"
      :slides-per-view="1.2"
      :pagination="{ clickable: true }"
      class="!pb-6"
    >
      <!-- TAGIHAN -->
      <SwiperSlide class="!w-[52%]" v-if="auth.role !== 'guru'">
        <div class="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between h-[105px]">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1.5 text-slate-600">
              <div class="w-6 h-6 rounded-md bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-600">
                <i class="bx bx-receipt text-xs"></i>
              </div>
              <span class="text-[11px] font-semibold text-slate-700 tracking-tight">
                Tagihan
              </span>
            </div>
            <span v-if="!loading && tagihan > 0" class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
          </div>

          <div v-if="loading" class="h-6 w-24 bg-slate-100 animate-pulse rounded-md mt-2"></div>
          <div v-else class="mt-2">
            <div class="text-base font-bold text-slate-900 tracking-tight truncate">
              Rp {{ format(tagihan) }}
            </div>
            <span class="text-[10px] text-slate-600 font-medium">
              {{ tagihan > 0 ? 'Belum lunas' : 'Semua lunas' }}
            </span>
          </div>
        </div>
      </SwiperSlide>

      <!-- TABUNGAN -->
      <SwiperSlide class="!w-[52%]" v-if="!isDharmalestari">
        <div class="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between h-[105px]">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1.5 text-slate-600">
              <div class="w-6 h-6 rounded-md bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-emerald-600">
                <i class="bx bx-wallet text-xs"></i>
              </div>
              <span class="text-[11px] font-semibold text-slate-700 tracking-tight">
                Tabungan
              </span>
            </div>
            <span class="inline-flex items-center rounded-full bg-emerald-50 px-1.5 py-0.2 text-[9px] font-medium text-emerald-700 border border-emerald-200/50">
              Aktif
            </span>
          </div>

          <div v-if="loading" class="h-6 w-24 bg-slate-100 animate-pulse rounded-md mt-2"></div>
          <div v-else class="mt-2">
            <div class="text-base font-bold text-slate-900 tracking-tight truncate">
              Rp {{ format(tabungan) }}
            </div>
            <span class="text-[10px] text-slate-600 font-medium">Saldo simpanan</span>
          </div>
        </div>
      </SwiperSlide>

      <!-- EMONEY -->
      <SwiperSlide class="!w-[52%]">
        <div class="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between h-[105px]">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1.5 text-slate-600">
              <div class="w-6 h-6 rounded-md bg-indigo-50 border border-indigo-200/60 flex items-center justify-center text-indigo-600">
                <i class="bx bx-credit-card text-xs"></i>
              </div>
              <span class="text-[11px] font-semibold text-slate-700 tracking-tight">
                E-Money
              </span>
            </div>
            <span class="inline-flex items-center rounded-full bg-indigo-50 px-1.5 py-0.2 text-[9px] font-medium text-indigo-700 border border-indigo-200/50">
              Kantin
            </span>
          </div>

          <div v-if="loading" class="h-6 w-24 bg-slate-100 animate-pulse rounded-md mt-2"></div>
          <div v-else class="mt-2">
            <div class="text-base font-bold text-slate-900 tracking-tight truncate">
              Rp {{ format(emoney) }}
            </div>
            <span class="text-[10px] text-slate-600 font-medium">Saldo kartu santri</span>
          </div>
        </div>
      </SwiperSlide>
    </Swiper>
  </section>
</template>

<style>
.swiper-pagination {
  bottom: 2px !important;
}
.swiper-pagination-bullet {
  width: 5px;
  height: 5px;
  background: #cbd5e1;
  opacity: 1;
  transition: all 0.2s ease;
}
.swiper-pagination-bullet-active {
  width: 14px;
  border-radius: 4px;
  background: #0f172a;
}
</style>

<script setup>
import { computed } from 'vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Pagination } from 'swiper/modules'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()

const isDharmalestari = computed(() => {
  return window.location.hostname.includes('dharmalestari')
})

import 'swiper/css'
import 'swiper/css/pagination'

defineProps({
  tagihan: Number,
  tabungan: Number,
  emoney: Number,
  loading: Boolean
})

const format = (value) => {
  return new Intl.NumberFormat('id-ID').format(value || 0)
}
</script>