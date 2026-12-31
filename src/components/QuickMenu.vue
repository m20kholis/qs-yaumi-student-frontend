<template>
  <section class="mt-4 px-1">
    <div class="flex items-center justify-between mb-3">
      <div>
        <h2 class="text-sm font-semibold text-slate-900 tracking-tight">
          Layanan & Menu
        </h2>
        <p class="text-[11px] text-slate-500">Akses cepat transaksi & akademik</p>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-2.5">
      <button
        v-for="item in filteredMenus"
        :key="item.label"
        @click="goTo(item.route)"
        class="group flex flex-col items-center justify-center p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-sm active:scale-95 transition-all duration-150 text-center relative overflow-hidden"
      >
        <!-- Icon badge box -->
        <div
          class="w-12 h-12 rounded-xl flex items-center justify-center border transition-transform duration-200 group-hover:scale-105"
          :class="item.boxClass"
        >
          <i :class="[item.icon, 'text-xl leading-none', item.iconClass]"></i>
        </div>

        <!-- Label -->
        <span class="text-xs font-semibold text-slate-800 tracking-tight mt-2 transition-colors group-hover:text-slate-950">
          {{ item.label }}
        </span>
      </button>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

const goTo = (route) => {
  router.push(route)
}

const menus = [
  {
    label: 'Akademik',
    route: '/akademik',
    icon: 'bx bx-book-open',
    boxClass: 'bg-emerald-50 border-emerald-100',
    iconClass: 'text-emerald-600'
  },
  {
    label: 'Tagihan',
    route: '/tagihan',
    icon: 'bx bx-receipt',
    boxClass: 'bg-amber-50 border-amber-100',
    iconClass: 'text-amber-600'
  },
  {
    label: 'Riwayat',
    route: '/riwayat',
    icon: 'bx bx-history',
    boxClass: 'bg-sky-50 border-sky-100',
    iconClass: 'text-sky-600'
  },
  {
    label: 'Tabungan',
    route: '/tabungan',
    icon: 'bx bx-wallet',
    boxClass: 'bg-teal-50 border-teal-100',
    iconClass: 'text-teal-600'
  },
  {
    label: 'E-Money',
    route: '/emoney',
    icon: 'bx bx-credit-card',
    boxClass: 'bg-indigo-50 border-indigo-100',
    iconClass: 'text-indigo-600'
  },
  {
    label: 'Transaksi',
    route: '/transaksi',
    icon: 'bx bx-shopping-bag',
    boxClass: 'bg-rose-50 border-rose-100',
    iconClass: 'text-rose-600'
  }
]

const isDharmalestari = computed(() => {
  return window.location.hostname.includes('dharmalestari')
})

const filteredMenus = computed(() => {
  let list = menus
  if (isDharmalestari.value) {
    list = list.filter(m => m.label !== 'Tabungan')
  }
  if (auth.role === 'guru') {
    return list
      .filter(menu => ['Akademik', 'Tabungan', 'E-Money', 'Transaksi'].includes(menu.label))
      .map(menu => {
        if (menu.label === 'E-Money') {
          return { ...menu, route: '/emoney/civitas' }
        }
        if (menu.label === 'Transaksi') {
          return { ...menu, route: '/transaksi' }
        }
        return menu
      })
  }
  return list
})
</script>