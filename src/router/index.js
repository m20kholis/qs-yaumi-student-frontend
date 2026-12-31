import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import HomeView from '../views/HomeView.vue'
import HomeCivitasView from '../views/HomeCivitasView.vue'
import TagihanView from '../views/TagihanView.vue'
import RiwayatView from '../views/RiwayatView.vue'
import TabunganView from '../views/TabunganView.vue'
import EmoneyView from '../views/EmoneyView.vue'
import EmoneyCivitasView from '../views/EmoneyCivitasView.vue'
import TransaksiView from '../views/TransaksiView.vue'
import ProfileView from '../views/ProfileView.vue'
import NotificationView from '../views/NotificationView.vue'
import AkademikView from '../views/AkademikView.vue'
import TahfidzView from '../views/TahfidzView.vue'
import DailyView from '../views/DailyView.vue'
import FeedView from '../views/FeedView.vue'
import RiwayatAkademikView from '../views/RiwayatAkademikView.vue'
import ChatAiView from '../views/ChatAiView.vue'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: () => {
        const auth = useAuthStore()
        return auth.role === 'guru' ? '/home/civitas' : '/home'
    } },
    { path: '/login', component: LoginView },
    { path: '/home', component: HomeView },
    { path: '/home/civitas', component: HomeCivitasView },
    { path: '/notification', component: NotificationView },
    { path: '/tahfidz', component: TahfidzView },
    { path: '/daily', component: DailyView },
    { path: '/daily/riwayat', component: RiwayatAkademikView },
    { path: '/riwayat-akademik', component: RiwayatAkademikView },
    { path: '/feed', component: FeedView },
    { path: '/chat-ai', component: ChatAiView },
    { path: '/akademik', redirect: '/tahfidz' },
    { path: '/tagihan', component: TagihanView },
    { path: '/riwayat', component: RiwayatView },
    { path: '/tabungan', component: TabunganView },
    { path: '/emoney', component: EmoneyView },
    { path: '/emoney/civitas', component: EmoneyCivitasView },
    { path: '/transaksi', component: TransaksiView },
    { path: '/profile', component: ProfileView },
  ]
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.path !== '/login' && !auth.token) {
    return '/login'
  }

  if (to.matched.some(record => record.path === '/home') && auth.role === 'guru') {
    return '/home/civitas'
  }

  if (to.matched.some(record => record.path === '/home/civitas') && auth.role !== 'guru') {
    return '/home'
  }

  if (to.matched.some(record => record.path === '/emoney') && auth.role === 'guru') {
    return '/emoney/civitas'
  }

  if (to.matched.some(record => record.path === '/emoney/civitas') && auth.role !== 'guru') {
    return '/emoney'
  }

})

export default router