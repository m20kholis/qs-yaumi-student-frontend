<template>
  <transition name="fade">
    <div v-if="show" class="fixed inset-0 z-[60] flex items-end justify-center">
      <!-- BACKDROP -->
      <div
        class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        @click="$emit('close')"
      ></div>

      <!-- BOTTOM SHEET DRAWER -->
      <transition name="slide-up">
        <div
          v-if="show"
          class="relative z-10 w-full max-w-[430px] bg-white rounded-t-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in"
        >
          <!-- Drawer Drag Handle -->
          <div class="flex justify-center pt-2.5 pb-1">
            <div class="w-12 h-1.5 bg-slate-200 rounded-full"></div>
          </div>

          <!-- Header -->
          <div class="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <div class="flex items-center gap-1.5">
                <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Nota Belanja Kantin
                </span>
                <span v-if="jajane?.kode" class="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-sky-50 text-sky-700 border border-sky-200/60">
                  {{ jajane.kode }}
                </span>
              </div>
              <p class="flex items-center gap-1.5 text-xs text-slate-500 font-medium mt-0.5">
                <i class="bx bx-calendar text-slate-400"></i>
                <template v-if="loading">
                  <span class="inline-block h-3 w-24 bg-slate-200 rounded animate-pulse"></span>
                </template>
                <template v-else>
                  <span>{{ jajane?.created || '-' }}</span>
                </template>
              </p>
            </div>

            <button 
              @click="$emit('close')"
              class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition cursor-pointer"
            >
              <i class="bx bx-x text-xl"></i>
            </button>
          </div>

          <!-- Body -->
          <div class="p-5 overflow-y-auto space-y-4">
            <!-- Table Card -->
            <div class="overflow-hidden border border-slate-200/80 rounded-xl bg-white">
              <table class="w-full text-xs">
                <!-- Head -->
                <thead>
                  <tr class="bg-slate-50/80 text-slate-500 uppercase text-[10px] font-semibold tracking-wider border-b border-slate-200/80">
                    <th class="px-3.5 py-2.5 text-left">Nama Barang</th>
                    <th class="px-2 py-2.5 text-center">Item</th>
                    <th class="px-2 py-2.5 text-right">Harga</th>
                    <th class="px-3.5 py-2.5 text-right">Total</th>
                  </tr>
                </thead>

                <!-- Body -->
                <tbody class="divide-y divide-slate-100">
                  <template v-if="loading">
                    <tr>
                      <td colspan="4" class="px-4 py-6 text-center">
                        <div class="h-3 w-3/4 bg-slate-200 rounded animate-pulse mx-auto mb-2"></div>
                        <div class="h-3 w-1/2 bg-slate-200 rounded animate-pulse mx-auto"></div>
                      </td>
                    </tr>
                  </template>
                  <template v-else-if="jajane?.list?.length">
                    <tr
                      v-for="item in jajane.list"
                      :key="item.id + item.harga"
                      class="hover:bg-slate-50/50"
                    >
                      <td class="px-3.5 py-3 font-semibold text-slate-800">
                        {{ item.barang?.nama || '-' }}
                      </td>
                      <td class="px-2 py-3 text-center text-slate-500 whitespace-nowrap">
                        {{ item.item }}
                      </td>
                      <td class="px-2 py-3 text-right text-slate-600 whitespace-nowrap">
                        Rp {{ formatNumber(item.harga) }}
                      </td>
                      <td class="px-3.5 py-3 text-right font-bold text-slate-900 whitespace-nowrap">
                        Rp {{ formatNumber(item.total) }}
                      </td>
                    </tr>
                  </template>
                  <template v-else>
                    <tr>
                      <td colspan="4" class="px-4 py-6 text-center text-slate-400">
                        Tidak ada detail belanja ditemukan
                      </td>
                    </tr>
                  </template>
                </tbody>

                <!-- Footer Grand Total -->
                <tfoot v-if="jajane">
                  <tr class="bg-slate-50/90 border-t border-slate-200/90 font-bold">
                    <td colspan="2" class="px-3.5 py-3 text-xs uppercase tracking-tight text-slate-700">
                      Total Belanja
                    </td>
                    <td colspan="2" class="px-3.5 py-3 text-right text-sm font-extrabold text-emerald-600">
                      <template v-if="loading">
                        <span class="inline-block h-4 w-20 bg-slate-200 rounded animate-pulse"></span>
                      </template>
                      <template v-else>
                        Rp {{ formatNumber(jajane?.total || 0) }}
                      </template>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <!-- Info Box -->
            <div class="p-3 bg-sky-50/60 border border-sky-200/60 rounded-xl flex gap-2.5 text-sky-900">
              <i class="bx bx-info-circle text-sky-600 text-lg shrink-0 mt-0.5"></i>
              <p class="text-[11px] leading-relaxed text-sky-800">
                Pembayaran dilakukan menggunakan saldo eMoney santri/siswa di kasir maqsaf kantin.
              </p>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </transition>
</template>

<script setup>
import { ref, watch } from 'vue'
import api from '../api/axios'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()

const props = defineProps({
  show: Boolean,
  transaksi: {
    type: [String, Object], 
    default: ''
  },
  studentKode: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['close'])

const loading = ref(false)
const jajane = ref(null)

const getTransaksi = async () => {
  jajane.value = null
  loading.value = true

  try {
    const form = new FormData()
    
    let kodeTransaksi = ''
    if (typeof props.transaksi === 'object' && props.transaksi !== null) {
      kodeTransaksi = props.transaksi.keterangan || props.transaksi.kode || props.transaksi.id || ''
    } else {
      kodeTransaksi = props.transaksi
    }

    form.append("kode", kodeTransaksi)
    form.append("student", props.studentKode)

    const response = await api.post('eMaqsaf/jajane', form, {
      headers: {
        Authorization: auth.token
      }
    })

    const raw = response.data

    if (!raw || raw.length === 0) {
      jajane.value = null
      return
    }

    jajane.value = {
      kode: raw[0].kode,
      total: raw[0].total,
      created: raw[0].created,
      list: raw[0].sellings
    }
  } catch (err) {
    console.error("Gagal ambil detail:", err)
  } finally {
    loading.value = false
  }
}

const formatNumber = (value) => {
  return new Intl.NumberFormat('id-ID').format(Number(value) || 0)
}

watch(
  () => props.show,
  async (val) => {
    if (val && props.transaksi && props.studentKode) {
      await getTransaksi()
    }
  }
)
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
  transition: transform 0.25s ease-out;
}
.slide-up-leave-active {
  transition: transform 0.2s ease-in;
}
.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
}
</style>