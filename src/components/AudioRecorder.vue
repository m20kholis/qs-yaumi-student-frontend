<template>
  <div class="space-y-2">
    <div v-if="errorMessage" class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
      {{ errorMessage }}
    </div>

    <!-- Mode 1: Sedang Merekam -->
    <div v-if="isRecording" class="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3 animate-pulse">
      <div class="flex items-center gap-2">
        <span class="w-3 h-3 rounded-full bg-rose-600 animate-ping"></span>
        <span class="text-xs font-bold text-rose-800">
          Merekam: {{ formatTimer(recordTime) }} / 02:00
        </span>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="stopRecording"
          class="h-7 px-3 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer transition"
        >
          <i class="bx bx-stop-circle text-sm"></i>
          <span>Selesai</span>
        </button>
        <button
          type="button"
          @click="cancelRecording"
          class="text-xs text-slate-500 hover:text-slate-800 px-1 py-1 cursor-pointer"
        >
          Batal
        </button>
      </div>
    </div>

    <!-- Mode 2: Preview Hasil Rekaman atau Audio Tersimpan -->
    <div v-else-if="previewUrl" class="space-y-1.5">
      <div class="flex items-center justify-between">
        <span class="text-[11px] font-semibold text-emerald-800 flex items-center gap-1">
          <i class="bx bx-volume-full text-emerald-700"></i>
          <span>{{ label }} {{ audioBlob ? '(Rekaman Baru)' : '(Tersimpan)' }}</span>
        </span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="startRecording"
            class="text-[11px] text-slate-500 hover:text-emerald-700 flex items-center gap-1 transition cursor-pointer"
            title="Rekam Ulang"
          >
            <i class="bx bx-refresh text-sm"></i>
            <span>Rekam Ulang</span>
          </button>
          <button
            type="button"
            @click="handleDelete"
            class="text-[11px] text-rose-600 hover:text-rose-800 flex items-center gap-1 transition cursor-pointer"
            title="Hapus Audio"
          >
            <i class="bx bx-trash text-sm"></i>
            <span>Hapus</span>
          </button>
        </div>
      </div>
      <AudioPlayer :src="previewUrl" :label="label" />
    </div>

    <!-- Mode 3: Tombol Mulai Rekam -->
    <button
      v-else
      type="button"
      @click="startRecording"
      class="w-full py-2 px-3 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-800 text-xs font-medium flex items-center justify-center gap-2 transition active:scale-[0.99] cursor-pointer"
    >
      <i class="bx bx-microphone text-emerald-700 text-base"></i>
      <span>Rekam Catatan Suara (Voice Note)</span>
    </button>
  </div>
</template>

<script setup>
import { ref, onUnmounted, watch } from 'vue'
import AudioPlayer from './AudioPlayer.vue'
import fixWebmDuration from 'fix-webm-duration'

const props = defineProps({
  initialUrl: {
    type: String,
    default: null,
  },
  label: {
    type: String,
    default: 'Catatan Suara Wali',
  },
})

const emit = defineEmits(['audio-ready'])

const isRecording = ref(false)
const recordTime = ref(0)
const audioBlob = ref(null)
const previewUrl = ref(props.initialUrl || null)
const errorMessage = ref(null)

let mediaRecorder = null
let stream = null
let timer = null
let chunks = []
let recordStartTime = 0

watch(() => props.initialUrl, (newVal) => {
  if (newVal) {
    previewUrl.value = newVal
  }
})

const formatTimer = (s) => {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

const startRecording = async () => {
  errorMessage.value = null
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      errorMessage.value = 'Peramban tidak mendukung perekaman audio.'
      return
    }

    stream = await navigator.mediaDevices.getUserMedia({ audio: true })

    let mimeType = 'audio/webm'
    if (window.MediaRecorder && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
      mimeType = 'audio/webm;codecs=opus'
    } else if (window.MediaRecorder && MediaRecorder.isTypeSupported('audio/mp4')) {
      mimeType = 'audio/mp4'
    }

    mediaRecorder = new MediaRecorder(stream, { mimeType })
    chunks = []

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunks.push(e.data)
      }
    }

    mediaRecorder.onstop = async () => {
      const rawBlob = new Blob(chunks, { type: mimeType })
      const durationMs = Date.now() - recordStartTime
      let finalBlob = rawBlob

      if (mimeType.includes('webm')) {
        try {
          finalBlob = await fixWebmDuration(rawBlob, durationMs)
        } catch (err) {
          console.warn('Gagal inject WebM duration metadata:', err)
        }
      }

      const url = URL.createObjectURL(finalBlob)
      audioBlob.value = finalBlob
      previewUrl.value = url
      emit('audio-ready', { blob: finalBlob, url })

      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
        stream = null
      }
    }

    mediaRecorder.start(100)
    recordStartTime = Date.now()
    isRecording.value = true
    recordTime.value = 0

    timer = setInterval(() => {
      recordTime.value++
      if (recordTime.value >= 120) {
        stopRecording()
      }
    }, 1000)
  } catch (err) {
    console.error('Mic access error:', err)
    errorMessage.value = 'Izin mikrofon ditolak atau tidak ditemukan pada perangkat Anda.'
    isRecording.value = false
  }
}

const stopRecording = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop()
  }
  isRecording.value = false
}

const cancelRecording = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
  if (stream) {
    stream.getTracks().forEach((track) => track.stop())
    stream = null
  }
  isRecording.value = false
  recordTime.value = 0
}

const handleDelete = () => {
  audioBlob.value = null
  previewUrl.value = null
  emit('audio-ready', { blob: null, url: null })
}

onUnmounted(() => {
  if (timer) clearInterval(timer)
  if (stream) {
    stream.getTracks().forEach((track) => track.stop())
  }
})
</script>
