<template>
  <section class="mt-6 px-1">
    <div class="flex items-center justify-between mb-3">
      <div>
        <h2 class="text-sm font-semibold text-slate-900 tracking-tight">
          Aktivitas Terkini
        </h2>
        <p class="text-[11px] text-slate-500">Mutasi & transaksi pembayaran terakhir</p>
      </div>
    </div>

    <div class="space-y-3">
      <!-- Loading Skeleton -->
      <template v-if="loading">
        <div v-for="i in 3" :key="i" class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs animate-pulse space-y-3">
          <div class="flex items-center justify-between">
            <div class="h-3 w-20 bg-slate-200 rounded"></div>
            <div class="h-3 w-14 bg-slate-200 rounded"></div>
          </div>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-slate-200"></div>
              <div class="space-y-1.5">
                <div class="h-3.5 w-24 bg-slate-200 rounded"></div>
                <div class="h-2.5 w-16 bg-slate-200 rounded"></div>
              </div>
            </div>
            <div class="h-4 w-16 bg-slate-200 rounded"></div>
          </div>
        </div>
      </template>

      <!-- TABUNGAN ITEM -->
      <template v-if="last_tabungan && !isDharmalestari">
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all">
          <div class="flex items-center justify-between pb-2 mb-3 border-b border-slate-100">
            <div class="flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 bg-teal-500 rounded-full"></span>
              <span class="text-[11px] font-semibold text-slate-700 uppercase tracking-wider">
                Tabungan
              </span>
            </div>
            <button @click="goTo('tabungan')" class="text-slate-600 hover:text-slate-950 text-xs font-semibold flex items-center gap-0.5 transition-colors">
              Lihat Semua <i class="bx bx-chevron-right text-sm"></i>
            </button>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 shrink-0">
                <i class="bx bx-wallet text-xl"></i>
              </div>
              <div>
                <h4 class="text-sm font-semibold text-slate-900">
                  {{ props.last_tabungan.tipe === 'kredit' ? 'Penarikan' : 'Setoran' }}
                </h4>
                <p class="text-[11px] text-slate-400 mt-0.5">
                  {{ props.last_tabungan.created }}
                </p>
              </div>
            </div>

            <div class="text-right">
              <span
                class="text-sm font-bold tracking-tight inline-block"
                :class="props.last_tabungan.tipe === 'kredit' ? 'text-rose-600' : 'text-emerald-600'"
              >
                {{ props.last_tabungan.tipe === 'kredit' ? '-' : '+' }}Rp {{ format(props.last_tabungan.nominal) }}
              </span>
              <p class="text-[10px] text-slate-400 mt-0.5 capitalize">{{ props.last_tabungan.tipe }}</p>
            </div>
          </div>
        </div>
      </template>

      <!-- PEMBAYARAN ITEM -->
      <template v-if="last_pembayaran">
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all">
          <div class="flex items-center justify-between pb-2 mb-3 border-b border-slate-100">
            <div class="flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 bg-sky-500 rounded-full"></span>
              <span class="text-[11px] font-semibold text-slate-700 uppercase tracking-wider">
                Pembayaran Tagihan
              </span>
            </div>
            <button @click="goTo('riwayat')" class="text-slate-600 hover:text-slate-950 text-xs font-semibold flex items-center gap-0.5 transition-colors">
              Lihat Semua <i class="bx bx-chevron-right text-sm"></i>
            </button>
          </div>

          <div
            class="flex items-center justify-between cursor-pointer group"
            @click="emit('show-riwayat', props.last_pembayaran.kode)"
          >
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600 shrink-0">
                <i class="bx bx-receipt text-xl"></i>
              </div>
              <div>
                <h4 class="text-sm font-semibold text-slate-900 group-hover:text-sky-600 transition-colors">
                  {{ props.last_pembayaran.nama || 'Tagihan Pendidikan' }}
                </h4>
                <p class="text-[11px] text-slate-400 mt-0.5">
                  {{ props.last_pembayaran.created }}
                </p>
              </div>
            </div>

            <div class="text-right">
              <span class="text-sm font-bold tracking-tight text-slate-900">
                Rp {{ format(props.last_pembayaran.nominal) }}
              </span>
              <div class="flex items-center justify-end gap-1 mt-0.5">
                <span class="inline-flex items-center px-1.5 py-0.2 rounded-md text-[9px] font-medium bg-sky-50 text-sky-700 border border-sky-200/60">
                  Lunas
                </span>
                <i class="bx bx-chevron-right text-slate-400 text-xs"></i>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- EMONEY / JAJANAN ITEM -->
      <template v-if="last_emoney">
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all">
          <div class="flex items-center justify-between pb-2 mb-3 border-b border-slate-100">
            <div class="flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
              <span class="text-[11px] font-semibold text-slate-700 uppercase tracking-wider">
                E-Money / Kantin
              </span>
            </div>
            <button @click="goTo('emoney')" class="text-slate-600 hover:text-slate-950 text-xs font-semibold flex items-center gap-0.5 transition-colors">
              Lihat Semua <i class="bx bx-chevron-right text-sm"></i>
            </button>
          </div>

          <div
            class="flex items-center justify-between cursor-pointer group"
            @click="emit('show-jajane', props.last_emoney.kode)"
          >
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                <i class="bx bx-shopping-bag text-xl"></i>
              </div>
              <div>
                <h4 class="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {{ props.last_emoney.nama || 'Transaksi Kantin' }}
                </h4>
                <p class="text-[11px] text-slate-400 mt-0.5">
                  {{ props.last_emoney.created }}
                </p>
              </div>
            </div>

            <div class="text-right">
              <span class="text-sm font-bold tracking-tight text-rose-600">
                -Rp {{ format(props.last_emoney.nominal) }}
              </span>
              <div class="flex items-center justify-end gap-1 mt-0.5">
                <span class="text-[10px] text-slate-400">Rincian</span>
                <i class="bx bx-chevron-right text-slate-400 text-xs"></i>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- EMPTY STATE JIKA TIDAK ADA DATA -->
      <div
        v-if="!loading && !last_tabungan && !last_pembayaran && !last_emoney"
        class="bg-slate-50 border border-slate-200/60 rounded-2xl p-6 text-center"
      >
        <i class="bx bx-time-five text-3xl text-slate-400 mb-1"></i>
        <p class="text-xs font-medium text-slate-500">Belum ada riwayat aktivitas terbaru</p>
      </div>

    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const isDharmalestari = computed(() => {
  return window.location.hostname.includes('dharmalestari')
})

const props = defineProps({
  last_tabungan: Object,
  last_pembayaran: Object,
  last_emoney: Object,
  loading: Boolean
})

const emit = defineEmits(['show-jajane', 'show-riwayat'])

const goTo = (route) => {
  router.push('/' + route)
}

const format = (value) => {
  return new Intl.NumberFormat('id-ID').format(value || 0)
}
</script>