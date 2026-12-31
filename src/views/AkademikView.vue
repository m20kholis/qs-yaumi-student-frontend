<template>
  <div class="relative flex min-h-screen w-full max-w-[430px] mx-auto flex-col bg-slate-50/60 overflow-x-hidden pb-28 text-slate-900">
    
    <!-- TOP STICKY APP BAR -->
    <header class="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 pt-3 pb-2.5 shadow-xs space-y-2.5">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button 
            @click="router.push('/home')" 
            class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition active:scale-95 cursor-pointer"
          >
            <i class="bx bx-chevron-left text-2xl"></i>
          </button>
          <div>
            <h1 class="text-base font-bold text-slate-900 leading-tight">Akademik Siswa</h1>
            <p class="text-[11px] text-emerald-700 font-medium flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              {{ activeGradeLabel }}
            </p>
          </div>
        </div>

        <!-- Student Selector Trigger -->
        <div 
          v-if="students.length > 1" 
          @click="showStudentModal = true" 
          class="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 px-2.5 py-1 rounded-full cursor-pointer transition active:scale-95"
        >
          <span class="text-xs font-semibold text-slate-800 max-w-[85px] truncate">{{ currentStudent?.nama }}</span>
          <i class="bx bx-chevron-down text-slate-500 text-sm"></i>
        </div>
      </div>

      <!-- TABS NAVIGATION (SHADCN TABS LIST) -->
      <div class="flex items-center justify-between bg-slate-100 p-1 rounded-xl text-xs font-semibold gap-1">
        <button
          @click="activeTab = 'wazifah'"
          class="flex-1 py-1.5 px-1 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
          :class="activeTab === 'wazifah' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
        >
          <i class="bx bx-task text-sm"></i>
          <span>Wazifah</span>
        </button>

        <button
          @click="activeTab = 'aktivitas'"
          class="flex-1 py-1.5 px-1 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
          :class="activeTab === 'aktivitas' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
        >
          <i class="bx bx-home-alt text-sm"></i>
          <span>Aktivitas</span>
        </button>

        <button
          @click="changeTab('feed')"
          class="flex-1 py-1.5 px-1 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
          :class="activeTab === 'feed' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
        >
          <i class="bx bx-news text-sm"></i>
          <span>Feed</span>
        </button>

        <button
          @click="changeTab('rankings')"
          class="flex-1 py-1.5 px-1 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
          :class="activeTab === 'rankings' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
        >
          <i class="bx bx-trophy text-sm"></i>
          <span>Rangking</span>
        </button>
      </div>
    </header>

    <!-- LOADING STATE -->
    <div v-if="loading" class="p-4 space-y-3">
      <div class="h-24 bg-white border border-slate-200/80 rounded-2xl animate-pulse"></div>
      <div class="h-40 bg-white border border-slate-200/80 rounded-2xl animate-pulse"></div>
      <div class="h-28 bg-white border border-slate-200/80 rounded-2xl animate-pulse"></div>
    </div>

    <!-- MAIN CONTENT AREA -->
    <main v-else class="p-4 space-y-4">

      <!-- ========================================================================= -->
      <!-- TAB 1: WAZIFAH / MENU TAHFIDZ PRESTASI SANTRI (ADAPTIF TAHFIDZ & PRA-TILAWAH) -->
      <!-- ========================================================================= -->
      <section v-if="activeTab === 'wazifah'" class="space-y-3.5">
        
        <!-- SANTRI & MUSYRIF IDENTITY BANNER -->
        <div class="bg-gradient-to-br from-emerald-800 to-emerald-950 text-white rounded-2xl p-4 shadow-sm space-y-3 relative overflow-hidden">
          <div class="flex items-center justify-between gap-2">
            <span class="bg-white/15 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-[10px] font-semibold text-emerald-100">
              {{ activeGradeLabel }}
            </span>
            <span class="inline-flex items-center gap-1 bg-white text-emerald-900 text-[10px] px-2.5 py-0.5 rounded-full font-bold shadow-xs">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
              Santri Aktif
            </span>
          </div>

          <div>
            <span class="text-[10px] text-emerald-200 font-medium tracking-wide">Ahlan wa Sahlan, Ayah/Bunda</span>
            <h2 class="text-base font-bold text-white leading-tight mt-0.5">
              Pantau Ibadah & Prestasi {{ currentStudent?.nama || 'Ananda' }}
            </h2>
            <p class="text-[11px] text-emerald-100/90 italic mt-1 leading-snug">
              “Sebaik-baik kalian adalah orang yang belajar Al-Qur'an dan mengajarkannya.” <span class="font-normal opacity-80">(HR. Bukhari)</span>
            </p>
          </div>

          <div class="pt-2 border-t border-white/15 grid grid-cols-2 gap-2 text-xs">
            <div class="bg-white/10 backdrop-blur-xs rounded-xl p-2 flex items-center gap-2">
              <i class="bx bx-check-shield text-amber-300 text-lg flex-shrink-0"></i>
              <div class="min-w-0">
                <span class="text-[9px] text-emerald-200 block truncate">Target Pekan Ini</span>
                <span class="font-bold text-white text-[11px] truncate block">
                  {{ wazifah ? (wazifah.target_halaman ? 'Hal. ' + wazifah.target_halaman : (wazifah.target_surah?.nama_latin || 'Target Sesuai Arahan')) : 'Mutqin Setoran' }}
                </span>
              </div>
            </div>
            <div class="bg-white/10 backdrop-blur-xs rounded-xl p-2 flex items-center gap-2">
              <i class="bx bx-book-reader text-amber-300 text-lg flex-shrink-0"></i>
              <div class="min-w-0">
                <span class="text-[9px] text-emerald-200 block truncate">Rapor Live</span>
                <span class="font-bold text-white text-[11px] truncate block">
                  {{ monitoring?.musrif?.nama ? monitoring.musrif.nama : 'Halaqoh Aktif' }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- SEGMENTED SUB-TAB NAVIGATION (3 SUB TABS) -->
        <div class="bg-slate-200/80 p-1 rounded-xl flex items-center justify-between gap-1 text-xs font-semibold">
          <button 
            @click="wazifahSubTab = 'tugas'"
            class="flex-1 py-1.5 px-1 rounded-lg transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
            :class="wazifahSubTab === 'tugas' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'"
          >
            <i class="bx bx-file text-sm"></i>
            <span>Laporan & Tugas</span>
          </button>
          <button 
            @click="switchWazifahSubTab('progress')"
            class="flex-1 py-1.5 px-1 rounded-lg transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
            :class="wazifahSubTab === 'progress' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'"
          >
            <i class="bx bx-line-chart text-sm"></i>
            <span>Progress Capaian</span>
          </button>
          <button 
            @click="switchWazifahSubTab('rankings')"
            class="flex-1 py-1.5 px-1 rounded-lg transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
            :class="wazifahSubTab === 'rankings' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'"
          >
            <i class="bx bx-trophy text-sm"></i>
            <span>Peringkat Kelas</span>
          </button>
        </div>

        <!-- ========================================================================= -->
        <!-- SUB-TAB 1: FORM LAPORAN & KONFIRMASI TUGAS -->
        <!-- ========================================================================= -->
        <div v-if="wazifahSubTab === 'tugas'" class="space-y-4">
          <!-- Card 1: Setoran di Sekolah / Status Absen -->
          <div v-if="monitoring && monitoring.status_kehadiran === 'absen'" class="bg-white border border-rose-200/80 p-4 rounded-2xl shadow-xs space-y-2">
            <div class="flex items-center justify-between">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-700 text-white uppercase tracking-wider shadow-xs">
                STATUS KEHADIRAN
              </span>
              <span class="text-[11px] text-slate-400 font-medium">{{ formatDate(monitoring.tanggal) }}</span>
            </div>

            <div class="flex items-center gap-2 pt-1">
              <span class="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                Absen Hari Ini
              </span>
            </div>
            <p class="text-xs text-slate-600">
              Santri tidak hadir / tidak mengikuti setoran di halaqoh pada hari ini.
            </p>

            <p v-if="monitoring.musrif?.nama" class="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
              Dicatat oleh: <b>{{ monitoring.musrif?.nama }}</b>
            </p>
          </div>

          <div v-else-if="monitoring" class="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs space-y-2">
            <div class="flex items-center justify-between">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-700 text-white uppercase tracking-wider shadow-xs">
                SETORAN DI SEKOLAH
              </span>
              <span class="text-[11px] text-slate-400 font-medium">{{ formatDate(monitoring.tanggal) }}</span>
            </div>

            <h3 class="text-sm font-bold text-slate-900">
              {{ formatMateri(monitoring) }}
            </h3>

            <div class="flex flex-wrap gap-1.5 text-[11px]">
              <span class="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium border border-slate-200/60">
                Predikat: <b>{{ formatTaqdir(monitoring.taqdir) }}</b>
              </span>
              <span class="px-2 py-0.5 rounded-md font-medium" :class="monitoring.status_kelancaran === 'lancar' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' : 'bg-amber-50 text-amber-700 border border-amber-200/60'">
                Kelancaran: <b>{{ monitoring.status_kelancaran === 'lancar' ? 'Lancar' : 'Ulangi' }}</b>
              </span>
            </div>

            <div v-if="monitoring.catatan" class="text-xs text-slate-600 italic pt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              Catatan Ustadz: "{{ monitoring.catatan }}"
            </div>

            <p v-if="monitoring.musrif?.nama" class="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
              Disimak oleh: <b>{{ monitoring.musrif?.nama }}</b>
            </p>
          </div>

          <!-- Card 2: Tugas Rumah (Pra-Tilawah / Wazifah) -->
          <div v-if="wazifah" class="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs space-y-4">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200/60">
                  TUGAS RUMAH ({{ isPraTilawah ? 'PRA-TILAWAH' : 'WAZIFAH' }})
                </span>
                <p class="text-[11px] text-slate-500 mt-1">Tanggal: {{ formatDate(wazifah.tanggal) }}</p>
              </div>
              <div>
                <span 
                  class="text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1"
                  :class="wazifah.paraf_musrif_at ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' : 'bg-amber-50 text-amber-700 border border-amber-200/60'"
                >
                  <i :class="wazifah.paraf_musrif_at ? 'bx bx-check-double' : 'bx bx-time-five'"></i>
                  {{ wazifah.paraf_musrif_at ? 'Disetujui Guru' : 'Menunggu Paraf Guru' }}
                </span>
              </div>
            </div>

            <!-- Target Tugas Dari Guru -->
            <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
              <p class="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">Target Tugas dari Guru:</p>
              <h3 class="text-sm font-bold text-slate-900">
                <template v-if="wazifah.target_halaman">
                  Halaman {{ wazifah.target_halaman }}
                </template>
                <template v-else-if="wazifah.target_surah">
                  QS. {{ wazifah.target_surah?.nama_latin }} : Ayat {{ wazifah.target_ayat_mulai }} - {{ wazifah.target_ayat_selesai }}
                </template>
                <template v-else>
                  Target Sesuai Arahan Musrif
                </template>
              </h3>
              <p v-if="wazifah.catatan_musrif" class="text-xs text-slate-600 italic pt-1">
                "{{ wazifah.catatan_musrif }}"
              </p>
              <AudioPlayer v-if="wazifah.audio_catatan_musrif" :src="wazifah.audio_catatan_musrif" label="Arahan Suara Guru" compact class="mt-1" />
            </div>

            <!-- Form Konfirmasi & Paraf Orang Tua -->
            <form @submit.prevent="submitWazifah" class="space-y-3.5">
              <!-- STATUS RESPON TUGAS: SELESAI / BELUM (TIDAK) -->
              <div class="space-y-1.5">
                <label class="text-[11px] font-semibold text-slate-700 block">Status Tugas Rumah:</label>
                <div class="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    @click="wazifahForm.status_selesai = true"
                    class="py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-98"
                    :class="wazifahForm.status_selesai 
                      ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs' 
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'"
                  >
                    <i :class="wazifahForm.status_selesai ? 'bx bxs-check-circle text-base' : 'bx bx-check text-base'"></i>
                    <span>Selesai</span>
                  </button>
                  <button
                    type="button"
                    @click="wazifahForm.status_selesai = false"
                    class="py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-98"
                    :class="!wazifahForm.status_selesai 
                      ? 'bg-rose-700 text-white border-rose-700 shadow-xs' 
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'"
                  >
                    <i :class="!wazifahForm.status_selesai ? 'bx bxs-x-circle text-base' : 'bx bx-x text-base'"></i>
                    <span>Belum / Tidak</span>
                  </button>
                </div>
              </div>

              <!-- CATATAN & VOICE NOTE ORANG TUA / WALI -->
              <div class="space-y-2.5">
                <div>
                  <label class="text-[11px] font-semibold text-slate-700 block mb-1">Catatan Orang Tua / Wali (Opsional):</label>
                  <textarea 
                    v-model="wazifahForm.catatan_wali" 
                    rows="2" 
                    placeholder="Contoh: Ananda lancar membaca mandiri tanpa bantuan..." 
                    class="w-full bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-emerald-800 focus:bg-white resize-none"
                  ></textarea>
                </div>

                <!-- Audio Recorder Orang Tua -->
                <AudioRecorder
                  :initial-url="wazifahForm.audio_catatan_wali"
                  @audio-ready="({ blob, url }) => { recordedWazifahAudio = blob; wazifahForm.audio_catatan_wali = url; }"
                  label="Catatan Suara Wali"
                />
              </div>

              <!-- Status Paraf Wali Sebelumnya -->
              <div v-if="wazifah.paraf_wali_at" class="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200/60 p-2.5 rounded-xl flex items-center gap-1.5">
                <i class="bx bx-check-shield text-base text-emerald-600"></i>
                <span>Sudah diparaf Orang Tua pada: <b>{{ formatDateTime(wazifah.paraf_wali_at) }}</b></span>
              </div>

              <!-- Button Simpan Wazifah -->
              <button 
                type="submit" 
                :disabled="savingWazifah || isUploadingAudio"
                class="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-semibold text-xs uppercase tracking-wider shadow-xs transition active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <i v-if="savingWazifah || isUploadingAudio" class="bx bx-loader-alt animate-spin text-base"></i>
                <i v-else class="bx bx-check-circle text-base"></i>
                <span>{{ isUploadingAudio ? 'Mengunggah Audio...' : (wazifah.paraf_wali_at ? 'Perbarui Konfirmasi Tugas' : 'Simpan & Paraf Orang Tua') }}</span>
              </button>
            </form>
          </div>

          <div v-else class="bg-white rounded-2xl p-8 text-center border border-slate-200/80 shadow-xs">
            <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-slate-400">
              <i class="bx bx-book-open text-2xl"></i>
            </div>
            <p class="text-xs font-bold text-slate-700">Belum Ada Tugas Wazifah Aktif</p>
            <p class="text-[11px] text-slate-400 mt-0.5">Ustadz pembimbing belum memberikan tugas baru untuk hari ini.</p>
          </div>

          <!-- Card 3: Riwayat Setoran Pekan Ini -->
          <div v-if="progressCapaian?.riwayat && progressCapaian.riwayat.length > 0" class="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-2.5">
            <div class="flex items-center justify-between pb-1">
              <h4 class="text-xs font-bold text-slate-900">Riwayat Setoran Pekan Ini</h4>
              <span class="text-[11px] text-slate-400 font-medium">{{ progressCapaian.riwayat.length }} Catatan</span>
            </div>
            <div class="space-y-2">
              <div 
                v-for="item in progressCapaian.riwayat" 
                :key="item.id"
                class="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center flex-shrink-0">
                    <i class="bx bx-book-open text-base"></i>
                  </div>
                  <div class="min-w-0">
                    <p class="text-xs font-bold text-slate-900 truncate">{{ formatMateri(item) }}</p>
                    <p class="text-[10px] text-slate-400">{{ formatDate(item.tanggal) }} • Disimak: {{ item.musrif?.nama || 'Musrif' }}</p>
                  </div>
                </div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/60 flex-shrink-0">
                  {{ formatTaqdir(item.taqdir) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- ========================================================================= -->
        <!-- SUB-TAB 2: PROGRESS CAPAIAN HAFALAN ADAPTIF (MINGGUAN / BULANAN / TAHUN AJARAN) -->
        <!-- ========================================================================= -->
        <div v-else-if="wazifahSubTab === 'progress'" class="space-y-4">
          <!-- Sub-Filter Periode -->
          <div class="flex items-center justify-center">
            <div class="bg-slate-200/80 p-1 rounded-full flex items-center gap-1 w-full max-w-xs justify-between">
              <button 
                @click="switchPeriode('mingguan')" 
                class="flex-1 py-1 px-3 text-center rounded-full text-xs transition active:scale-95 cursor-pointer font-medium"
                :class="periode === 'mingguan' ? 'bg-white text-emerald-900 font-bold shadow-xs' : 'text-slate-600'"
              >
                Mingguan
              </button>
              <button 
                @click="switchPeriode('bulanan')" 
                class="flex-1 py-1 px-3 text-center rounded-full text-xs transition active:scale-95 cursor-pointer font-medium"
                :class="periode === 'bulanan' ? 'bg-white text-emerald-900 font-bold shadow-xs' : 'text-slate-600'"
              >
                Bulanan
              </button>
              <button 
                @click="switchPeriode('tahun_ajaran')" 
                class="flex-1 py-1 px-3 text-center rounded-full text-xs transition active:scale-95 cursor-pointer font-medium"
                :class="periode === 'tahun_ajaran' ? 'bg-white text-emerald-900 font-bold shadow-xs' : 'text-slate-600'"
              >
                Tahun Ajaran
              </button>
            </div>
          </div>

          <!-- Summary Banner: Total Hafalan & Konsistensi -->
          <div class="bg-gradient-to-br from-emerald-800 to-emerald-950 text-white rounded-2xl p-4 shadow-sm relative overflow-hidden">
            <div class="flex items-center justify-between gap-2 relative z-10">
              <div>
                <span class="text-[10px] text-emerald-200 uppercase font-bold tracking-wider">Capaian Berkelanjutan</span>
                <h3 class="text-2xl font-black text-white mt-0.5">
                  {{ progressCapaian?.total_halaman || 0 }} {{ isPraTilawah ? 'Halaman' : 'Halaman Ziyadah' }}
                </h3>
                <span class="text-[11px] text-emerald-200 block mt-0.5">
                  Kumulatif periode ini: <strong class="text-white">+{{ progressCapaian?.total_setoran || 0 }} Kali Setoran</strong>
                </span>
              </div>
              <div class="flex flex-col items-end">
                <div class="bg-white/15 backdrop-blur-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 text-white shadow-xs">
                  <span class="text-amber-300 font-bold text-sm">🔥</span>
                  <span class="text-xs font-bold">{{ progressCapaian?.streak || 1 }} Hari Streak</span>
                </div>
                <span class="text-[10px] text-emerald-200 mt-1">Konsisten menyetor</span>
              </div>
            </div>

            <div class="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between relative z-10 text-xs">
              <div class="flex items-center gap-1.5 text-emerald-100">
                <i class="bx bx-book-open text-amber-300"></i>
                <span>Kitab / Materi Aktif:</span>
              </div>
              <span class="font-bold text-amber-300">
                {{ isPraTilawah ? 'Pra-Tilawah (Tingkat 1 & 2)' : 'Juz \'Amma & Al-Qur\'an' }}
              </span>
            </div>
          </div>

          <!-- Dual Track Progress (Sekolah vs Rumah) -->
          <div class="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3.5">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold text-slate-900">Dual-Track Kemajuan</h4>
              <span class="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">Adaptif per Santri</span>
            </div>

            <!-- Track Sekolah -->
            <div class="space-y-1">
              <div class="flex items-center justify-between text-xs">
                <span class="text-slate-700 font-medium flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full bg-emerald-700"></span>
                  Aktivitas di Sekolah
                </span>
                <span class="font-bold text-slate-900">
                  {{ progressCapaian?.track_sekolah?.count || 0 }} Setoran
                </span>
              </div>
              <div class="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div class="bg-emerald-700 h-full rounded-full transition-all duration-500" :style="{ width: (progressCapaian?.track_sekolah?.percent || 0) + '%' }"></div>
              </div>
              <p class="text-[10px] text-slate-400">Tuntas disimak ustadz pembimbing di halaqoh sekolah</p>
            </div>

            <!-- Track Rumah -->
            <div class="space-y-1 pt-1">
              <div class="flex items-center justify-between text-xs">
                <span class="text-slate-700 font-medium flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full bg-amber-500"></span>
                  Muroja'ah di Rumah
                </span>
                <span class="font-bold text-slate-900">
                  {{ progressCapaian?.track_rumah?.count || 0 }} Tugas Tuntas
                </span>
              </div>
              <div class="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div class="bg-amber-500 h-full rounded-full transition-all duration-500" :style="{ width: (progressCapaian?.track_rumah?.percent || 0) + '%' }"></div>
              </div>
              <p class="text-[10px] text-slate-400">Tugas rumah terkonfirmasi dan diparaf orang tua</p>
            </div>
          </div>

          <!-- Monthly Trend Bar Visualizer -->
          <div class="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-2">
            <div class="flex items-center justify-between pb-1">
              <h4 class="text-xs font-bold text-slate-900">Tren Halaman Terselesaikan</h4>
              <span class="text-[10px] text-emerald-700 font-bold flex items-center gap-0.5">
                <i class="bx bx-trending-up text-sm"></i>
                Aktif Meningkat
              </span>
            </div>

            <!-- Bar Chart Visualizer -->
            <div class="flex items-end justify-between gap-3 h-28 pt-4 px-2">
              <div 
                v-for="(item, idx) in (progressCapaian?.tren_bulanan || [])" 
                :key="idx"
                class="flex flex-col items-center gap-1 flex-1 h-full justify-end"
              >
                <span class="text-[10px] font-bold" :class="item.is_current ? 'text-emerald-700' : 'text-slate-400'">
                  {{ item.halaman }}p
                </span>
                <div 
                  class="w-full max-w-[36px] rounded-t-lg transition-all"
                  :class="item.is_current ? 'bg-emerald-700 shadow-xs' : 'bg-slate-200'"
                  :style="{ height: Math.max(15, Math.min(100, item.halaman * 12)) + '%' }"
                ></div>
                <span class="text-[10px] font-semibold" :class="item.is_current ? 'text-emerald-800' : 'text-slate-500'">
                  {{ item.label }}
                </span>
              </div>
            </div>
          </div>

          <!-- Evaluasi Musyrif Terkini -->
          <div v-if="progressCapaian?.evaluasi" class="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-1.5">
            <div class="flex items-center gap-2">
              <i class="bx bx-message-square-detail text-emerald-700 text-lg"></i>
              <h4 class="text-xs font-bold text-slate-900">Evaluasi Musyrif Terkini</h4>
            </div>
            <p class="text-xs text-slate-700 italic pl-6 leading-relaxed">
              "{{ progressCapaian.evaluasi.catatan }}"
            </p>
            <div class="pl-6 pt-1 flex items-center justify-between text-[11px] text-slate-500">
              <span class="font-bold text-emerald-800">{{ progressCapaian.evaluasi.musrif }}</span>
              <span>{{ progressCapaian.evaluasi.tanggal }}</span>
            </div>
          </div>
        </div>

        <!-- ========================================================================= -->
        <!-- SUB-TAB 3: PAPAN PERINGKAT KELAS -->
        <!-- ========================================================================= -->
        <div v-else-if="wazifahSubTab === 'rankings'" class="space-y-4">
          <!-- Sub-Filter Periode (Mingguan / Bulanan / Tahun Ajaran) -->
          <div class="flex items-center justify-center">
            <div class="bg-slate-200/80 p-1 rounded-full flex items-center gap-1 w-full max-w-xs justify-between">
              <button 
                @click="switchPeriode('mingguan')" 
                class="flex-1 py-1 px-3 text-center rounded-full text-xs transition active:scale-95 cursor-pointer font-medium"
                :class="periode === 'mingguan' ? 'bg-white text-emerald-900 font-bold shadow-xs' : 'text-slate-600'"
              >
                Mingguan
              </button>
              <button 
                @click="switchPeriode('bulanan')" 
                class="flex-1 py-1 px-3 text-center rounded-full text-xs transition active:scale-95 cursor-pointer font-medium"
                :class="periode === 'bulanan' ? 'bg-white text-emerald-900 font-bold shadow-xs' : 'text-slate-600'"
              >
                Bulanan
              </button>
              <button 
                @click="switchPeriode('tahun_ajaran')" 
                class="flex-1 py-1 px-3 text-center rounded-full text-xs transition active:scale-95 cursor-pointer font-medium"
                :class="periode === 'tahun_ajaran' ? 'bg-white text-emerald-900 font-bold shadow-xs' : 'text-slate-600'"
              >
                Tahun Ajaran
              </button>
            </div>
          </div>

          <!-- Dark Navy Hero Card "PAPAN PRESTASI SISWA" (Podium Top 3) -->
          <div class="bg-gradient-to-b from-slate-900 to-slate-800 rounded-2xl p-5 text-white shadow-md relative overflow-hidden">
            <div class="text-center mb-3">
              <span class="text-[10px] uppercase font-bold tracking-widest bg-white/10 px-3 py-1 rounded-full text-slate-300">
                PAPAN PRESTASI SISWA
              </span>
            </div>

            <!-- Podium Grid Top 3 -->
            <div v-if="rankings.length >= 3" class="flex items-end justify-center gap-3 pt-2 pb-1">
              <!-- JUARA 2 (Perak - Kiri) -->
              <div class="flex-1 flex flex-col items-center text-center">
                <div class="relative mb-1.5">
                  <div class="w-12 h-12 rounded-full border-2 border-slate-300 bg-slate-200 text-slate-800 font-bold flex items-center justify-center text-xs shadow-xs">
                    {{ getInitials(rankings[1]?.nama) }}
                  </div>
                  <span class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-400 text-white font-black text-[10px] flex items-center justify-center border border-white">
                    2
                  </span>
                </div>
                <p class="text-xs font-bold text-white truncate max-w-[85px]">{{ rankings[1]?.nama }}</p>
                <p class="text-[10px] text-slate-300 font-bold">{{ rankings[1]?.total_skor }} Poin</p>
              </div>

              <!-- JUARA 1 (Emas - Tengah Lebih Tinggi) -->
              <div class="flex-1 flex flex-col items-center text-center -translate-y-2">
                <i class="bx bxs-crown text-xl text-amber-300 animate-bounce"></i>
                <div class="relative mb-1.5">
                  <div class="w-14 h-14 rounded-full border-2 border-amber-300 bg-amber-400 text-amber-950 font-black flex items-center justify-center text-sm shadow-md ring-2 ring-amber-300/40">
                    {{ getInitials(rankings[0]?.nama) }}
                  </div>
                  <span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-500 text-white font-black text-xs flex items-center justify-center border border-white">
                    1
                  </span>
                </div>
                <p class="text-xs font-bold text-white truncate max-w-[95px]">{{ rankings[0]?.nama }}</p>
                <p class="text-xs text-amber-300 font-black">{{ rankings[0]?.total_skor }} Poin</p>
              </div>

              <!-- JUARA 3 (Perunggu - Kanan) -->
              <div class="flex-1 flex flex-col items-center text-center">
                <div class="relative mb-1.5">
                  <div class="w-12 h-12 rounded-full border-2 border-amber-600 bg-amber-700 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                    {{ getInitials(rankings[2]?.nama) }}
                  </div>
                  <span class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-700 text-white font-black text-[10px] flex items-center justify-center border border-white">
                    3
                  </span>
                </div>
                <p class="text-xs font-bold text-white truncate max-w-[85px]">{{ rankings[2]?.nama }}</p>
                <p class="text-[10px] text-slate-300 font-bold">{{ rankings[2]?.total_skor }} Poin</p>
              </div>
            </div>

            <!-- Single or Two Students State -->
            <div v-else-if="rankings.length > 0" class="text-center py-2">
              <p class="text-xs text-slate-300">Juara 1: <strong class="text-amber-300">{{ rankings[0]?.nama }}</strong> ({{ rankings[0]?.total_skor }} Poin)</p>
            </div>

            <div v-else class="text-center py-3 text-slate-400 text-xs">
              Belum ada santri yang memiliki setoran pada periode ini.
            </div>
          </div>

          <!-- LIST PERINGKAT LENGKAP -->
          <div v-if="rankings.length === 0" class="bg-white rounded-2xl p-8 text-center border border-slate-200/80 shadow-xs text-slate-400">
            <i class="bx bx-trophy text-3xl text-slate-300 mb-1"></i>
            <p class="text-xs font-bold text-slate-700">Belum Ada Perolehan Poin</p>
            <p class="text-[11px] text-slate-400 mt-0.5">
              Poin dihitung dari data setoran + halaman ziyadah. Jika santri belum memiliki setoran pada periode ini, tidak ada poin yang diperoleh.
            </p>
          </div>

          <div v-else class="space-y-2">
            <div 
              v-for="r in rankings" 
              :key="r.santri_id" 
              class="bg-white border rounded-xl p-3 shadow-xs transition"
              :class="r.is_my_child ? 'border-emerald-300 bg-emerald-50/20 ring-2 ring-emerald-500/10' : 'border-slate-200/80'"
            >
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2.5 min-w-0">
                  <!-- Rank Badge -->
                  <div 
                    class="w-7 h-7 rounded-lg flex items-center justify-center font-extrabold text-xs flex-shrink-0"
                    :class="r.rank === 1 ? 'bg-amber-100 text-amber-800' : (r.rank === 2 ? 'bg-slate-200 text-slate-800' : (r.rank === 3 ? 'bg-amber-50 text-amber-900' : 'bg-slate-100 text-slate-600'))"
                  >
                    {{ r.rank }}
                  </div>

                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <p class="text-xs font-bold text-slate-900 leading-tight truncate">{{ r.nama }}</p>
                      <span v-if="r.is_my_child" class="bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-md">
                        Ananda
                      </span>
                    </div>
                    <p class="text-[10px] text-slate-400 mt-0.5">
                      Setoran: {{ r.skor_setoran }}p • Ziyadah: {{ r.skor_ziyadah }}p ({{ r.total_halaman_ziyadah }} Hal)
                    </p>
                  </div>
                </div>

                <!-- Total Poin -->
                <div class="text-right flex-shrink-0 ml-2">
                  <p class="text-sm font-black text-emerald-700 leading-tight">{{ r.total_skor }}</p>
                  <p class="text-[9px] text-slate-400 font-semibold uppercase">Poin</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </section>

      <!-- ========================================================================= -->
      <!-- TAB 2: BUKU AKTIVITAS DI RUMAH -->
      <!-- ========================================================================= -->
      <section v-if="activeTab === 'aktivitas'" class="space-y-4">
        
        <div class="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs space-y-4">
          
          <!-- DATE PICKER / TITLE -->
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 class="text-xs font-bold text-slate-900 uppercase tracking-wider">Buku Aktivitas Harian</h2>
              <p class="text-[10px] text-slate-400">Pantau ibadah & kebiasaan di rumah</p>
            </div>
            <input 
              type="date" 
              v-model="selectedTanggal" 
              @change="loadSummary"
              class="bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 px-2.5 py-1.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition cursor-pointer"
            />
          </div>

          <form @submit.prevent="submitAktivitasRumah" class="space-y-5">

            <!-- 1. SHOLAT 5 WAKTU -->
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <label class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <i class="bx bx-time text-emerald-600 text-base"></i>
                  <span>1. Sholat 5 Waktu</span>
                </label>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase" :class="totalSholatCount === 5 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' : 'bg-slate-100 text-slate-600'">
                  {{ totalSholatCount }} / 5 Waktu
                </span>
              </div>

              <!-- Checklist Sholat Cards -->
              <div class="grid grid-cols-5 gap-1.5 text-center">
                <div 
                  v-for="s in sholatList" 
                  :key="s.key"
                  @click="aktivitasForm[s.key] = !aktivitasForm[s.key]"
                  class="p-2 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-1 active:scale-95"
                  :class="aktivitasForm[s.key] 
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs' 
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'"
                >
                  <i :class="s.icon + ' text-base'"></i>
                  <span class="text-[10px] font-semibold">{{ s.label }}</span>
                  <i :class="aktivitasForm[s.key] ? 'bx bx-check-circle text-xs text-emerald-400' : 'bx bx-circle text-slate-300 text-xs'"></i>
                </div>
              </div>
            </div>

            <!-- 2. BUKU PELAJARAN YANG DIBACA -->
            <div class="space-y-2.5 pt-3 border-t border-slate-100">
              <div class="flex items-center justify-between">
                <label class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <i class="bx bx-book-bookmark text-sky-600 text-base"></i>
                  <span>2. Buku / Mapel yang Dibaca</span>
                </label>
                <span class="text-[10px] font-bold text-sky-700 bg-sky-50 border border-sky-200/60 px-2 py-0.5 rounded-full">
                  Total: {{ calculatedTotalHalaman }} Hal (+{{ calculatedTotalHalaman * 5 }} Poin)
                </span>
              </div>

              <!-- List Buku -->
              <div class="space-y-2">
                <div 
                  v-for="(buku, idx) in aktivitasForm.buku_dibaca" 
                  :key="idx" 
                  class="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 relative"
                >
                  <button 
                    type="button" 
                    @click="removeBuku(idx)" 
                    class="absolute top-2 right-2 text-slate-400 hover:text-rose-600 p-1 text-sm cursor-pointer"
                  >
                    <i class="bx bx-trash"></i>
                  </button>

                  <div>
                    <label class="text-[10px] text-slate-500 font-semibold">Mata Pelajaran / Judul Buku:</label>
                    <input 
                      type="text" 
                      v-model="buku.nama_mapel" 
                      placeholder="Misal: Fiqih, IPA, Cerita Sahabat" 
                      class="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400" 
                    />
                  </div>

                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <label class="text-[10px] text-slate-500 font-semibold">Hal. Mulai:</label>
                      <input 
                        type="number" 
                        min="1" 
                        v-model.number="buku.halaman_mulai" 
                        class="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-slate-900/10" 
                      />
                    </div>
                    <div>
                      <label class="text-[10px] text-slate-500 font-semibold">Hal. Selesai:</label>
                      <input 
                        type="number" 
                        min="1" 
                        v-model.number="buku.halaman_selesai" 
                        class="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-slate-900/10" 
                      />
                    </div>
                  </div>
                </div>

                <button 
                  type="button" 
                  @click="addBuku" 
                  class="w-full py-2 border border-dashed border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 active:scale-[0.99] cursor-pointer"
                >
                  <i class="bx bx-plus-circle text-base text-slate-500"></i>
                  <span>+ Tambah Bacaan Buku</span>
                </button>
              </div>
            </div>

            <!-- 3. MEMBANTU ORANG TUA -->
            <div class="space-y-1.5 pt-3 border-t border-slate-100">
              <label class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <i class="bx bx-heart text-rose-500 text-base"></i>
                <span>3. Kegiatan Membantu Orang Tua</span>
              </label>
              <textarea 
                v-model="aktivitasForm.kegiatan_bantu_ortu" 
                rows="2" 
                placeholder="Contoh: Merapikan tempat tidur, mencuci piring sendiri, menyapu teras..." 
                class="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 resize-none transition"
              ></textarea>
            </div>

            <!-- 4. PENGGUNAAN GADGET / TV -->
            <div class="space-y-2.5 pt-3 border-t border-slate-100">
              <div class="flex items-center justify-between">
                <div>
                  <label class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <i class="bx bx-mobile-alt text-amber-500 text-base"></i>
                    <span>4. Bermain Gadget / TV / Game</span>
                  </label>
                  <p class="text-[10px] text-slate-500">Disiplin tanpa gadget mendapat bonus +5 poin</p>
                </div>
                <!-- Toggle Switch -->
                <button 
                  type="button" 
                  @click="aktivitasForm.main_gadget = !aktivitasForm.main_gadget" 
                  class="w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 cursor-pointer"
                  :class="aktivitasForm.main_gadget ? 'bg-amber-500' : 'bg-slate-300'"
                >
                  <div 
                    class="w-5 h-5 rounded-full bg-white transition-transform shadow-xs"
                    :class="aktivitasForm.main_gadget ? 'translate-x-5' : 'translate-x-0'"
                  ></div>
                </button>
              </div>

              <!-- Input keterangan jika main gadget -->
              <div v-if="aktivitasForm.main_gadget" class="p-3 bg-amber-50/80 rounded-xl border border-amber-200/80 space-y-1">
                <label class="text-[10px] font-semibold text-amber-900">Durasi & Keterangan Penggunaan:</label>
                <input 
                  type="text" 
                  v-model="aktivitasForm.gadget_keterangan" 
                  placeholder="Misal: 30 menit menonton video edukasi pembelajaran" 
                  class="w-full bg-white border border-amber-200 rounded-lg px-2.5 py-1.5 text-xs outline-none" 
                />
              </div>

              <div v-else class="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200/60 p-2.5 rounded-xl flex items-center gap-1.5">
                <i class="bx bxs-star text-base text-emerald-600"></i>
                <span>Alhamdulillah ananda hari ini disiplin tidak bermain gadget (+5 Poin Karakter)!</span>
              </div>
            </div>

            <!-- 5. CATATAN WALI -->
            <div class="space-y-2 pt-3 border-t border-slate-100">
              <label class="text-[11px] font-semibold text-slate-700">Catatan untuk Guru (Opsional):</label>
              <textarea 
                v-model="aktivitasForm.catatan_wali" 
                rows="2" 
                placeholder="Tuliskan pesan jika ada yang perlu diperhatikan guru..." 
                class="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 resize-none transition"
              ></textarea>

              <div v-if="aktivitasForm.paraf_wali_at" class="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200/60 p-2 rounded-xl flex items-center gap-1.5">
                <i class="bx bx-check-shield text-base text-emerald-600"></i>
                <span>Tercatat diparaf wali: <b>{{ formatDateTime(aktivitasForm.paraf_wali_at) }}</b></span>
              </div>
            </div>

            <!-- SUBMIT BUTTON -->
            <button 
              type="submit" 
              :disabled="savingAktivitas"
              class="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-xs uppercase tracking-wider shadow-xs transition active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <i v-if="savingAktivitas" class="bx bx-loader-alt animate-spin text-base"></i>
              <i v-else class="bx bx-save text-base"></i>
              <span>Simpan Buku Aktivitas Rumah</span>
            </button>
          </form>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- TAB 3: FEED TEMAN SATU KELAS -->
      <!-- ========================================================================= -->
      <section v-if="activeTab === 'feed'" class="space-y-3">
        
        <!-- STATS CARD -->
        <div class="grid grid-cols-3 gap-2">
          <div class="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs text-center">
            <span class="text-[10px] text-slate-500 uppercase font-semibold">Setoran</span>
            <p class="text-base font-extrabold text-emerald-600 mt-0.5">
              {{ feedStats.sudah_setoran }} / {{ feedStats.total_students }}
            </p>
          </div>
          <div class="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs text-center">
            <span class="text-[10px] text-slate-500 uppercase font-semibold">Aktivitas</span>
            <p class="text-base font-extrabold text-sky-600 mt-0.5">
              {{ feedStats.sudah_aktivitas_rumah }} / {{ feedStats.total_students }}
            </p>
          </div>
          <div class="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs text-center">
            <span class="text-[10px] text-slate-500 uppercase font-semibold">Wazifah</span>
            <p class="text-base font-extrabold text-indigo-600 mt-0.5">
              {{ feedStats.sudah_wazifah }} / {{ feedStats.total_students }}
            </p>
          </div>
        </div>

        <!-- LIST TEMAN SEKELAS -->
        <div v-if="feedList.length === 0" class="bg-white rounded-2xl p-8 text-center border border-slate-200/80 shadow-xs text-slate-400">
          <i class="bx bx-news text-3xl text-slate-300 mb-1"></i>
          <p class="text-xs font-bold text-slate-700">Belum Ada Aktivitas Hari Ini</p>
          <p class="text-[11px] text-slate-400 mt-0.5">Siswa yang belum memiliki setoran, nilai, atau aktivitas tidak ditampilkan pada feed.</p>
        </div>

        <div v-else class="space-y-3">
          <div 
            v-for="item in feedList" 
            :key="item.id" 
            class="bg-white border rounded-2xl p-3.5 shadow-xs space-y-2.5 transition"
            :class="item.is_my_child ? 'border-emerald-300 ring-2 ring-emerald-500/10 bg-emerald-50/10' : 'border-slate-200/80'"
          >
            <!-- Header Siswa -->
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <div 
                  class="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs text-white shadow-xs"
                  :class="item.is_my_child ? 'bg-emerald-600' : 'bg-slate-400'"
                >
                  {{ item.nama.charAt(0) }}
                </div>
                <div>
                  <div class="flex items-center gap-1.5">
                    <p class="font-bold text-xs text-slate-900 leading-tight">{{ item.nama }}</p>
                    <span v-if="item.is_my_child" class="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.2 rounded-md">
                      Ananda
                    </span>
                  </div>
                  <p class="text-[10px] text-slate-400">NIS: {{ item.nis || '-' }}</p>
                </div>
              </div>
            </div>

            <!-- Setoran Sekolah -->
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div class="flex items-center justify-between mb-0.5">
                <span class="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Setoran Hari Ini</span>
                <span 
                  v-if="item.today_monitoring && item.today_monitoring.status_kehadiran === 'absen'" 
                  class="text-[9px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-700"
                >
                  Absen
                </span>
                <span 
                  v-else-if="item.today_monitoring" 
                  class="text-[9px] font-bold px-1.5 py-0.2 rounded"
                  :class="item.today_monitoring.status_kelancaran === 'lancar' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'"
                >
                  {{ item.today_monitoring.status_kelancaran === 'lancar' ? 'Lancar' : 'Ulangi' }}
                </span>
              </div>

              <div v-if="item.today_monitoring && item.today_monitoring.status_kehadiran === 'absen'">
                <p class="text-xs font-semibold text-rose-700">
                  Tidak hadir / Absen di halaqoh
                </p>
                <div class="flex items-center justify-between text-[10px] text-slate-500 mt-0.5">
                  <span v-if="item.today_monitoring.musrif?.nama">Dicatat: {{ item.today_monitoring.musrif.nama }}</span>
                </div>
              </div>
              <div v-else-if="item.today_monitoring">
                <p class="text-xs font-semibold text-slate-800">
                  {{ formatMateri(item.today_monitoring) }}
                </p>
                <div class="flex items-center justify-between text-[10px] text-slate-500 mt-0.5">
                  <span>Predikat: <b>{{ formatTaqdir(item.today_monitoring.taqdir) }}</b></span>
                  <span v-if="item.today_monitoring.musrif?.nama">Oleh: {{ item.today_monitoring.musrif.nama }}</span>
                </div>
              </div>
              <div v-else class="text-xs text-slate-400 italic">
                Belum ada setoran hari ini
              </div>
            </div>

            <!-- Aktivitas Rumah & Wazifah Badges -->
            <div class="grid grid-cols-2 gap-2 text-xs">
              <!-- Sholat & Buku -->
              <div class="p-2 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-1.5">
                <i class="bx bx-home-alt text-sm text-sky-600"></i>
                <div class="truncate">
                  <span class="text-[9px] text-slate-400 block leading-none">Aktivitas Rumah</span>
                  <span v-if="item.today_aktivitas_rumah" class="font-semibold text-slate-700 text-[11px]">
                    {{ item.today_aktivitas_rumah.total_sholat }}/5 Sholat | {{ item.today_aktivitas_rumah.total_halaman_buku }} Hal
                  </span>
                  <span v-else class="text-slate-400 italic text-[10px]">Belum diisi</span>
                </div>
              </div>

              <!-- Wazifah -->
              <div class="p-2 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-1.5">
                <i class="bx bx-book-bookmark text-sm text-indigo-600"></i>
                <div class="truncate">
                  <span class="text-[9px] text-slate-400 block leading-none">Tugas Wazifah</span>
                  <span v-if="item.today_wazifah" class="font-semibold text-[11px]" :class="item.today_wazifah.status_selesai ? 'text-emerald-600' : 'text-amber-600'">
                    {{ item.today_wazifah.status_selesai ? 'Selesai' : 'Belum selesai' }}
                  </span>
                  <span v-else class="text-slate-400 italic text-[10px]">Tidak ada tugas</span>
                </div>
              </div>
            </div>

            <!-- Catatan Orang Tua / Wali jika ada -->
            <div v-if="item.today_aktivitas_rumah?.catatan_wali || item.today_wazifah?.catatan_wali" class="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/60 text-amber-900 text-xs flex items-start gap-2">
              <i class="bx bx-message-detail text-sm text-amber-600 mt-0.5 shrink-0"></i>
              <div class="flex-1 min-w-0">
                <span class="text-[9px] font-bold uppercase tracking-wider text-amber-800 block">Pesan Orang Tua</span>
                <p class="text-[11px] italic text-amber-950 mt-0.5">
                  "{{ item.today_wazifah?.catatan_wali || item.today_aktivitas_rumah?.catatan_wali }}"
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- TAB 4: RANGKING KELAS -->
      <!-- ========================================================================= -->
      <section v-if="activeTab === 'rankings'" class="space-y-4">
        
        <!-- PERIODE SWITCHER -->
        <div class="flex items-center justify-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button 
            @click="switchPeriode('harian')" 
            class="flex-1 py-1.5 rounded-lg transition active:scale-95 cursor-pointer"
            :class="periode === 'harian' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'"
          >
            Harian
          </button>
          <button 
            @click="switchPeriode('mingguan')" 
            class="flex-1 py-1.5 rounded-lg transition active:scale-95 cursor-pointer"
            :class="periode === 'mingguan' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'"
          >
            Mingguan
          </button>
          <button 
            @click="switchPeriode('bulanan')" 
            class="flex-1 py-1.5 rounded-lg transition active:scale-95 cursor-pointer"
            :class="periode === 'bulanan' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'"
          >
            Bulanan
          </button>
        </div>

        <!-- PODIUM TOP 3 (JIKA ADA DATA) -->
        <div v-if="rankings.length >= 3" class="bg-gradient-to-b from-slate-900 to-slate-800 rounded-2xl p-5 text-white shadow-md relative overflow-hidden">
          <div class="text-center mb-3">
            <span class="text-[10px] uppercase font-bold tracking-widest bg-white/10 px-3 py-1 rounded-full text-slate-300">
              Papan Prestasi Siswa
            </span>
          </div>

          <!-- Podium Grid -->
          <div class="flex items-end justify-center gap-3 pt-2 pb-1">
            
            <!-- JUARA 2 (Perak) -->
            <div class="flex-1 flex flex-col items-center text-center">
              <div class="relative mb-1.5">
                <div class="w-11 h-11 rounded-full border-2 border-slate-300 bg-slate-200 text-slate-800 font-bold flex items-center justify-center text-xs shadow-xs">
                  {{ rankings[1]?.nama?.charAt(0) }}
                </div>
                <span class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-300 text-slate-900 font-black text-[10px] flex items-center justify-center border border-white">
                  2
                </span>
              </div>
              <p class="text-xs font-bold text-white truncate max-w-[85px]">{{ rankings[1]?.nama }}</p>
              <p class="text-[10px] text-slate-300 font-bold">{{ rankings[1]?.total_skor }} Poin</p>
            </div>

            <!-- JUARA 1 (Emas - Tengah Lebih Tinggi) -->
            <div class="flex-1 flex flex-col items-center text-center -translate-y-2">
              <i class="bx bxs-crown text-xl text-amber-300 animate-bounce"></i>
              <div class="relative mb-1.5">
                <div class="w-13 h-13 rounded-full border-2 border-amber-300 bg-amber-400 text-amber-950 font-black flex items-center justify-center text-sm shadow-md">
                  {{ rankings[0]?.nama?.charAt(0) }}
                </div>
                <span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-300 text-amber-950 font-black text-xs flex items-center justify-center border border-white">
                  1
                </span>
              </div>
              <p class="text-xs font-bold text-white truncate max-w-[95px]">{{ rankings[0]?.nama }}</p>
              <p class="text-xs text-amber-300 font-black">{{ rankings[0]?.total_skor }} Poin</p>
            </div>

            <!-- JUARA 3 (Perunggu) -->
            <div class="flex-1 flex flex-col items-center text-center">
              <div class="relative mb-1.5">
                <div class="w-11 h-11 rounded-full border-2 border-amber-600 bg-amber-700 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                  {{ rankings[2]?.nama?.charAt(0) }}
                </div>
                <span class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-600 text-white font-black text-[10px] flex items-center justify-center border border-white">
                  3
                </span>
              </div>
              <p class="text-xs font-bold text-white truncate max-w-[85px]">{{ rankings[2]?.nama }}</p>
              <p class="text-[10px] text-slate-300 font-bold">{{ rankings[2]?.total_skor }} Poin</p>
            </div>

          </div>
        </div>

        <!-- LIST PERINGKAT LENGKAP -->
        <div v-if="rankings.length === 0" class="bg-white rounded-2xl p-8 text-center border border-slate-200/80 shadow-xs text-slate-400">
          <i class="bx bx-trophy text-3xl text-slate-300 mb-1"></i>
          <p class="text-xs font-bold text-slate-700">Belum Ada Perolehan Poin</p>
          <p class="text-[11px] text-slate-400 mt-0.5">Peringkat hanya menampilkan siswa yang memiliki poin pada periode ini.</p>
        </div>

        <div v-else class="space-y-2">
          <div 
            v-for="r in rankings" 
            :key="r.santri_id" 
            class="bg-white border rounded-xl p-3 shadow-xs transition"
            :class="r.is_my_child ? 'border-emerald-300 bg-emerald-50/15 ring-2 ring-emerald-500/10' : 'border-slate-200/80'"
          >
            <div class="flex items-center justify-between">
              
              <div class="flex items-center gap-2.5">
                <!-- Rank Badge -->
                <div 
                  class="w-7 h-7 rounded-lg flex items-center justify-center font-extrabold text-xs"
                  :class="r.rank === 1 ? 'bg-amber-100 text-amber-800' : (r.rank === 2 ? 'bg-slate-200 text-slate-800' : (r.rank === 3 ? 'bg-amber-50 text-amber-900' : 'bg-slate-100 text-slate-600'))"
                >
                  {{ r.rank }}
                </div>

                <div>
                  <div class="flex items-center gap-1.5">
                    <p class="text-xs font-bold text-slate-900 leading-tight">{{ r.nama }}</p>
                    <span v-if="r.is_my_child" class="bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded">
                      Ananda
                    </span>
                  </div>
                  <p class="text-[10px] text-slate-400">
                    Quran: {{ r.skor_setoran }}p • Buku: {{ r.skor_buku }}p • Sholat: {{ r.skor_sholat }}p
                  </p>
                </div>
              </div>

              <!-- Total Poin -->
              <div class="text-right">
                <p class="text-sm font-extrabold text-emerald-600">{{ r.total_skor }}</p>
                <p class="text-[9px] text-slate-400 font-semibold uppercase">Poin</p>
              </div>

            </div>
          </div>
        </div>

      </section>

    </main>

    <!-- STUDENT SELECTOR DRAWER -->
    <StudentSelector
      :show="showStudentModal"
      :students="students"
      :selected="currentStudent"
      @close="showStudentModal = false"
      @select="selectStudent"
    />

    <!-- FLOATING STATIC AI VOICE BUTTON & STATUS (POJOK KANAN BAWAH) -->
    <div class="fixed bottom-20 right-4 sm:right-[calc(50vw-215px+1rem)] z-40 flex flex-col items-end gap-2 max-w-[90vw] sm:max-w-xs pointer-events-none">
      
      <!-- FLOATING LIVE TRANSCRIPT & SILENCE DETECTOR CARD -->
      <transition 
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="transform scale-90 opacity-0 translate-y-3"
        enter-to-class="transform scale-100 opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="transform scale-100 opacity-100 translate-y-0"
        leave-to-class="transform scale-90 opacity-0 translate-y-3"
      >
        <div 
          v-if="isListening || processingAi"
          class="pointer-events-auto bg-slate-900/95 backdrop-blur-md text-white p-3 rounded-2xl shadow-2xl border border-slate-700 flex flex-col gap-2 w-72 sm:w-80"
        >
          <!-- Status Header -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span v-if="isListening" class="relative flex h-2.5 w-2.5">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
              </span>
              <i v-else class="bx bx-loader-alt animate-spin text-amber-400 text-sm"></i>

              <span class="text-xs font-bold" :class="isListening ? 'text-rose-400' : 'text-amber-400'">
                {{ isListening ? 'Mendengarkan... Silakan Bicara' : 'AI Asisten Memproses...' }}
              </span>
            </div>

            <!-- Cancel Button -->
            <button 
              type="button" 
              @click="cancelVoiceRecording"
              class="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center text-sm transition cursor-pointer"
              title="Batalkan Perekaman"
            >
              <i class="bx bx-x"></i>
            </button>
          </div>

          <!-- Transcript Live Box -->
          <div class="bg-white/10 rounded-xl p-2.5 min-h-[44px] max-h-24 overflow-y-auto flex items-center">
            <p v-if="voiceTranscript" class="text-xs text-emerald-300 leading-relaxed font-medium">
              "{{ voiceTranscript }}"
            </p>
            <p v-else class="text-[11px] text-slate-400 italic">
              Katakan misalnya: "Hari ini tidak sholat subuh, bantu cuci piring, main hp 2 jam..."
            </p>
          </div>

          <!-- Petunjuk Auto-Process Saat Diam -->
          <div class="flex items-center justify-between text-[10px] text-slate-300 pt-0.5">
            <span class="flex items-center gap-1">
              <i class="bx bx-magic-wand text-amber-300"></i>
              <span>Otomatis simpan saat hening</span>
            </span>
            <span v-if="isListening && voiceTranscript" class="text-emerald-400 font-semibold animate-pulse">
              ● Merekam...
            </span>
          </div>
        </div>
      </transition>

      <!-- TOMBOL STATIS AI UTAMA (FLOATING ACTION BUTTON) -->
      <button
        type="button"
        @click="startVoiceRecordingDirectly"
        :disabled="processingAi"
        class="pointer-events-auto group relative flex items-center justify-center rounded-full transition-all duration-300 active:scale-95 shadow-xl focus:outline-none cursor-pointer"
        :class="[
          isListening 
            ? 'w-14 h-14 bg-rose-600 shadow-rose-600/40 ring-4 ring-rose-400/40' 
            : processingAi 
              ? 'w-13 h-13 bg-slate-800 shadow-slate-800/40' 
              : 'w-13 h-13 bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/30 hover:scale-105'
        ]"
        title="Bicara untuk Input Aktivitas Harian dengan AI"
      >
        <!-- Gelombang Ripple Animasi Saat Merekam -->
        <span v-if="isListening" class="absolute inset-0 rounded-full bg-rose-500/30 animate-ping"></span>

        <!-- Badge 'AI' Kecil di Sudut Atas -->
        <span 
          v-if="!isListening && !processingAi" 
          class="absolute -top-1 -right-1 bg-amber-400 text-amber-950 font-black text-[9px] px-1.5 py-0.2 rounded-full shadow-xs border-2 border-white"
        >
          AI
        </span>

        <!-- Icon Mikrofon / Loading / Stop -->
        <i v-if="processingAi" class="bx bx-loader-alt animate-spin text-xl text-white"></i>
        <i v-else-if="isListening" class="bx bxs-microphone text-2xl text-white animate-pulse"></i>
        <i v-else class="bx bxs-microphone text-xl text-white group-hover:scale-110 transition-transform"></i>
      </button>

    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api/axios'
import Swal from 'sweetalert2'
import StudentSelector from '../components/StudentSelector.vue'
import AudioPlayer from '../components/AudioPlayer.vue'
import AudioRecorder from '../components/AudioRecorder.vue'

const router = useRouter()

// State
const activeTab = ref('wazifah') // 'wazifah' | 'aktivitas' | 'feed' | 'rankings'
const wazifahSubTab = ref('tugas') // 'tugas' | 'progress' | 'rankings'
const loading = ref(true)
const savingWazifah = ref(false)
const savingAktivitas = ref(false)
const recordedWazifahAudio = ref(null)
const isUploadingAudio = ref(false)

const students = ref([])
const currentStudent = ref(null)
const showStudentModal = ref(false)

const selectedTanggal = ref(new Date().toISOString().split('T')[0])
const surahs = ref([])

// Voice AI Assistant State
const isListening = ref(false)
const voiceTranscript = ref('')
const processingAi = ref(false)
const recognitionSupported = ref(false)
let recognition = null

// Tab Wazifah & Monitoring Data
const monitoring = ref(null)
const lastMonitoring = ref(null)
const wazifah = ref(null)
const progressCapaian = ref(null)

const isPraTilawah = computed(() => {
  if (monitoring.value?.jenis_setoran === 'pratilawah') return true
  const lvl = Number(currentStudent.value?.grade?.level)
  return lvl === 1 || lvl === 2
})

const getInitials = (nama) => {
  if (!nama) return 'ST'
  const parts = nama.trim().split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return nama.substring(0, 2).toUpperCase()
}

const switchWazifahSubTab = (sub) => {
  wazifahSubTab.value = sub
  if (sub === 'progress' || sub === 'rankings') {
    loadFeedAndRankings()
  }
}

const wazifahForm = ref({
  wazifah_id: null,
  status_selesai: false,
  realisasi_surah_id: null,
  realisasi_ayat_mulai: null,
  realisasi_ayat_selesai: null,
  realisasi_halaman: null,
  catatan_wali: '',
  audio_catatan_wali: null,
})

// Tab Aktivitas Data
const sholatList = [
  { key: 'sholat_subuh', label: 'Subuh', icon: 'bx bx-circle' },
  { key: 'sholat_dzuhur', label: 'Dzuhur', icon: 'bx bx-sun' },
  { key: 'sholat_ashar', label: 'Ashar', icon: 'bx bx-cloud-sun' },
  { key: 'sholat_maghrib', label: 'Maghrib', icon: 'bx bx-moon' },
  { key: 'sholat_isya', label: 'Isya', icon: 'bx bx-planet' },
]

const aktivitasForm = ref({
  sholat_subuh: false,
  sholat_dzuhur: false,
  sholat_ashar: false,
  sholat_maghrib: false,
  sholat_isya: false,
  buku_dibaca: [],
  kegiatan_bantu_ortu: '',
  main_gadget: false,
  gadget_keterangan: '',
  nama_wali: '',
  catatan_wali: '',
  paraf_wali_at: null,
})

// Tab Feed & Ranking Data
const periode = ref('mingguan')
const feedList = ref([])
const feedStats = ref({ total_students: 0, sudah_setoran: 0, sudah_aktivitas_rumah: 0, sudah_wazifah: 0 })
const rankings = ref([])

// Computed
const activeGradeLabel = computed(() => {
  if (currentStudent.value?.grade) {
    const g = currentStudent.value.grade
    return `Kelas ${g.level} ${g.label} - ${g.laqob}`
  }
  return 'Akademik'
})

const totalSholatCount = computed(() => {
  let count = 0
  if (aktivitasForm.value.sholat_subuh) count++
  if (aktivitasForm.value.sholat_dzuhur) count++
  if (aktivitasForm.value.sholat_ashar) count++
  if (aktivitasForm.value.sholat_maghrib) count++
  if (aktivitasForm.value.sholat_isya) count++
  return count
})

const calculatedTotalHalaman = computed(() => {
  let total = 0
  for (const b of aktivitasForm.value.buku_dibaca) {
    if (b.total_halaman && !isNaN(b.total_halaman)) {
      total += Number(b.total_halaman)
    } else if (b.halaman_mulai && b.halaman_selesai) {
      const diff = Number(b.halaman_selesai) - Number(b.halaman_mulai) + 1
      total += Math.max(0, diff)
    }
  }
  return total
})

// Methods
const changeTab = (tab) => {
  if (tab === 'rankings') {
    activeTab.value = 'wazifah'
    wazifahSubTab.value = 'rankings'
    loadFeedAndRankings()
    return
  }
  activeTab.value = tab
  if (tab === 'feed') {
    loadFeedAndRankings()
  }
}

const switchPeriode = (p) => {
  periode.value = p
  loadFeedAndRankings(p)
}

const addBuku = () => {
  aktivitasForm.value.buku_dibaca.push({
    nama_mapel: '',
    halaman_mulai: 1,
    halaman_selesai: 1,
    keterangan: ''
  })
}

const removeBuku = (index) => {
  aktivitasForm.value.buku_dibaca.splice(index, 1)
}

const selectStudent = (student) => {
  currentStudent.value = student
  loadSummary()
  loadFeedAndRankings()
}

// Fetch Initial Data
const loadSurahs = async () => {
  try {
    const res = await api.post('/akademik/surahs')
    if (res.data?.status === 'success') {
      surahs.value = res.data.surahs || []
    }
  } catch (e) {
    console.error('Failed to load surahs:', e)
  }
}

const loadSummary = async () => {
  try {
    loading.value = true
    const res = await api.post('/akademik/summary', {
      student: currentStudent.value?.kode,
      tanggal: selectedTanggal.value,
    })

    if (res.data?.status === 'success') {
      const d = res.data
      if (!currentStudent.value && d.student) {
        currentStudent.value = d.student
      }
      monitoring.value = d.monitoring || d.last_monitoring
      lastMonitoring.value = d.last_monitoring
      wazifah.value = d.wazifah

      // Reset & populate wazifah form
      if (d.wazifah) {
        wazifahForm.value = {
          wazifah_id: d.wazifah.id,
          status_selesai: !!d.wazifah.status_selesai,
          realisasi_surah_id: d.wazifah.realisasi_surah_id || d.wazifah.target_surah_id,
          realisasi_ayat_mulai: d.wazifah.realisasi_ayat_mulai || d.wazifah.target_ayat_mulai,
          realisasi_ayat_selesai: d.wazifah.realisasi_ayat_selesai || d.wazifah.target_ayat_selesai,
          realisasi_halaman: d.wazifah.realisasi_halaman || d.wazifah.target_halaman,
          catatan_wali: d.wazifah.catatan_wali || '',
          audio_catatan_wali: d.wazifah.audio_catatan_wali || null,
        }
        recordedWazifahAudio.value = null
      }

      // Populate aktivitas rumah form
      if (d.aktivitas_rumah) {
        const ar = d.aktivitas_rumah
        aktivitasForm.value = {
          sholat_subuh: !!ar.sholat_subuh,
          sholat_dzuhur: !!ar.sholat_dzuhur,
          sholat_ashar: !!ar.sholat_ashar,
          sholat_maghrib: !!ar.sholat_maghrib,
          sholat_isya: !!ar.sholat_isya,
          buku_dibaca: Array.isArray(ar.buku_dibaca) ? ar.buku_dibaca : [],
          kegiatan_bantu_ortu: ar.kegiatan_bantu_ortu || '',
          main_gadget: !!ar.main_gadget,
          gadget_keterangan: ar.gadget_keterangan || '',
          nama_wali: ar.nama_wali || '',
          catatan_wali: ar.catatan_wali || '',
          paraf_wali_at: ar.paraf_wali_at || null,
        }
      } else {
        aktivitasForm.value = {
          sholat_subuh: false,
          sholat_dzuhur: false,
          sholat_ashar: false,
          sholat_maghrib: false,
          sholat_isya: false,
          buku_dibaca: [],
          kegiatan_bantu_ortu: '',
          main_gadget: false,
          gadget_keterangan: '',
          nama_wali: '',
          catatan_wali: '',
          paraf_wali_at: null,
        }
      }
    }
  } catch (e) {
    console.error('Failed to load akademik summary:', e)
  } finally {
    loading.value = false
  }
}

const loadFeedAndRankings = async (p = null) => {
  if (p) periode.value = p
  try {
    const res = await api.post('/akademik/feed', {
      student: currentStudent.value?.kode,
      periode: periode.value,
    })

    if (res.data?.status === 'success') {
      const rawFeed = res.data.feed || []
      feedList.value = rawFeed.filter(item => {
        return !!item.today_monitoring || !!item.today_aktivitas_rumah || !!(item.today_wazifah && (item.today_wazifah.status_selesai || item.today_wazifah.catatan_wali))
      })
      feedStats.value = res.data.stats || feedStats.value

      const rawRankings = res.data.rankings || []
      rankings.value = rawRankings.filter(r => (Number(r.total_skor) || 0) > 0)
      progressCapaian.value = res.data.progress_capaian || null
    }
  } catch (e) {
    console.error('Failed to load feed & rankings:', e)
  }
}

const submitWazifah = async () => {
  try {
    savingWazifah.value = true

    // Jika ada rekaman suara audio baru, upload ke S3 terlebih dahulu
    if (recordedWazifahAudio.value) {
      isUploadingAudio.value = true
      try {
        const formData = new FormData()
        formData.append('audio', recordedWazifahAudio.value, `wazifah_${wazifahForm.value.wazifah_id}_${Date.now()}.webm`)
        const uploadRes = await api.post('/akademik/audio/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        if (uploadRes.data?.url) {
          wazifahForm.value.audio_catatan_wali = uploadRes.data.url
        }
      } catch (uploadErr) {
        console.error('Audio upload error:', uploadErr)
        Swal.fire({
          icon: 'error',
          title: 'Gagal Upload Audio',
          text: 'Gagal mengunggah catatan suara ke storage S3. Mohon coba lagi.',
          confirmButtonColor: '#065f46'
        })
        savingWazifah.value = false
        isUploadingAudio.value = false
        return
      } finally {
        isUploadingAudio.value = false
      }
    }

    const res = await api.post('/akademik/wazifah/simpan', wazifahForm.value)
    if (res.data?.status === 'success') {
      wazifah.value = res.data.wazifah
      recordedWazifahAudio.value = null
      Swal.fire({
        icon: 'success',
        title: 'Berhasil!',
        text: 'Konfirmasi tugas wazifah telah disimpan.',
        timer: 2000,
        showConfirmButton: false,
      })
    }
  } catch (e) {
    Swal.fire({
      icon: 'error',
      title: 'Gagal',
      text: e.response?.data?.message || 'Gagal menyimpan konfirmasi wazifah.',
    })
  } finally {
    savingWazifah.value = false
  }
}

const submitAktivitasRumah = async () => {
  try {
    savingAktivitas.value = true
    const payload = {
      ...aktivitasForm.value,
      student: currentStudent.value?.kode,
      tanggal: selectedTanggal.value,
    }
    const res = await api.post('/akademik/aktivitas-rumah/simpan', payload)
    if (res.data?.status === 'success') {
      aktivitasForm.value.paraf_wali_at = res.data.aktivitas_rumah?.paraf_wali_at
      Swal.fire({
        icon: 'success',
        title: 'Alhamdulillah!',
        text: 'Buku Aktivitas di Rumah berhasil disimpan.',
        timer: 2000,
        showConfirmButton: false,
      })
    }
  } catch (e) {
    Swal.fire({
      icon: 'error',
      title: 'Gagal',
      text: e.response?.data?.message || 'Gagal menyimpan aktivitas rumah.',
    })
  } finally {
    savingAktivitas.value = false
  }
}

// Fetch list of students from dashboard
const fetchStudents = async () => {
  try {
    const res = await api.post('/dashBoard')
    if (res.data?.students && res.data.students.length > 0) {
      students.value = res.data.students
      currentStudent.value = res.data.students[0]
    }
  } catch (e) {
    console.error('Failed to fetch students:', e)
  }
}

// Helpers
const formatDate = (d) => {
  if (!d) return '-'
  try {
    const options = { day: 'numeric', month: 'short', year: 'numeric' }
    return new Date(d).toLocaleDateString('id-ID', options)
  } catch (e) {
    return d
  }
}

const formatDateTime = (d) => {
  if (!d) return '-'
  try {
    const options = { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }
    return new Date(d).toLocaleDateString('id-ID', options)
  } catch (e) {
    return d
  }
}

const formatMateri = (m) => {
  if (!m) return '-'
  if (m.status_kehadiran === 'absen') {
    return 'Absen di Halaqoh'
  }
  if (m.jenis_setoran === 'pratilawah') {
    return `Pra-Tilawah Hal. ${m.halaman || '-'}`
  }
  if (!m.ziyadah_surah_id && !m.murajaah_surah_id && !m.halaman) {
    return '-'
  }
  const surahName = m.ziyadah_surah?.nama_latin || m.murajaah_surah?.nama_latin || 'Surah'
  const mulai = m.ziyadah_ayat_mulai || m.murajaah_ayat_mulai || 1
  const selesai = m.ziyadah_ayat_selesai || m.murajaah_ayat_selesai || mulai
  const jenis = m.jenis_setoran === 'ziyadah' ? 'Ziyadah' : 'Murajaah'
  return `${jenis}: QS. ${surahName} : Ayat ${mulai} - ${selesai}`
}

const formatTaqdir = (t) => {
  if (!t) return '-'
  const lower = t.toLowerCase()
  if (lower === 'mumtaz') return 'Mumtaz (Sangat Baik)'
  if (lower === '9') return 'Nilai 9 (Amat Baik)'
  if (lower === '8') return 'Nilai 8 (Baik)'
  if (lower === '7') return 'Nilai 7 (Cukup)'
  if (lower === 'u') return 'Perlu Diulang'
  return t
}

// ==========================================
// VOICE AI ASSISTANT FUNCTIONS
// ==========================================
let silenceTimer = null
const SILENCE_DURATION_MS = 1500

const initSpeechRecognition = () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (SpeechRecognition) {
    recognitionSupported.value = true
    try {
      recognition = new SpeechRecognition()
      recognition.lang = 'id-ID'
      recognition.continuous = true
      recognition.interimResults = true

      recognition.onresult = (event) => {
        let text = ''

        if (event.results && event.results.length > 0) {
          const totalResults = event.results.length
          const lastText = event.results[totalResults - 1][0]?.transcript?.trim() || ''

          let isAndroidCumulative = false
          if (totalResults > 1) {
            const firstText = event.results[0][0]?.transcript?.trim().toLowerCase() || ''
            if (firstText.length >= 2 && lastText.toLowerCase().startsWith(firstText)) {
              isAndroidCumulative = true
            }
          }

          if (isAndroidCumulative) {
            text = lastText
          } else {
            let parts = []
            for (let i = 0; i < totalResults; ++i) {
              const part = event.results[i][0]?.transcript?.trim() || ''
              if (!part) continue

              if (parts.length > 0 && parts[parts.length - 1].toLowerCase() === part.toLowerCase()) {
                continue
              }

              const joined = parts.join(' ').toLowerCase()
              if (joined.length > 0 && part.toLowerCase().startsWith(joined)) {
                parts = [part]
              } else {
                parts.push(part)
              }
            }
            text = parts.join(' ').trim()
          }
        }

        if (text) {
          voiceTranscript.value = text

          if (silenceTimer) {
            clearTimeout(silenceTimer)
          }

          if (voiceTranscript.value.trim().length >= 4) {
            silenceTimer = setTimeout(() => {
              if (isListening.value && !processingAi.value) {
                stopAndProcessVoiceAi()
              }
            }, SILENCE_DURATION_MS)
          }
        }
      }

      recognition.onerror = (event) => {
        if (event.error !== 'no-speech') {
          if (silenceTimer) clearTimeout(silenceTimer)
          isListening.value = false
        }
      }

      recognition.onend = () => {
        if (isListening.value && !processingAi.value) {
          if (voiceTranscript.value.trim().length >= 4) {
            stopAndProcessVoiceAi()
          } else {
            isListening.value = false
          }
        }
      }
    } catch (e) {
      console.warn('Failed to init speech recognition:', e)
      recognitionSupported.value = false
    }
  } else {
    recognitionSupported.value = false
  }
}

const startVoiceRecordingDirectly = () => {
  if (processingAi.value) return

  if (isListening.value) {
    if (voiceTranscript.value.trim().length >= 3) {
      stopAndProcessVoiceAi()
    } else {
      cancelVoiceRecording()
    }
    return
  }

  if (activeTab.value !== 'aktivitas') {
    activeTab.value = 'aktivitas'
  }

  if (!recognition) {
    initSpeechRecognition()
  }

  if (!recognitionSupported.value) {
    Swal.fire({
      icon: 'info',
      title: 'Perekaman Suara Tidak Didukung',
      text: 'Browser ini tidak mendukung Speech Recognition Web. Disarankan menggunakan Google Chrome di Android/PC atau mengisi secara manual.',
      confirmButtonColor: '#0f172a',
    })
    return
  }

  voiceTranscript.value = ''
  if (silenceTimer) clearTimeout(silenceTimer)

  try {
    recognition.start()
    isListening.value = true
  } catch (err) {
    try {
      recognition.stop()
      setTimeout(() => {
        recognition.start()
        isListening.value = true
      }, 200)
    } catch (e) {
      isListening.value = false
    }
  }
}

const cancelVoiceRecording = () => {
  if (silenceTimer) clearTimeout(silenceTimer)
  if (isListening.value && recognition) {
    try { recognition.stop() } catch (e) {}
  }
  isListening.value = false
  voiceTranscript.value = ''
}

const stopAndProcessVoiceAi = async () => {
  if (silenceTimer) clearTimeout(silenceTimer)
  if (isListening.value && recognition) {
    try { recognition.stop() } catch (e) {}
  }
  isListening.value = false

  const promptText = voiceTranscript.value.trim()
  if (!promptText || promptText.length < 3) {
    return
  }

  try {
    processingAi.value = true

    const currentFormData = {
      sholat_subuh: !!aktivitasForm.value.sholat_subuh,
      sholat_dzuhur: !!aktivitasForm.value.sholat_dzuhur,
      sholat_ashar: !!aktivitasForm.value.sholat_ashar,
      sholat_maghrib: !!aktivitasForm.value.sholat_maghrib,
      sholat_isya: !!aktivitasForm.value.sholat_isya,
      buku_dibaca: Array.isArray(aktivitasForm.value.buku_dibaca) ? aktivitasForm.value.buku_dibaca : [],
      kegiatan_bantu_ortu: aktivitasForm.value.kegiatan_bantu_ortu || '',
      main_gadget: !!aktivitasForm.value.main_gadget,
      gadget_keterangan: aktivitasForm.value.gadget_keterangan || '',
      catatan_wali: aktivitasForm.value.catatan_wali || '',
    }

    const res = await api.post('/akademik/ai/parse-aktivitas', {
      prompt: promptText,
      current_data: currentFormData,
    })

    if (res.data?.status === 'success' && res.data.data) {
      const d = res.data.data

      aktivitasForm.value.sholat_subuh = !!d.sholat_subuh
      aktivitasForm.value.sholat_dzuhur = !!d.sholat_dzuhur
      aktivitasForm.value.sholat_ashar = !!d.sholat_ashar
      aktivitasForm.value.sholat_maghrib = !!d.sholat_maghrib
      aktivitasForm.value.sholat_isya = !!d.sholat_isya

      if (Array.isArray(d.buku_dibaca)) {
        aktivitasForm.value.buku_dibaca = d.buku_dibaca.map(b => ({
          nama_mapel: b.nama_mapel || '',
          halaman_mulai: b.halaman_mulai || 1,
          halaman_selesai: b.halaman_selesai || (b.halaman_mulai || 1),
          total_halaman: b.total_halaman || (b.halaman_selesai && b.halaman_mulai ? Math.max(1, b.halaman_selesai - b.halaman_mulai + 1) : 1),
        }))
      }

      aktivitasForm.value.kegiatan_bantu_ortu = d.kegiatan_bantu_ortu || ''
      aktivitasForm.value.main_gadget = !!d.main_gadget
      aktivitasForm.value.gadget_keterangan = d.gadget_keterangan || ''
      aktivitasForm.value.catatan_wali = d.catatan_wali || ''

      const formEl = document.querySelector('form')
      if (formEl) {
        formEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    } else {
      throw new Error(res.data?.message || 'Gagal mengekstrak data dari AI.')
    }
  } catch (err) {
    console.error('Error processing AI voice:', err)
    Swal.fire({
      icon: 'error',
      title: 'Gagal Memproses AI',
      text: err.response?.data?.message || err.message || 'Terjadi gangguan saat memproses suara dengan Google Gemini AI.',
      confirmButtonColor: '#0f172a',
    })
  } finally {
    processingAi.value = false
    voiceTranscript.value = ''
  }
}

onMounted(async () => {
  initSpeechRecognition()
  await fetchStudents()
  await loadSurahs()
  await loadSummary()
  await loadFeedAndRankings()
})
</script>

<style scoped>
</style>
