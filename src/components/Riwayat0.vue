<script setup>
const props = defineProps({
  detail: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const formatNumber = (value) => {
  return new Intl.NumberFormat('id-ID').format(Number(value) || 0)
}

const formatBulan = (value) => {
  if (!value) return '-'

  if (value.includes(' ')) {
    const [bulan, tahun] = value.split(' ')
    return `${bulan.slice(0, 3)} ${tahun}`
  }

  const date = new Date(value)
  if (!isNaN(date)) {
    const bulan = date.toLocaleString('id-ID', { month: 'short' })
    const tahun = date.getFullYear()
    return `${bulan} ${tahun}`
  }

  return value
}
</script>

<template>
  <div class="space-y-3">
    <!-- Header Title -->
    <div class="flex items-center justify-between px-1">
      <h3 class="text-sm font-bold text-slate-900">Histori Pembayaran</h3>
      <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 uppercase tracking-wide">
        Riwayat
      </span>
    </div>

    <!-- ================= LOADING SKELETON ================= -->
    <template v-if="loading">
      <div class="space-y-3">
        <div v-for="i in 2" :key="i" class="p-4 bg-white border border-slate-200/80 rounded-2xl animate-pulse space-y-3">
          <div class="flex justify-between">
            <div class="h-3.5 w-32 bg-slate-200 rounded"></div>
            <div class="h-3.5 w-24 bg-slate-200 rounded"></div>
          </div>
          <div class="h-8 bg-slate-100 rounded-xl"></div>
        </div>
      </div>
    </template>

    <!-- ================= EMPTY STATE ================= -->
    <template v-else-if="!detail || !detail.length">
      <div class="bg-white border border-slate-200/80 rounded-2xl p-8 text-center">
        <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-slate-400">
          <i class="bx bx-receipt text-2xl"></i>
        </div>
        <p class="text-xs font-bold text-slate-700">Belum Ada Riwayat Transaksi</p>
        <p class="text-[11px] text-slate-400 mt-0.5">Tidak ditemukan transaksi pembayaran untuk periode ini.</p>
      </div>
    </template>

    <!-- ================= DATA LIST ================= -->
    <template v-else>
      <div class="space-y-3">
        <div
          v-for="t in detail"
          :key="t.kode"
          class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden transition-all hover:border-slate-300"
        >
          <!-- Top Card Header -->
          <div class="bg-slate-50/70 p-3.5 border-b border-slate-200/70 flex items-center justify-between">
            <div>
              <div class="flex items-center gap-1.5">
                <span class="font-bold text-xs text-slate-900 tracking-tight">{{ t.kode }}</span>
                <span class="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-slate-200/70 text-slate-700">
                  {{ t.via }}
                </span>
              </div>
              <p class="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                <i class="bx bx-calendar text-xs"></i>
                {{ t.created }}
              </p>
            </div>
            
            <div class="text-right">
              <span class="text-sm font-extrabold text-emerald-600">
                Rp {{ formatNumber(t.nominal) }}
              </span>
            </div>
          </div>

          <!-- Items Breakdown -->
          <div class="p-3.5 space-y-2">
            <!-- Table Header -->
            <div class="grid grid-cols-4 text-[10px] font-semibold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100">
              <span>Pos Billing</span>
              <span class="text-center">Bulan</span>
              <span class="text-center">Status</span>
              <span class="text-right">Nominal</span>
            </div>

            <!-- Item Rows -->
            <div
              v-for="s in t.tuitions"
              :key="s.id"
              class="grid grid-cols-4 items-center text-xs py-1"
            >
              <span class="font-medium text-slate-800 text-[11px] truncate pr-1">
                {{ s.billing?.nama }}
              </span>

              <span class="text-slate-500 text-[11px] text-center whitespace-nowrap">
                {{ formatBulan(s.bulan) }}
              </span>

              <div class="text-center">
                <span
                  class="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide inline-block"
                  :class="s.status === 'Lunas'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                    : 'bg-rose-50 text-rose-700 border border-rose-200/60'"
                >
                  {{ s.status }}
                </span>
              </div>

              <span class="text-right text-[11px] font-bold text-slate-900 whitespace-nowrap">
                Rp {{ formatNumber(s.nominal) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Info Box -->
        <div class="p-3.5 bg-sky-50/60 border border-sky-200/60 rounded-xl flex gap-2.5 text-sky-900">
          <i class="bx bx-info-circle text-sky-600 text-lg shrink-0 mt-0.5"></i>
          <p class="text-[11px] leading-relaxed text-sky-800">
            Riwayat di atas mencakup seluruh pembayaran yang telah diproses oleh sistem. Hubungi tata usaha jika terdapat ketidaksesuaian data.
          </p>
        </div>
      </div>
    </template>
  </div>
</template>