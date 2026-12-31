<template>
  <div class="relative w-full overflow-hidden rounded-2xl bg-white shadow-xs border border-slate-100">
    <Swiper
      :modules="[Autoplay, Pagination]"
      :autoplay="{ delay: 4000, disableOnInteraction: false }"
      :pagination="{ clickable: true }"
      :space-between="12"
      :auto-height="true"
      :loop="true"
      class="w-full home-swiper"
    >
      <!-- Jika ada slider gambar dinamis dari API -->
      <template v-if="slider && slider.length">
        <SwiperSlide
          v-for="(item, idx) in slider"
          :key="'api-' + idx"
          class="overflow-hidden"
        >
          <div class="relative w-full flex items-center justify-center bg-slate-100">
            <img
              v-if="item.gambar"
              :src="item.gambar"
              loading="lazy"
              @load="markLoaded(idx)"
              :class="[
                'w-full h-auto block transition-all duration-700 ease-out',
                loadedImages[idx]
                  ? 'blur-0 scale-100 opacity-100'
                  : 'blur-sm scale-105 opacity-80'
              ]"
            />
            <div v-else class="text-xs text-slate-400 py-12">Gambar tidak tersedia</div>
          </div>
        </SwiperSlide>
      </template>

      <!-- Default Slide Pengumuman Islami Modern jika API kosong atau sebagai pelengkap -->
      <template v-else>
        <!-- Slide 1: Khataman Al-Qur'an Akbar -->
        <SwiperSlide>
          <div class="relative flex flex-col justify-between p-4 bg-gradient-to-r from-emerald-50/50 via-white to-amber-50/30 min-h-[175px]">
            <div class="absolute right-2 top-2 opacity-15 pointer-events-none">
              <svg class="w-32 h-32 text-amber-500" fill="currentColor" viewBox="0 0 100 100">
                <path d="M50 0 L58 35 L95 35 L65 57 L77 92 L50 70 L23 92 L35 57 L5 35 L42 35 Z"></path>
              </svg>
            </div>

            <div class="flex items-center justify-between z-10 relative">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold text-[10px]">
                Syiar Pesantren
              </span>
              <span class="text-xs text-slate-500 font-medium">1446 H</span>
            </div>

            <div class="my-2.5 z-10 relative">
              <span class="text-[10px] text-emerald-800 font-bold tracking-wider uppercase block">
                Arrusydi Media Islamic Boarding
              </span>
              <h3 class="text-sm font-bold text-slate-900 leading-snug mt-0.5">
                Selamat & Sukses Khataman Al-Qur'an Akbar
              </h3>
              <p class="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                Taqabbalallahu minna wa minkum. Mari sambut wisuda tahfidz santri angkatan VIII dengan doa dan tawajjuh bersama.
              </p>
            </div>

            <div class="flex items-center justify-between z-10 relative pt-1 pb-4">
              <span class="text-[10px] text-slate-400 font-medium">24 Dzulhijjah 1446 H</span>
              <button 
                @click="$emit('agenda')"
                class="px-3 py-1 rounded-lg bg-emerald-800 text-white text-[11px] font-semibold hover:bg-emerald-900 active:scale-95 transition-all shadow-xs flex items-center gap-1"
              >
                <span>Undangan</span>
                <i class="bx bx-calendar-event text-xs"></i>
              </button>
            </div>
          </div>
        </SwiperSlide>

        <!-- Slide 2: Kajian Parenting & Pengumuman KBM -->
        <SwiperSlide>
          <div class="relative flex flex-col justify-between p-4 bg-gradient-to-r from-teal-50/50 via-white to-emerald-50/40 min-h-[175px]">
            <div class="absolute right-3 top-3 opacity-15 pointer-events-none">
              <i class="bx bx-book-reader text-7xl text-emerald-700"></i>
            </div>

            <div class="flex items-center justify-between z-10 relative">
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-[10px]">
                Kajian Rutin
              </span>
              <span class="text-xs text-slate-500 font-medium">Ahad Pagi</span>
            </div>

            <div class="my-2.5 z-10 relative">
              <span class="text-[10px] text-teal-800 font-bold tracking-wider uppercase block">
                Pertemuan Wali Santri
              </span>
              <h3 class="text-sm font-bold text-slate-900 leading-snug mt-0.5">
                Tazkiyatun Nafs & Peran Orang Tua di Era Digital
              </h3>
              <p class="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                Menghadirkan narasumber pengasuh pesantren untuk sinergi pendidikan adab ananda di rumah dan asrama.
              </p>
            </div>

            <div class="flex items-center justify-between z-10 relative pt-1 pb-4">
              <span class="text-[10px] text-slate-400 font-medium">Masjid Utama Pesantren</span>
              <button 
                @click="$emit('agenda')"
                class="px-3 py-1 rounded-lg bg-teal-800 text-white text-[11px] font-semibold hover:bg-teal-900 active:scale-95 transition-all shadow-xs flex items-center gap-1"
              >
                <span>Info Kajian</span>
                <i class="bx bx-chevron-right text-xs"></i>
              </button>
            </div>
          </div>
        </SwiperSlide>
      </template>
    </Swiper>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay, Pagination } from 'swiper/modules'

import 'swiper/css'
import 'swiper/css/pagination'

const props = defineProps({
  slider: {
    type: Array,
    default: () => []
  }
})

defineEmits(['agenda'])

const loadedImages = ref({})

const markLoaded = (index) => {
  loadedImages.value[index] = true
}
</script>

<style>
.home-swiper .swiper-pagination {
  bottom: 6px !important;
}
.home-swiper .swiper-pagination-bullet {
  width: 5px;
  height: 5px;
  background: #94a3b8;
  opacity: 0.6;
  transition: all 0.25s ease;
}
.home-swiper .swiper-pagination-bullet-active {
  width: 14px;
  border-radius: 4px;
  background: #065f46;
  opacity: 1;
}
</style>