<template>
  <div class="relative flex min-h-screen w-full max-w-[430px] mx-auto flex-col bg-[#f8f9fc] overflow-x-hidden pb-32 text-slate-800">
    
    <!-- HEADER PORTAL SISWA (KONSISTEN DENGAN /home DAN /daily) -->
    <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-[0_1px_8px_rgba(0,0,0,0.03)]">
      <div class="h-16 px-4 flex items-center justify-between gap-2 max-w-[430px] mx-auto">
        <!-- Student Info & Selector -->
        <div class="flex items-center gap-2.5 min-w-0 flex-1">
          <div class="relative flex-shrink-0 cursor-pointer" @click="showChildModal = true">
            <template v-if="loadingStudent">
              <div class="w-10 h-10 rounded-full bg-slate-200 animate-pulse"></div>
            </template>
            <template v-else>
              <div class="w-10 h-10 rounded-full bg-emerald-800 text-emerald-100 flex items-center justify-center font-bold text-sm shadow-xs ring-2 ring-emerald-50">
                {{ currentStudent?.nama ? getInitials(currentStudent.nama) : 'ST' }}
              </div>
            </template>
            <span class="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white"></span>
          </div>

          <button 
            @click="showChildModal = true"
            class="flex flex-col items-start min-w-0 text-left cursor-pointer group"
          >
            <div class="flex items-center gap-1 w-full">
              <span class="font-bold text-sm text-slate-900 truncate group-hover:text-emerald-700 transition-colors">
                {{ currentStudent?.nama || 'Pilih Siswa' }}
              </span>
              <i class="bx bx-chevron-down text-slate-400 text-base flex-shrink-0 group-hover:text-emerald-700 transition-colors"></i>
            </div>
            <span class="text-[11px] text-slate-500 font-medium truncate">
              Kelas {{ currentStudent?.grade?.level || '' }} {{ currentStudent?.grade?.label || '' }} • Siswa Aktif
            </span>
          </button>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center gap-1 flex-shrink-0">
          <!-- Megaphone Button (Pengumuman / Pemanggilan) -->
          <button
            @click="showPanggilanModal = true"
            aria-label="Pengumuman / Pemanggilan"
            class="w-10 h-10 rounded-full flex items-center justify-center text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/70 transition-colors relative"
            title="Pengumuman / Pemanggilan Siswa"
          >
            <i class="bx bx-megaphone text-[21px]"></i>
            <span class="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-white"></span>
          </button>

          <!-- Notification Bell Button -->
          <button
            @click="router.push('/notification')"
            aria-label="Notifikasi"
            class="w-10 h-10 rounded-full flex items-center justify-center text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/70 transition-colors relative"
            title="Notifikasi"
          >
            <i class="bx bx-bell text-[21px]"></i>
            <span
              v-if="unreadCount > 0"
              class="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white animate-pulse"
            ></span>
          </button>

          <!-- Mini Profile Button -->
          <button
            @click="router.push('/profile')"
            class="w-8 h-8 rounded-full bg-emerald-800 text-white flex items-center justify-center hover:opacity-90 transition-opacity ml-1 shadow-xs"
            title="Profil Siswa"
          >
            <i class="bx bx-user text-sm"></i>
          </button>
        </div>
      </div>
    </header>

    <!-- BANNER ASISTEN AI PARENTING & PROFILING -->
    <div class="px-4 pt-3 pb-2">
      <div class="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-900 text-white shadow-sm relative overflow-hidden">
        <!-- Background accents -->
        <div class="absolute -right-6 -bottom-6 w-28 h-28 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none"></div>
        <div class="absolute right-4 top-3 text-emerald-300/10 text-6xl pointer-events-none">
          <i class="bx bx-bot"></i>
        </div>

        <div class="relative z-10 flex items-start gap-3">
          <div class="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-400 to-teal-300 text-emerald-950 flex items-center justify-center text-2xl shadow-sm flex-shrink-0">
            <i class="bx bx-bot"></i>
          </div>

          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <h2 class="text-xs font-bold text-white uppercase tracking-wider">
                AI Assistant
              </h2>
            </div>

            <p class="text-[11px] text-emerald-100/90 leading-snug mt-1">
              Asisten perkembangan karakter & kebiasaan harian ananda.
            </p>

            <!-- Toggle Profiling Ringkasan -->
            <button
              type="button"
              @click="showProfilingPilar = !showProfilingPilar"
              class="mt-2 text-[10px] font-bold text-teal-200 hover:text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>{{ showProfilingPilar ? 'Sembunyikan Pilar Karakter' : 'Lihat Ringkasan 4 Pilar Karakter Ananda' }}</span>
              <i :class="showProfilingPilar ? 'bx bx-chevron-up' : 'bx bx-chevron-down'"></i>
            </button>
          </div>
        </div>

        <!-- EXPANDABLE PILAR KARAKTER (4 PILAR DATA AKTIVITAS HARIAN) -->
        <transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 -translate-y-2"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-2"
        >
          <div v-if="showProfilingPilar" class="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-left">
            <div class="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
              <span class="text-base text-emerald-400"><i class="bx bx-check-double"></i></span>
              <div class="min-w-0">
                <span class="text-[9px] text-slate-300 block uppercase font-bold">Sholat 5 Waktu</span>
                <span class="text-xs font-bold text-white">{{ profilingData?.skor_pilar?.sholat || 0 }}% Tertib</span>
              </div>
            </div>

            <div class="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
              <span class="text-base text-blue-400"><i class="bx bx-book-open"></i></span>
              <div class="min-w-0">
                <span class="text-[9px] text-slate-300 block uppercase font-bold">Literasi & Belajar</span>
                <span class="text-xs font-bold text-white">{{ profilingData?.skor_pilar?.belajar_dan_literasi || 0 }} Pts</span>
              </div>
            </div>

            <div class="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
              <span class="text-base text-pink-400"><i class="bx bx-home-heart"></i></span>
              <div class="min-w-0">
                <span class="text-[9px] text-slate-300 block uppercase font-bold">Kemandirian Rumah</span>
                <span class="text-xs font-bold text-white">{{ profilingData?.skor_pilar?.kemandirian_rumah || 0 }} Pts</span>
              </div>
            </div>

            <div class="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
              <span class="text-base text-purple-400"><i class="bx bx-mobile-alt"></i></span>
              <div class="min-w-0">
                <span class="text-[9px] text-slate-300 block uppercase font-bold">Kedisiplinan Gadget</span>
                <span class="text-xs font-bold text-white">{{ profilingData?.skor_pilar?.kedisiplinan_gadget || 0 }}% Bebas</span>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- CHAT MESSAGES CONTAINER -->
    <div class="flex-1 px-4 py-2 space-y-3.5">
      <!-- Welcome Message & Quick Suggestions jika baru mulai -->
      <div v-if="messages.length === 0" class="space-y-3">
        <div class="p-4 rounded-2xl bg-white border border-slate-100 shadow-xs space-y-2.5">
          <div class="flex items-center gap-2 text-emerald-800">
            <i class="bx bx-sparkles text-xl"></i>
            <h3 class="text-xs font-bold uppercase tracking-wider">
              Halo, Ayah dan Bunda!
            </h3>
          </div>
          <p class="text-xs text-slate-600 leading-relaxed">
            Saya siap membantu Ayah dan Bunda menganalisis profil perkembangan <strong class="text-slate-900">{{ currentStudent?.nama || 'Ananda' }}</strong> berdasarkan rekap sholat, tugas belajar, kemandirian di rumah, hingga pola pemakaian gadget.
          </p>
          <p class="text-[11px] text-slate-500 italic">
            Silakan pilih topik cepat di bawah ini atau ketikkan pertanyaan Anda:
          </p>
        </div>

        <!-- Quick Suggestion Chips -->
        <div class="space-y-1.5">
          <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-1">
            Topik Diskusi Cepat:
          </span>
          <div class="flex flex-col gap-1.5">
            <button
              v-for="(chip, cIdx) in suggestionChips"
              :key="cIdx"
              type="button"
              @click="sendQuickPrompt(chip.text)"
              :disabled="isSending"
              class="p-2.5 text-left rounded-xl bg-white hover:bg-emerald-50/70 border border-slate-200/80 hover:border-emerald-300 text-xs font-medium text-slate-700 hover:text-emerald-900 transition-all shadow-2xs active:scale-[0.99] flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50"
            >
              <div class="flex items-center gap-2">
                <span class="text-emerald-700 text-sm"><i :class="chip.icon"></i></span>
                <span>{{ chip.label }}</span>
              </div>
              <i class="bx bx-chevron-right text-slate-400 text-sm"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Messages Loop -->
      <div 
        v-for="(msg, mIdx) in messages" 
        :key="mIdx"
        class="flex flex-col"
        :class="msg.role === 'user' ? 'items-end' : 'items-start'"
      >
        <!-- Role Label & Timestamp -->
        <span class="text-[10px] font-semibold text-slate-400 mb-1 px-1 flex items-center gap-1">
          <template v-if="msg.role === 'user'">
            <span>Anda</span>
            <i class="bx bx-user text-xs"></i>
          </template>
          <template v-else>
            <i class="bx bx-bot text-xs text-emerald-700"></i>
            <span>Gelis AI Assistant</span>
          </template>
        </span>

        <!-- Bubble Container -->
        <div 
          class="max-w-[90%] sm:max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-2xs"
          :class="msg.role === 'user' 
            ? 'bg-emerald-800 text-white rounded-tr-xs' 
            : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs'"
        >
          <!-- User message -->
          <div v-if="msg.role === 'user'" class="whitespace-pre-wrap font-medium">
            {{ msg.text }}
          </div>

          <!-- AI message dengan format markdown sederhana & bersih -->
          <div v-else class="space-y-2 ai-reply-content">
            <div v-html="renderMarkdown(msg.text)"></div>

            <!-- Footer AI Message: Tombol Copy -->
            <div class="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
              <span class="italic">Parenting & Character Insight</span>
              <button 
                type="button" 
                @click="copyMessage(msg.text)"
                class="hover:text-emerald-700 flex items-center gap-0.5 font-semibold cursor-pointer"
              >
                <i class="bx bx-copy"></i>
                <span>Salin Teks</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Typing Indicator -->
      <div v-if="isSending" class="flex items-start gap-2 pt-1">
        <div class="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-sm font-bold flex-shrink-0">
          <i class="bx bx-bot"></i>
        </div>
        <div class="bg-white border border-slate-200/80 rounded-2xl rounded-tl-xs p-3.5 text-xs text-slate-600 shadow-2xs flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-emerald-600 animate-bounce"></span>
          <span class="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.2s]"></span>
          <span class="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.4s]"></span>
          <span class="text-[11px] text-slate-500 font-medium ml-1">AI sedang memproses jawaban...</span>
        </div>
      </div>

      <div ref="chatBottomRef" class="h-2"></div>
    </div>

    <!-- STICKY INPUT BAR AREA (DI ATAS BOTTOM NAVIGATION) -->
    <div class="fixed bottom-14 left-0 right-0 z-30 max-w-[430px] mx-auto bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-3 py-2.5 shadow-lg">
      <!-- Voice Listening Status Bar (Jika sedang merekam suara) -->
      <div v-if="isListening" class="mb-2 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs text-rose-700 animate-pulse">
        <div class="flex items-center gap-1.5 font-bold">
          <span class="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
          <span>Mendengarkan suara Anda... Silakan berbicara</span>
        </div>
        <button 
          type="button" 
          @click="stopVoiceRecording"
          class="text-[11px] font-bold text-rose-800 underline cursor-pointer"
        >
          Selesai
        </button>
      </div>

      <form @submit.prevent="handleSendMessage" class="flex items-end gap-1.5">
        <!-- Voice Input Button (Speech to text) -->
        <button
          type="button"
          @click="toggleVoiceInput"
          :class="isListening 
            ? 'bg-rose-600 text-white shadow-md animate-pulse' 
            : 'bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-800 border border-slate-200'"
          class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer text-xl"
          :title="isListening ? 'Hentikan Rekam' : 'Tanya Lewat Suara'"
        >
          <i :class="isListening ? 'bx bx-microphone-off' : 'bx bx-microphone'"></i>
        </button>

        <!-- Text Input -->
        <div class="relative flex-1">
          <textarea
            v-model="inputMessage"
            @keydown.enter.exact.prevent="handleSendMessage"
            rows="1"
            placeholder="Tanya Gelis AI..."
            class="w-full resize-none max-h-24 px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition-all placeholder:text-slate-400 leading-relaxed"
          ></textarea>
        </div>

        <!-- Send Button -->
        <button
          type="submit"
          :disabled="!inputMessage.trim() || isSending"
          class="w-10 h-10 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-200 text-white disabled:text-slate-400 flex items-center justify-center flex-shrink-0 transition-colors shadow-xs cursor-pointer disabled:cursor-not-allowed text-lg"
          title="Kirim Pertanyaan"
        >
          <i class="bx bxs-send"></i>
        </button>
      </form>
    </div>

    <!-- MODAL PILIH SISWA -->
    <StudentSelector
      :show="showChildModal"
      :students="students"
      :selected="currentStudent"
      @close="showChildModal = false"
      @select="handleSelectStudent"
    />

    <!-- MODAL PANGGILAN -->
    <PanggilanModal 
      :show="showPanggilanModal" 
      @close="showPanggilanModal = false" 
    />

  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import api from '../api/axios'
import Swal from 'sweetalert2'
import StudentSelector from '../components/StudentSelector.vue'
import PanggilanModal from '../components/PanggilanModal.vue'

const router = useRouter()
const auth = useAuthStore()

// Student & Navigation State
const students = ref([])
const currentStudent = ref(null)
const loadingStudent = ref(false)
const showChildModal = ref(false)
const showPanggilanModal = ref(false)
const unreadCount = ref(0)

// Chat State
const messages = ref([])
const inputMessage = ref('')
const isSending = ref(false)
const showProfilingPilar = ref(false)
const profilingData = ref(null)
const chatBottomRef = ref(null)

// Voice Recognition State
const isListening = ref(false)
let recognition = null

// Quick suggestion chips
const suggestionChips = computed(() => {
  const p = currentStudent.value?.nama ? currentStudent.value.nama.split(' ')[0] : 'ananda'
  return [
    {
      label: `Analisis profil belajar & literasi ${p}`,
      text: `Bagaimana analisis kebiasaan belajar dan membaca buku ${p} selama ini berdasarkan catatan aktivitasnya?`,
      icon: 'bx bx-book-reader'
    },
    {
      label: `Saran positif membatasi gadget & game ${p}`,
      text: `Bagaimana cara bijak dan positif menyikapi waktu penggunaan gadget atau game bagi ${p} tanpa memicu pertengkaran?`,
      icon: 'bx bx-mobile-alt'
    },
    {
      label: `Tips membiasakan sholat 5 waktu ${p}`,
      text: `Bagaimana tips membiasakan ${p} sholat 5 waktu dengan kesadaran sendiri tanpa harus berulang kali disuruh?`,
      icon: 'bx bx-check-shield'
    },
    {
      label: `Memotivasi kemandirian membantu di rumah`,
      text: `Bagaimana cara menyenangkan melibatkan ${p} dalam pekerjaan rumah tangga agar tumbuh mandiri dan bertanggung jawab?`,
      icon: 'bx bx-home-heart'
    }
  ]
})

// Inisial nama siswa
const getInitials = (name) => {
  if (!name) return 'ST'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

// Scroll otomatis ke dasar obrolan
const scrollToBottom = async () => {
  await nextTick()
  if (chatBottomRef.value) {
    chatBottomRef.value.scrollIntoView({ behavior: 'smooth' })
  }
}

// Load Profiling Ringkasan 4 Pilar dari Akademik
const fetchProfiling = async () => {
  if (!currentStudent.value?.kode) return
  try {
    const res = await api.post('/akademik/riwayat', {
      student: currentStudent.value.kode,
      student_id: currentStudent.value.id
    })
    if (res.data?.konsistensi) {
      profilingData.value = {
        skor_pilar: {
          sholat: res.data.konsistensi.sholat || 0,
          belajar_dan_literasi: res.data.konsistensi.literasi || 0,
          kemandirian_rumah: res.data.konsistensi.wazifah || 0,
          kedisiplinan_gadget: res.data.konsistensi.gadget || 0,
        }
      }
    }
  } catch (e) {
    console.error('Error fetching academic profiling:', e)
  }
}

// Fetch list siswa & set siswa aktif (Konsisten dengan HomeView & DailyView)
const fetchStudents = async () => {
  try {
    loadingStudent.value = true
    const res = await api.post('/dashBoard', {
      student: auth.student || null
    })
    
    if (res.data?.students && Array.isArray(res.data.students) && res.data.students.length > 0) {
      students.value = res.data.students
      
      const saved = localStorage.getItem('selected_student')
      let active = null
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          active = students.value.find(s => (s.id && s.id === parsed.id) || (s.kode && s.kode === parsed.kode))
        } catch (e) {}
      }

      if (!active && auth.student) {
        active = students.value.find(s => s.kode === auth.student)
      }

      currentStudent.value = active || students.value[0]

      if (currentStudent.value) {
        localStorage.setItem('selected_student', JSON.stringify(currentStudent.value))
        if (currentStudent.value.kode !== auth.student) {
          const remember = !!localStorage.getItem('token')
          auth.setStudent(currentStudent.value.kode, remember)
        }
        await fetchProfiling()
      }
    }
  } catch (err) {
    console.error('Error fetching students for AI chat:', err)
  } finally {
    loadingStudent.value = false
  }
}

const handleSelectStudent = async (student) => {
  currentStudent.value = student
  localStorage.setItem('selected_student', JSON.stringify(student))
  const remember = !!localStorage.getItem('token')
  auth.setStudent(student.kode, remember)
  showChildModal.value = false

  // Reset dialog percakapan untuk siswa baru agar relevan dengan profilnya
  messages.value = []
  showProfilingPilar.value = false
  await fetchProfiling()
}

// Kirim pesan prompt cepat
const sendQuickPrompt = (text) => {
  inputMessage.value = text
  handleSendMessage()
}

// Kirim pesan ke API AI
const handleSendMessage = async () => {
  const text = inputMessage.value.trim()
  if (!text || isSending.value) return

  // Tambahkan pesan user ke array UI
  messages.value.push({
    role: 'user',
    text: text,
    timestamp: new Date().toISOString()
  })

  inputMessage.value = ''
  scrollToBottom()

  try {
    isSending.value = true

    // Susun riwayat obrolan (maksimal 6 percakapan terakhir agar konteks fokus)
    const historyPayload = messages.value.slice(-6).map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      text: m.text
    }))

    const res = await api.post('/akademik/ai/chat', {
      student: currentStudent.value?.kode,
      student_id: currentStudent.value?.id,
      message: text,
      history: historyPayload
    })

    if (res.data?.status === 'success' && res.data?.reply) {
      messages.value.push({
        role: 'model',
        text: res.data.reply,
        timestamp: new Date().toISOString()
      })

      if (res.data.profiling) {
        profilingData.value = res.data.profiling
      }
    } else {
      throw new Error(res.data?.message || 'Gagal menerima respon dari AI.')
    }
  } catch (err) {
    console.error('Error sending AI chat:', err)
    messages.value.push({
      role: 'model',
      text: 'Mohon maaf Ayah/Bunda, sistem sedang mengalami kendala jaringan saat menghubungi asisten AI. Silakan coba kembali sesaat lagi.',
      timestamp: new Date().toISOString()
    })
  } finally {
    isSending.value = false
    scrollToBottom()
  }
}

// Markdown lightweight formatter
const renderMarkdown = (text) => {
  if (!text) return ''

  let html = text
    // Escape tag dasar
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

    // Headers ### Title
    .replace(/^### (.*$)/gim, '<h4 class="text-xs font-bold text-emerald-950 mt-2 mb-1 uppercase tracking-wide flex items-center gap-1"><i class="bx bx-check-circle text-emerald-700"></i> $1</h4>')
    .replace(/^## (.*$)/gim, '<h3 class="text-sm font-bold text-slate-900 mt-2.5 mb-1.5">$1</h3>')

    // Bold text **bold**
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>')

    // Italic text *italic*
    .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')

    // Blockquote > quote
    .replace(/^\> (.*$)/gim, '<div class="p-2.5 rounded-xl bg-emerald-50/70 border-l-2 border-emerald-600 text-[11px] text-emerald-900 my-1.5 italic">$1</div>')

    // Horizontal rule ---
    .replace(/^---$/gim, '<hr class="my-2 border-slate-200" />')

    // Bullet points (* or -)
    .replace(/^\s*[\*\-]\s+(.*$)/gim, '<li class="ml-4 list-disc text-slate-700 leading-relaxed">$1</li>')

    // Numbered list
    .replace(/^\s*(\d+)\.\s+(.*$)/gim, '<li class="ml-4 list-decimal text-slate-700 leading-relaxed">$1. $2</li>')

    // Line breaks
    .replace(/\n\n/g, '<div class="h-1.5"></div>')
    .replace(/\n/g, '<br/>')

  return html
}

// Salin teks pesan
const copyMessage = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    Swal.fire({
      icon: 'success',
      title: 'Teks Disalin!',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1500
    })
  } catch (e) {
    // fallback
  }
}

// VOICE INPUT RECOGNITION (Mirip dengan DailyView)
const initSpeech = () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SpeechRecognition) return

  recognition = new SpeechRecognition()
  recognition.lang = 'id-ID'
  recognition.continuous = false
  recognition.interimResults = true

  recognition.onresult = (event) => {
    let transcript = ''
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript
    }
    inputMessage.value = transcript
  }

  recognition.onerror = () => {
    isListening.value = false
  }

  recognition.onend = () => {
    isListening.value = false
  }
}

const toggleVoiceInput = () => {
  if (isListening.value) {
    stopVoiceRecording()
  } else {
    startVoiceRecording()
  }
}

const startVoiceRecording = () => {
  if (!recognition) initSpeech()
  if (!recognition) {
    Swal.fire({
      icon: 'info',
      title: 'Perangkat Belum Mendukung',
      text: 'Browser Anda tidak mendukung Web Speech Recognition. Silakan gunakan ketik teks.',
      confirmButtonColor: '#004337'
    })
    return
  }

  try {
    recognition.start()
    isListening.value = true
  } catch (e) {
    isListening.value = false
  }
}

const stopVoiceRecording = () => {
  if (recognition) {
    try { recognition.stop() } catch (e) {}
  }
  isListening.value = false
}

onMounted(async () => {
  initSpeech()
  await fetchStudents()
})
</script>

<style scoped>
.ai-reply-content :deep(strong) {
  color: #022c22;
}
.ai-reply-content :deep(li) {
  margin-bottom: 0.25rem;
}
</style>
