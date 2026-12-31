<script setup>
const props = defineProps({
  transaksi: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['show-jajane'])

const formatNumber = (value) => {
  return new Intl.NumberFormat('id-ID').format(Number(value) || 0)
}

const formatKode = (value) => {
  if (!value) return '-'
  return value.split('-')[0].toUpperCase()
}
</script>

<template>
  <section class="space-y-3">
    <!-- Header Title -->
    <div class="flex items-center justify-between px-1">
      <h3 class="text-sm font-bold text-slate-900">Rincian Belanja Kantin</h3>
      <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 uppercase tracking-wide">
        Transaksi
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
    <template v-else-if="!transaksi || !transaksi.length">
      <div class="bg-white border border-slate-200/80 rounded-2xl p-8 text-center shadow-xs">
        <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-slate-400">
          <i class="bx bx-shopping-bag text-2xl"></i>
        </div>
        <p class="text-xs font-bold text-slate-700">Tidak Ada Transaksi</p>
        <p class="text-[11px] text-slate-400 mt-0.5">Belum ada riwayat pembelian barang untuk periode ini.</p>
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
                <th class="px-3.5 py-3 text-left">Nama Barang</th>
                <th class="px-2 py-3 text-right">Harga</th>
                <th class="px-2 py-3 text-center">Item</th>
                <th class="px-3.5 py-3 text-right">Total</th>
              </tr>
            </thead>

            <!-- Body -->
            <tbody class="divide-y divide-slate-100">
              <template v-for="item in transaksi" :key="item.kode">
                <!-- Rows per selling item -->
                <tr 
                  v-for="s in item.sellings" 
                  :key="s.id"
                  class="hover:bg-slate-50/60 transition-colors"
                >
                  <td class="px-3.5 py-2.5 font-medium text-slate-800">
                    {{ s.barang?.nama || '-' }}
                  </td>
                  <td class="px-2 py-2.5 text-right text-slate-600 whitespace-nowrap">
                    Rp {{ formatNumber(s.harga) }}
                  </td>
                  <td class="px-2 py-2.5 text-center text-slate-500 whitespace-nowrap font-semibold">
                    {{ s.item }}
                  </td>
                  <td class="px-3.5 py-2.5 text-right font-semibold text-slate-900 whitespace-nowrap">
                    Rp {{ formatNumber(s.total) }}
                  </td>
                </tr>

                <!-- Transaction Subtotal Bar -->
                <tr class="bg-slate-50/90 border-b border-slate-200/80 font-bold">
                  <td colspan="2" class="px-3.5 py-2.5 text-[11px] text-slate-700">
                    <span class="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-800 text-[10px] font-bold mr-1.5">
                      {{ formatKode(item.kode) }}
                    </span>
                    Subtotal Belanja
                  </td>
                  <td colspan="2" class="px-3.5 py-2.5 text-right text-xs font-extrabold text-emerald-600 whitespace-nowrap">
                    Rp {{ formatNumber(item.total) }}
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Info Box -->
      <div class="p-3.5 bg-sky-50/60 border border-sky-200/60 rounded-xl flex gap-2.5 text-sky-900">
        <i class="bx bx-info-circle text-sky-600 text-lg shrink-0 mt-0.5"></i>
        <p class="text-[11px] leading-relaxed text-sky-800">
          Laporan ini menampilkan seluruh rincian barang yang dibeli oleh siswa di toko/kantin madrasah.
        </p>
      </div>
    </template>
  </section>
</template>