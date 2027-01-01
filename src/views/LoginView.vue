<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api/axios'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'
import { requestFirebaseToken } from '../firebase'
import Swal from 'sweetalert2'

const telepon = ref("")
const password = ref("")
const showPassword = ref(false)
const loading = ref(false)
const error = ref("")
const remember = ref(true)

const forgotPassword = () => {
  Swal.fire({
    title: 'Lupa Kata Sandi?',
    text: 'Silakan hubungi Admin Unit sekolah Anda.',
    icon: 'info',
    confirmButtonText: 'Tutup',
    confirmButtonColor: '#0f172a',
  })
}

const router = useRouter()
const auth = useAuthStore()

const units = ref([])
const selectedUnit = ref("")
const selectedDatabase = ref("")

const appLogo = computed(() => '/images/qs-yaumi-iconapp.webp');

const submit = async () => {
  error.value = ""

  if (!telepon.value) {
    error.value = "Nomor Telepon wajib diisi"
    return
  }

  if (!password.value) {
    error.value = "Kata sandi wajib diisi"
    return
  }

  if (password.value.length < 6) {
    error.value = "Kata sandi minimal 6 karakter"
    return
  }

  if (!selectedUnit.value) {
    error.value = "Unit sekolah wajib dipilih"
    return
  }

  try {
    loading.value = true

    const form = new FormData()
    form.append("unit", selectedUnit.value)
    form.append("connection", selectedDatabase.value)
    form.append("telepon", telepon.value)
    form.append("password", password.value)
    form.append("remember", "true")

    const res = await api.post('/login', form)

    auth.setToken(res.data.token, true)
    auth.setStudent(res.data.student, true)
    auth.setRole(res.data.role, true)

    // Login selalu "Tetap masuk", sehingga FCM token selalu didaftarkan
    requestFirebaseToken().then((fcm_token) => {
      if (fcm_token) {
        api.post('/fcm-token', { fcm_token })
          .then((fcmRes) => {
            sessionStorage.setItem('fcm_token_synced', fcm_token);
          })
          .catch(e => console.error("Error kirim FCM:", e));
      }
    }).catch(e => console.error("Error Firebase Token:", e));

    if (res.data.role === 'guru') {
      router.replace('/home/civitas')
    } else {
      router.replace('/home')
    }

  } catch (err) {
    error.value = err.response?.data?.message || "Nomor telepon, kata sandi, atau unit salah."
  } finally {
    loading.value = false
  }
}

const fetchUnits = async () => {
  try {
    const hostname = window.location.hostname;
    const domainPayload = (hostname === 'localhost' || hostname === '127.0.0.1')
      ? 'http://localhost'
      : hostname;

    const response = await api.post('/unit', { domain: domainPayload });
    const rawUnits = Array.isArray(response.data) ? response.data : (Array.isArray(response.data?.data) ? response.data.data : []);
    let allUnits = rawUnits;

    // Multi-Domain Logic: Filter unit berdasarkan domain yang dikirim backend
    const filtered = allUnits.filter(u => u.domain === domainPayload || u.domain === hostname);

    if (filtered.length > 0) {
      units.value = filtered;
    } else {
      units.value = allUnits;
    }

    const host = window.location.hostname;
    let defaultUnit = null;

    if (host.includes('student') || host === 'localhost' || host === '127.0.0.1') {
      defaultUnit = units.value.find(u => u.nama.toLowerCase().includes('min 2 jetis') || u.database === 'minjetis');
    } else if (host.includes('arrisalahku')) {
      defaultUnit = units.value.find(u => u.nama.toLowerCase().includes('risalah'));
    } else if (host.includes('imamsyuhodoku')) {
      defaultUnit = units.value.find(u => u.nama.toLowerCase().includes('syuhodo'));
    } else if (host.includes('daareldzikir')) {
      defaultUnit = units.value.find(u => u.nama.toLowerCase().includes('dzikir'));
    } else if (host.includes('sttdalbusyro')) {
      defaultUnit = units.value.find(u => u.nama.toLowerCase().includes('busyro'));
    } else if (host.includes('miftahulhuda')) {
      defaultUnit = units.value.find(u => u.nama.toLowerCase().includes('miftahul huda'));
    } else if (host.includes('mittqum')) {
      defaultUnit = units.value.find(u => u.nama.toLowerCase().includes('mittqum'));
    } else if (host.includes('kuttabamalmulia')) {
      defaultUnit = units.value.find(u => u.nama.toLowerCase().includes('amal'));
    } else if (host.includes('dharmalestari')) {
      defaultUnit = units.value.find(u => u.nama.toLowerCase().includes('dharma'));
    } else if (host.includes('mutinmart')) {
      defaultUnit = units.value.find(u => u.nama.toLowerCase().includes('mutin'));
    } else if (host.includes('ululalbab')) {
      defaultUnit = units.value.find(u => u.nama.toLowerCase().includes('ulul'));
    } else if (host.includes('darulhikmah')) {
      defaultUnit = units.value.find(u => u.nama.toLowerCase().includes('hikmah'));
    } else if (host.includes('almukminpay')) {
      defaultUnit = units.value.find(u => u.nama.toLowerCase().includes('mukmin'));
    }

    if (defaultUnit) {
      selectedUnit.value = defaultUnit.kode;
      selectedDatabase.value = defaultUnit.database || 'mysql';
    } else if (units.value.length > 0) {
      selectedUnit.value = units.value[0].kode;
      selectedDatabase.value = units.value[0].database || 'mysql';
    }
  } catch (err) {
    console.error("Gagal load units:", err);
    units.value = [];
  }
}

const handleUnitChange = (event) => {
  const selectedOption = event.target.selectedOptions[0]
  if (selectedOption) {
    selectedDatabase.value = selectedOption.getAttribute('data-db')
  }
}

onMounted(() => {
  fetchUnits()
})
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-50/60 px-5 py-8">
    <!-- SHADCN AUTH CARD -->
    <div class="w-full max-w-sm bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-8">
      
      <!-- Card Header -->
      <div class="flex flex-col items-center text-center mb-6">
        <div class="mb-3 flex items-center justify-center">
          <img 
            :src="appLogo"
            class="h-24 w-24 sm:h-28 sm:w-28 object-contain"
            alt="Logo QS Yaumi"
          />
        </div>
        <h2 class="text-xl font-bold tracking-tight text-slate-900">
          Selamat Datang
        </h2>
        <p class="text-xs text-slate-500 mt-1">
          Masuk ke akun wali murid atau civitas
        </p>
      </div>

      <!-- Error Alert (Shadcn Alert Style) -->
      <div 
        v-if="error" 
        class="mb-4 p-3 bg-rose-50 border border-rose-200/80 text-rose-700 rounded-xl text-xs flex items-start gap-2.5 animate-fade-in"
      >
        <i class="bx bx-error-circle text-base text-rose-600 shrink-0 mt-0.5"></i>
        <div class="flex-1">{{ error }}</div>
      </div>

      <!-- Form Inputs -->
      <form @submit.prevent="submit" class="space-y-4">
        
        <!-- Input Telepon -->
        <div class="space-y-1.5">
          <label class="text-xs font-semibold text-slate-700 tracking-tight">Nomor Telepon / WhatsApp</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <i class="bx bx-phone text-lg"></i>
            </div>
            <input
              v-model="telepon"
              type="tel"
              placeholder="08xxxxxxxxxx"
              class="h-11 w-full pl-9 pr-3 rounded-xl border border-slate-200/80 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white focus:border-transparent transition-all"
            />
          </div>
        </div>

        <!-- Input Password -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label class="text-xs font-semibold text-slate-700 tracking-tight">Kata Sandi / PIN</label>
            <button 
              type="button" 
              @click="forgotPassword" 
              class="text-[11px] font-medium text-slate-500 hover:text-slate-900 transition-colors"
            >
              Lupa sandi?
            </button>
          </div>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <i class="bx bx-lock-alt text-lg"></i>
            </div>
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Masukkan PIN atau password"
              class="h-11 w-full pl-9 pr-10 rounded-xl border border-slate-200/80 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white focus:border-transparent transition-all"
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
            >
              <i :class="showPassword ? 'bx bx-hide' : 'bx bx-show'" class="text-lg"></i>
            </button>
          </div>
        </div>

        <!-- Select Unit Sekolah -->
        <div class="space-y-1.5">
          <label class="text-xs font-semibold text-slate-700 tracking-tight">Unit Sekolah</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <i class="bx bx-buildings text-lg"></i>
            </div>
            <select
              v-model="selectedUnit"
              @change="handleUnitChange"
              class="h-11 w-full pl-9 pr-8 rounded-xl border border-slate-200/80 bg-slate-50/50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white focus:border-transparent transition-all appearance-none cursor-pointer"
            >
              <option disabled value="">Pilih Unit Sekolah</option>
              <option
                v-for="unit in units"
                :key="unit.kode"
                :value="unit.kode"
                :data-db="unit.database"
              >
                {{ unit.nama }}
              </option>
            </select>
            <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
              <i class="bx bx-chevron-down text-lg"></i>
            </div>
          </div>
        </div>

        <!-- Submit Button (Shadcn Button Default Variant) -->
        <button
          type="submit"
          :disabled="loading"
          class="h-11 w-full mt-2 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 transition-all active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 shadow-xs cursor-pointer"
        >
          <span v-if="loading" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
          <span>{{ loading ? 'Memproses...' : 'Masuk' }}</span>
        </button>

      </form>

      <!-- Footer Info -->
      <div class="mt-6 pt-4 border-t border-slate-100 text-center">
        <p class="text-[11px] text-slate-400">
          Sistem Informasi Sekolah & Akademik Gelis
        </p>
      </div>

    </div>
  </div>
</template>