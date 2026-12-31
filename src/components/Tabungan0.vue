<script setup>
const props = defineProps({
  tabungan: {
    type: Object,
    default: () => ({ balance: 0, list: [] })
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const formatNumber = (value) => {
  return new Intl.NumberFormat('id-ID').format(Number(value) || 0)
}
</script>

<template>
  <section class="space-y-3">
    <!-- Header Title -->
    <div class="flex items-center justify-between px-1">
      <h3 class="text-sm font-bold text-slate-900">Rincian Mutasi Saldo</h3>
      <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 uppercase tracking-wide">
        Tabungan
      </span>
    </div>

    <!-- ================= LOADING ================= -->
    <template v-if="loading">
      <div class="space-y-3">
        <div v-for="i in 2" :key="i" class="p-4 bg-white border border-slate-200/80 rounded-2xl animate-pulse space-y-3">
          <div class="h-3.5 w-32 bg-slate-200 rounded"></div>
          <div class="h-8 bg-slate-100 rounded-xl"></div>
        </div>
      </div>
    </template>

    <!-- ================= EMPTY ================= -->
    <template v-else-if="!tabungan.list || !tabungan.list.length">
      <div class="bg-white border border-slate-200/80 rounded-2xl p-8 text-center shadow-xs">
        <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-slate-400">
          <i class="bx bx-wallet text-2xl"></i>
        </div>
        <p class="text-xs font-bold text-slate-700">Tidak Ada Mutasi Tabungan</p>
        <p class="text-[11px] text-slate-400 mt-0.5">Belum ada transaksi debit atau kredit pada rentang tanggal ini.</p>
      </div>
    </template>

    <!-- ================= DATA TABLE ================= -->
    <template v-else>
      <div class="overflow-hidden bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-xs">
            <!-- Header -->
            <thead>
              <tr class="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th class="px-3.5 py-3 text-left">Tanggal</th>
                <th class="px-2 py-3 text-right">Debit</th>
                <th class="px-2 py-3 text-right">Kredit</th>
                <th class="px-3 py-3 text-right">Saldo</th>
                <th class="px-2 py-3 text-center">Ket</th>
              </tr>
            </thead>

            <!-- Body -->
            <tbody class="divide-y divide-slate-100">
              <tr 
                v-for="item in tabungan.list || []" 
                :key="item.tanggal + item.saldo"
                class="hover:bg-slate-50/60 transition-colors"
              >
                <td class="px-3.5 py-3 text-slate-600 font-medium whitespace-nowrap">
                  {{ item.tanggal }}
                </td>
                <td class="px-2 py-3 text-right text-emerald-600 font-semibold whitespace-nowrap">
                  {{ item.debit ? '+' + formatNumber(item.debit) : '-' }}
                </td>
                <td class="px-2 py-3 text-right text-rose-500 font-semibold whitespace-nowrap">
                  {{ item.kredit ? '-' + formatNumber(item.kredit) : '-' }}
                </td>
                <td class="px-3 py-3 text-right font-bold text-slate-900 whitespace-nowrap">
                  Rp {{ formatNumber(item.saldo) }}
                </td>
                <td class="px-2 py-3 text-center text-slate-400">
                  <i class="bx bx-check-shield text-base text-slate-400"></i>
                </td>
              </tr>
            </tbody>

            <!-- Footer Total Saldo -->
            <tfoot>
              <tr class="bg-slate-50/90 border-t border-slate-200/90 font-bold text-slate-900">
                <td colspan="3" class="px-3.5 py-3.5 text-xs uppercase tracking-tight text-slate-700">
                  Total Saldo Tabungan
                </td>
                <td colspan="2" class="px-3.5 py-3.5 text-right text-sm font-extrabold text-emerald-600 whitespace-nowrap">
                  Rp {{ formatNumber(tabungan.balance) }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <!-- Info Box -->
      <div class="p-3.5 bg-sky-50/60 border border-sky-200/60 rounded-xl flex gap-2.5 text-sky-900">
        <i class="bx bx-info-circle text-sky-600 text-lg shrink-0 mt-0.5"></i>
        <p class="text-[11px] leading-relaxed text-sky-800">
          Laporan ini menampilkan riwayat mutasi tabungan siswa. Jika ada perbedaan saldo, silakan hubungi bagian administrasi madrasah.
        </p>
      </div>
    </template>
  </section>
</template>