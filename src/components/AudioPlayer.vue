<template>
  <div v-if="compact" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs shadow-xs">
    <audio
      ref="audioRef"
      :src="src"
      preload="metadata"
      @timeupdate="updateTime"
      @loadedmetadata="setAudioData"
      @durationchange="setAudioData"
      @ended="handleEnded"
      @waiting="isLoading = true"
      @canplay="isLoading = false"
      @error="handleAudioError"
    />
    <button
      type="button"
      @click.stop="togglePlay"
      class="w-5 h-5 rounded-full bg-emerald-100 hover:bg-emerald-200 flex items-center justify-center text-emerald-700 shrink-0 transition cursor-pointer"
      :title="isPlaying ? 'Jeda' : 'Putar Audio'"
    >
      <i v-if="isLoading" class="bx bx-loader-alt animate-spin text-xs"></i>
      <i v-else :class="isPlaying ? 'bx bx-pause text-xs' : 'bx bx-play text-xs'"></i>
    </button>
    <span class="text-[11px] font-medium truncate max-w-[130px]">{{ label }}</span>
    <span class="text-[10px] text-emerald-600 font-mono">
      {{ formatTime(currentTime > 0 ? currentTime : duration) }}
    </span>
  </div>

  <div v-else class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5 shadow-xs">
    <audio
      ref="audioRef"
      :src="src"
      preload="metadata"
      @timeupdate="updateTime"
      @loadedmetadata="setAudioData"
      @durationchange="setAudioData"
      @ended="handleEnded"
      @waiting="isLoading = true"
      @canplay="isLoading = false"
      @error="handleAudioError"
    />

    <button
      type="button"
      @click.stop="togglePlay"
      class="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer shadow-xs"
      :class="isPlaying ? 'bg-emerald-700 text-white' : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'"
      :title="isPlaying ? 'Jeda' : 'Putar Audio'"
    >
      <i v-if="isLoading" class="bx bx-loader-alt animate-spin text-base"></i>
      <i v-else :class="isPlaying ? 'bx bx-pause text-base' : 'bx bx-play text-base'"></i>
    </button>

    <div class="flex-1 min-w-0">
      <div class="flex items-center justify-between text-[11px] text-slate-700 mb-1">
        <span class="font-semibold flex items-center gap-1 truncate text-emerald-800">
          <i class="bx bx-volume-full text-sm shrink-0"></i>
          <span class="truncate">{{ label }}</span>
        </span>
        <span class="font-mono text-[10px] text-slate-500 shrink-0">
          {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
        </span>
      </div>
      <input
        type="range"
        min="0"
        :max="duration > 0 ? duration : Math.max(currentTime, 1)"
        step="0.05"
        :value="currentTime"
        @input="handleSeek"
        :style="{
          background: `linear-gradient(to right, #059669 0%, #059669 ${progressPercent}%, #e2e8f0 ${progressPercent}%, #e2e8f0 100%)`
        }"
        class="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-emerald-700"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from 'vue'

const props = defineProps({
  src: {
    type: String,
    required: true,
  },
  label: {
    type: String,
    default: 'Catatan Suara',
  },
  compact: {
    type: Boolean,
    default: false,
  },
})

const audioRef = ref(null)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const isLoading = ref(false)
let animFrameId = null

const startProgressLoop = () => {
  if (animFrameId) cancelAnimationFrame(animFrameId)
  const loop = () => {
    const audio = audioRef.value
    if (audio && isPlaying.value) {
      currentTime.value = audio.currentTime
      animFrameId = requestAnimationFrame(loop)
    }
  }
  animFrameId = requestAnimationFrame(loop)
}

const stopProgressLoop = () => {
  if (animFrameId) {
    cancelAnimationFrame(animFrameId)
    animFrameId = null
  }
}

const formatTime = (secs) => {
  if (isNaN(secs) || !isFinite(secs)) return '00:00'
  const m = Math.floor(secs / 60)
  const s = Math.floor(secs % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const progressPercent = computed(() => {
  if (!duration.value || duration.value <= 0) return 0
  return Math.min(100, Math.max(0, (currentTime.value / duration.value) * 100))
})

const togglePlay = () => {
  const audio = audioRef.value
  if (!audio) return

  if (isPlaying.value) {
    audio.pause()
    isPlaying.value = false
    stopProgressLoop()
  } else {
    isLoading.value = true
    audio.play().then(() => {
      isPlaying.value = true
      isLoading.value = false
      startProgressLoop()
    }).catch((err) => {
      console.error('Audio playback failed:', err)
      isPlaying.value = false
      isLoading.value = false
      stopProgressLoop()
    })
  }
}

const handleSeek = (e) => {
  const audio = audioRef.value
  if (!audio) return
  const time = Number(e.target.value)
  audio.currentTime = time
  currentTime.value = time
}

const updateTime = () => {
  if (audioRef.value) {
    currentTime.value = audioRef.value.currentTime
  }
}

const setAudioData = () => {
  const audio = audioRef.value
  if (!audio) return

  if (audio.duration === Infinity) {
    // Workaround for WebM lacking duration metadata in Chromium
    audio.currentTime = 1e101
    audio.addEventListener('timeupdate', function getDuration() {
      audio.currentTime = 0
      audio.removeEventListener('timeupdate', getDuration)
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        duration.value = audio.duration
      }
    }, { once: true })
    return
  }

  if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
    duration.value = audio.duration
  }
  isLoading.value = false
}

const handleEnded = () => {
  isPlaying.value = false
  currentTime.value = 0
  stopProgressLoop()
}

const handleAudioError = (e) => {
  console.error('Audio load/playback error:', e)
  isLoading.value = false
  isPlaying.value = false
  stopProgressLoop()
}

watch(() => props.src, () => {
  isPlaying.value = false
  currentTime.value = 0
  duration.value = 0
  stopProgressLoop()
  if (audioRef.value) {
    audioRef.value.load()
  }
})

onUnmounted(() => {
  stopProgressLoop()
})
</script>
