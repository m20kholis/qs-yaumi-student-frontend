<script setup>
import { computed } from 'vue'

const props = defineProps({
  tuition: {
    type: Array,
    default: () => []
  },
  total: {
    type: Number,
    default: 0
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const formatNumber = (value) => {
  return new Intl.NumberFormat('id-ID').format(value || 0)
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
  <section class="space-y-3">
    <!-- Header Rincian -->
    <div class="flex items-center justify-between px-1">
      <h2 class="text-sm font-bold text-slate-900">Rincian Pos Pembayaran</h2>
      <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 uppercase tracking-wide">
        Aktif
      </span>
    </div>

    <!-- Table Card Container -->
    <div class="overflow-hidden bg-white border border-slate-200/80 rounded-2xl shadow-xs">
      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left text-xs">
          <!-- Table Header -->
          <thead>
            <tr class="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
              <th class="px-4 py-3">Nama Pos</th>
              <th class="px-3 py-3">Bulan</th>
              <th class="px-4 py-3 text-right">Nominal</th>
            </tr>
          </thead>

          <!-- Table Body -->
          <tbody class="divide-y divide-slate-100">
            <!-- Loading Skeleton -->
            <template v-if="loading">
              <tr v-for="i in 3" :key="'skeleton-' + i">
                <td class="px-4 py-3.5">
                  <div class="h-3.5 w-32 bg-slate-200 rounded animate-pulse"></div>
                </td>
                <td class="px-3 py-3.5">
                  <div class="h-3.5 w-20 bg-slate-200 rounded animate-pulse"></div>
                </td>
                <td class="px-4 py-3.5 text-right">
                  <div class="h-3.5 w-20 ml-auto bg-slate-200 rounded animate-pulse"></div>
                </td>
              </tr>
            </template>

            <!-- Data Rows -->
            <template v-else-if="tuition && tuition.length">
              <tr 
                v-for="t in tuition" 
                :key="t.kode || t.idtuition || t.nama"
                class="hover:bg-slate-50/60 transition-colors"
              >
                <td class="px-4 py-3.5 font-semibold text-slate-800">
                  {{ t.nama || t.bnama }}
                </td>
                <td class="px-3 py-3.5 text-slate-500 whitespace-nowrap">
                  {{ formatBulan(t.bulan) }}
                </td>
                <td class="px-4 py-3.5 text-right font-bold text-slate-900 whitespace-nowrap">
                  Rp {{ formatNumber(t.nominal) }}
                </td>
              </tr>
            </template>

            <!-- Empty State -->
            <tr v-else>
              <td colspan="3" class="px-4 py-8 text-center text-slate-400">
                <i class="bx bx-check-circle text-2xl text-emerald-500 mb-1 block"></i>
                <p class="text-xs font-medium">Tidak ada tagihan yang belum dibayar.</p>
              </td>
            </tr>
          </tbody>

          <!-- Table Footer Total -->
          <tfoot v-if="tuition && tuition.length">
            <tr class="bg-slate-50/90 border-t border-slate-200/90 font-bold text-slate-900">
              <td colspan="2" class="px-4 py-3.5 text-xs uppercase tracking-tight">
                Total Tagihan
              </td>
              <td class="px-4 py-3.5 text-sm font-extrabold text-emerald-600 text-right whitespace-nowrap">
                Rp {{ formatNumber(total) }}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>

    <!-- Info Note -->
    <div class="flex items-start gap-2.5 p-3.5 bg-sky-50/60 rounded-xl border border-sky-200/60 text-sky-900">
      <i class="bx bx-info-circle text-sky-600 text-lg shrink-0 mt-0.5"></i>
      <p class="text-[11px] leading-relaxed text-sky-800">
        Tagihan di atas mencakup seluruh biaya administrasi untuk periode yang dipilih. Pastikan melakukan pembayaran sebelum tanggal jatuh tempo.
      </p>
    </div>
  </section>
</template>