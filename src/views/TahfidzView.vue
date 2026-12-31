<template>
  <div class="relative flex min-h-screen w-full max-w-[430px] mx-auto flex-col bg-[#f8f9fc] overflow-x-hidden pb-28 text-slate-800">
    
    <!-- HEADER PORTAL SISWA (KONSISTEN PERSIS SEPERTI DI /home) -->
    <header class="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-[0_1px_8px_rgba(0,0,0,0.03)]">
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
            <i class="bx bx-bell text-[21px]" :class="{ 'shake-bell text-rose-600': isRinging }"></i>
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

    <!-- LOADING SKELETON -->
    <div v-if="loading" class="p-4 space-y-3">
      <div class="h-44 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
      <div class="h-12 bg-white border border-slate-100 rounded-xl animate-pulse"></div>
      <div class="h-48 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
    </div>

    <!-- MAIN CONTENT AREA -->
    <main v-else class="flex flex-col relative w-full pt-3 pb-8 px-4 space-y-3.5">
      
      <!-- ========================================================================= -->
      <!-- 1. PALING ATAS: SISWA & MUSYRIF IDENTITY BANNER -->
      <!-- ========================================================================= -->
      <section class="bg-gradient-to-br from-emerald-800 via-emerald-900 to-slate-900 text-white rounded-2xl p-4 shadow-sm space-y-3 relative overflow-hidden">
        <div class="flex items-center justify-between gap-2">
          <span class="bg-white/15 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-[10px] font-semibold text-emerald-100">
            {{ activeGradeLabel }}
          </span>
          <!-- Nama Halaqoh Anak (atau '-' jika belum ada) -->
          <span class="inline-flex items-center gap-1.5 bg-white text-emerald-950 text-[10px] px-2.5 py-0.5 rounded-full font-bold shadow-xs">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            {{ studentHalaqohName }}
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
              <span class="text-[9px] text-emerald-200 block truncate">Target Tugas Hari Ini</span>
              <span class="font-bold text-white text-[11px] truncate block">
                {{ wazifah ? (wazifah.target_halaman ? 'Hal. ' + wazifah.target_halaman : (wazifah.target_surah?.nama_latin || 'Target Sesuai Arahan')) : 'Belum Ada Tugas' }}
              </span>
            </div>
          </div>
          <div class="bg-white/10 backdrop-blur-xs rounded-xl p-2 flex items-center gap-2">
            <i class="bx text-lg flex-shrink-0" :class="monitoring?.status_kehadiran === 'absen' ? 'bx-user-x text-rose-300' : 'bx-book-reader text-amber-300'"></i>
            <div class="min-w-0">
              <span class="text-[9px] text-emerald-200 block truncate">Setoran Hari Ini</span>
              <span class="font-bold text-white text-[11px] truncate block">
                {{ monitoring?.status_kehadiran === 'absen' ? 'Absen Hari Ini' : (monitoring?.musrif?.nama ? monitoring.musrif.nama : (monitoring ? 'Sudah Setoran' : 'Belum Ada Setoran')) }}
              </span>
            </div>
          </div>
        </div>

        <!-- TOMBOL PINTAS RIWAYAT & GRAFIK -->
        <div class="pt-2.5 border-t border-white/15 flex items-center justify-between">
          <span class="text-[11px] text-emerald-200 font-medium flex items-center gap-1.5">
            <i class="bx bx-line-chart text-emerald-300"></i>
            <span>Pantau tren &amp; grafik ananda</span>
          </span>
          <button
            @click="router.push('/riwayat-akademik')"
            class="px-3 py-1 rounded-full bg-emerald-400 text-emerald-950 font-bold text-xs shadow-xs hover:bg-emerald-300 active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
          >
            <span>Riwayat</span>
            <i class="bx bx-chevron-right text-base"></i>
          </button>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- 2. DIBAWAH BANNER: SEGMENTED TABS NAVIGATION (SESUAI REFERENSI) -->
      <!-- ========================================================================= -->
      <section>
        <div class="bg-slate-200/80 p-1 rounded-xl flex items-center justify-between gap-1 text-xs font-semibold">
          <button
            @click="activeSubTab = 'tugas'"
            class="flex-1 py-2 px-1 text-center rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
            :class="activeSubTab === 'tugas' ? 'bg-white text-emerald-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'"
          >
            <span>Laporan & Tugas</span>
          </button>

          <button
            @click="switchSubTab('progress')"
            class="flex-1 py-2 px-1 text-center rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
            :class="activeSubTab === 'progress' ? 'bg-white text-emerald-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'"
          >
            <span>Progress Capaian</span>
          </button>

          <button
            @click="switchSubTab('rankings')"
            class="flex-1 py-2 px-1 text-center rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
            :class="activeSubTab === 'rankings' ? 'bg-white text-emerald-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'"
          >
            <span>Peringkat Kelas</span>
          </button>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- 3. KONTEN TAB: SUB-TAB 1: LAPORAN & KONFIRMASI TUGAS -->
      <!-- ========================================================================= -->
      <section v-if="activeSubTab === 'tugas'" class="space-y-3.5">
        
        <!-- CARD 1: SETORAN DI SEKOLAH / STATUS ABSEN -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <span 
              class="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase shadow-xs"
              :class="monitoring?.status_kehadiran === 'absen' ? 'bg-rose-700 text-white' : 'bg-emerald-800 text-white'"
            >
              {{ monitoring?.status_kehadiran === 'absen' ? 'STATUS KEHADIRAN' : judulSetoran }}
            </span>
            <span class="text-[11px] text-slate-400 font-medium">
              {{ monitoring?.tanggal ? formatDate(monitoring.tanggal) : 'Hari Ini' }}
            </span>
          </div>

          <!-- KONDISI 1: JIKA STATUS ABSEN -->
          <template v-if="monitoring && monitoring.status_kehadiran === 'absen'">
            <div class="space-y-2.5">
              <div class="flex items-center gap-2">
                <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                  <i class="bx bx-user-x text-rose-600 text-sm"></i>
                  <span>Absen Hari Ini</span>
                </span>
              </div>

              <div class="bg-rose-50/50 border border-rose-100 rounded-xl p-3 text-xs text-rose-900 leading-relaxed">
                <p>Ananda ditandai <b>tidak hadir / absen</b> pada sesi halaqoh sekolah hari ini, sehingga tidak ada catatan setoran hafalan.</p>
              </div>

              <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Dicatat oleh:</span>
                <span class="font-semibold text-slate-800">{{ monitoring.musrif?.nama || 'Ustadz Pembimbing' }}</span>
              </div>
            </div>
          </template>

          <!-- KONDISI 2: JIKA SUDAH DINILAI (HADIR) -->
          <template v-else-if="monitoring">
            <div>
              <h3 class="text-base font-bold text-slate-900 leading-tight">
                {{ formatMateri(monitoring) }}
              </h3>
            </div>

            <!-- Predikat & Kelancaran Badges (MURNI SESUAI NILAI DARI GURU) -->
            <div class="flex items-center gap-2 flex-wrap">
              <!-- Predikat Nilai Guru: Contoh "Nilai : 8" -->
              <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-100 flex items-center gap-1">
                <i class="bx bx-badge-check text-emerald-700"></i>
                <span>{{ formatTaqdir(monitoring.taqdir) }}</span>
              </span>

              <!-- Status Kelancaran Guru: Contoh "Lancar" -->
              <span 
                v-if="monitoring.status_kelancaran"
                class="px-2.5 py-1 rounded-full text-xs font-semibold border"
                :class="monitoring.status_kelancaran.toLowerCase() === 'lancar' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'"
              >
                {{ formatKelancaran(monitoring.status_kelancaran) }}
              </span>
            </div>

            <!-- Catatan Musyrif (jika ada) -->
            <div v-if="monitoring.catatan || monitoring.ishlah || monitoring.audio_catatan" class="bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs text-slate-700 leading-relaxed space-y-2">
              <div class="font-semibold text-slate-900 flex items-center gap-1 mb-0.5">
                <i class="bx bx-message-rounded-dots text-emerald-700"></i>
                Catatan Ustadz Musyrif:
              </div>
              <p v-if="monitoring.ishlah || monitoring.catatan" class="italic">"{{ monitoring.ishlah || monitoring.catatan }}"</p>
              <AudioPlayer v-if="monitoring.audio_catatan" :src="monitoring.audio_catatan" label="Catatan Suara Guru" />
            </div>

            <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Disimak oleh:</span>
              <span class="font-semibold text-slate-800">{{ monitoring.musrif?.nama || 'Ustadz Pembimbing' }}</span>
            </div>
          </template>

          <template v-else>
            <div class="text-center py-7 text-slate-400 space-y-2">
              <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <i class="bx bx-book-open text-2xl"></i>
              </div>
              <div>
                <h4 class="text-xs font-bold text-slate-700">Belum Ada Setoran Hari Ini</h4>
              </div>
            </div>
          </template>
        </div>

        <!-- CARD 2: TUGAS RUMAH (WAZIFAH / PRA-TILAWAH / TILAWAH JUZIYAH) -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3.5">
          <div class="flex items-center justify-between">
            <span class="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-emerald-800 text-white shadow-xs">
              {{ judulTugasRumah }}
            </span>
            
            <span class="text-[11px] text-slate-400 font-medium">
              {{ wazifah?.tanggal ? formatDate(wazifah.tanggal) : formatDate(new Date()) }}
            </span>
          </div>

          <template v-if="wazifah">
            <!-- TARGET TUGAS DARI GURU -->
            <div class="bg-slate-50 border border-slate-100 rounded-xl p-3.5 space-y-1">
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                TARGET TUGAS DARI GURU:
              </span>
              <h4 class="text-base font-bold text-slate-900">
                {{ formatTargetWazifah }}
              </h4>
              <p v-if="wazifah.instruksi_guru || wazifah.catatan_musrif" class="text-xs text-slate-600 italic">
                "{{ wazifah.instruksi_guru || wazifah.catatan_musrif }}"
              </p>
              <AudioPlayer v-if="wazifah.audio_catatan_musrif" :src="wazifah.audio_catatan_musrif" label="Arahan Suara Guru" compact class="mt-1" />
            </div>

            <!-- STATUS RESPON TUGAS: SELESAI / BELUM (TIDAK) -->
            <div class="space-y-1.5 pt-1">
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
            <div class="space-y-2.5 pt-1">
              <div>
                <label class="text-[11px] font-semibold text-slate-700 block mb-1">Catatan Orang Tua / Wali (Opsional):</label>
                <textarea 
                  v-model="wazifahForm.catatan_wali" 
                  rows="2" 
                  placeholder="Contoh: Ananda lancar membaca mandiri tanpa bantuan..."
                  class="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-emerald-800 focus:bg-white resize-none"
                ></textarea>
              </div>

              <!-- Voice Note Recorder Orang Tua -->
              <AudioRecorder
                :initial-url="wazifahForm.audio_catatan_wali"
                @audio-ready="({ blob, url }) => { recordedWazifahAudio = blob; wazifahForm.audio_catatan_wali = url; }"
                label="Catatan Suara Wali"
              />
            </div>

            <!-- BANNER STATUS PARAF ORANG TUA -->
            <div 
              v-if="wazifah.paraf_wali_at"
              class="bg-emerald-50/70 border border-emerald-100 rounded-xl p-2.5 flex items-center gap-2 text-emerald-900"
            >
              <i class="bx bxs-check-circle text-emerald-700 text-lg flex-shrink-0"></i>
              <span class="text-xs truncate font-medium">
                Sudah diparaf Orang Tua pada: <strong>{{ formatDateTime(wazifah.paraf_wali_at) }}</strong>
              </span>
            </div>

            <!-- TOMBOL AKSI UTAMA -->
            <button 
              @click="submitWazifah" 
              :disabled="savingWazifah || isUploadingAudio"
              class="w-full h-11 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm active:scale-98 transition disabled:opacity-50 cursor-pointer"
            >
              <i v-if="savingWazifah || isUploadingAudio" class="bx bx-loader-alt animate-spin text-base"></i>
              <i v-else class="bx bx-check-circle text-base"></i>
              <span>{{ isUploadingAudio ? 'Mengunggah Audio...' : savingWazifah ? 'Menyimpan...' : 'SIMPAN RESPON TUGAS RUMAH' }}</span>
            </button>
          </template>

          <template v-else>
            <div class="text-center py-7 text-slate-400 space-y-2">
              <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <i class="bx bx-task text-2xl"></i>
              </div>
              <div>
                <h4 class="text-xs font-bold text-slate-700">Belum Ada Tugas Rumah Hari Ini</h4>
                <p class="text-[11px] text-slate-400 mt-0.5 max-w-[280px] mx-auto leading-relaxed">
                  Guru/musyrif belum memberikan target tugas hafalan rumah untuk hari ini.
                </p>
              </div>
            </div>
          </template>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- 4. KONTEN TAB: SUB-TAB 2: PROGRESS CAPAIAN TAHFIDZ -->
      <!-- ========================================================================= -->
      <section v-if="activeSubTab === 'progress'" class="space-y-3.5">
        
        <!-- 4 METRIC STATS -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs space-y-1">
            <div class="flex items-center justify-between text-slate-400">
              <span class="text-[10px] font-bold uppercase tracking-wider">Total Halaman</span>
              <i class="bx bx-book-open text-emerald-700 text-base"></i>
            </div>
            <div class="text-xl font-extrabold text-slate-900">
              {{ progressCapaian?.total_halaman || 0 }} <span class="text-xs font-normal text-slate-500">Hal</span>
            </div>
            <span class="text-[10px] text-emerald-700 font-medium">Akumulasi Periode Ini</span>
          </div>

          <div class="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs space-y-1">
            <div class="flex items-center justify-between text-slate-400">
              <span class="text-[10px] font-bold uppercase tracking-wider">Setoran Masuk</span>
              <i class="bx bx-check-double text-blue-600 text-base"></i>
            </div>
            <div class="text-xl font-extrabold text-slate-900">
              {{ progressCapaian?.total_setoran || 0 }} <span class="text-xs font-normal text-slate-500">Kali</span>
            </div>
            <span class="text-[10px] text-blue-600 font-medium">Tervalidasi Musyrif</span>
          </div>

          <div class="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs space-y-1">
            <div class="flex items-center justify-between text-slate-400">
              <span class="text-[10px] font-bold uppercase tracking-wider">Konsistensi</span>
              <i class="bx bx-flame text-amber-500 text-base"></i>
            </div>
            <div class="text-xl font-extrabold text-slate-900">
              {{ progressCapaian?.streak || 1 }} <span class="text-xs font-normal text-slate-500">Hari</span>
            </div>
            <span class="text-[10px] text-amber-600 font-medium">Streak Rutin</span>
          </div>

          <div class="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs space-y-1">
            <div class="flex items-center justify-between text-slate-400">
              <span class="text-[10px] font-bold uppercase tracking-wider">Tugas Rumah</span>
              <i class="bx bx-home-alt text-purple-600 text-base"></i>
            </div>
            <div class="text-xl font-extrabold text-slate-900">
              {{ progressCapaian?.track_rumah?.count || 0 }} <span class="text-xs font-normal text-slate-500">Tuntas</span>
            </div>
            <span class="text-[10px] text-purple-600 font-medium">Mandiri Bersama Ortu</span>
          </div>
        </div>

        <!-- DUAL TRACK SELESAI PROGRESS (SEKOLAH VS RUMAH) -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <h3 class="text-xs font-bold text-slate-900 uppercase tracking-wider">Dual-Track Monitoring</h3>
          
          <!-- Track Sekolah -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs">
              <span class="text-slate-700 font-semibold flex items-center gap-1.5">
                <i class="bx bx-buildings text-emerald-700"></i> Setoran di Sekolah
              </span>
              <span class="font-bold text-emerald-800">{{ progressCapaian?.track_sekolah?.count || 0 }} Kali</span>
            </div>
            <div class="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div 
                class="h-full bg-emerald-700 rounded-full transition-all duration-500"
                :style="{ width: (progressCapaian?.track_sekolah?.percent || 20) + '%' }"
              ></div>
            </div>
          </div>

          <!-- Track Rumah -->
          <div class="space-y-1.5 pt-1">
            <div class="flex items-center justify-between text-xs">
              <span class="text-slate-700 font-semibold flex items-center gap-1.5">
                <i class="bx bx-home-smile text-amber-600"></i> Latihan di Rumah
              </span>
              <span class="font-bold text-amber-800">{{ progressCapaian?.track_rumah?.count || 0 }} Kali</span>
            </div>
            <div class="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div 
                class="h-full bg-amber-500 rounded-full transition-all duration-500"
                :style="{ width: (progressCapaian?.track_rumah?.percent || 20) + '%' }"
              ></div>
            </div>
          </div>
        </div>

        <!-- TREN BULANAN GRAFIK BAR -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-bold text-slate-900 uppercase tracking-wider">Tren Capaian 4 Bulan Terakhir</h3>
            <span class="text-[10px] text-slate-400 font-medium">Halaman Ziyadah</span>
          </div>

          <div class="grid grid-cols-4 gap-2 pt-4 items-end h-32">
            <div 
              v-for="(item, idx) in (progressCapaian?.tren_bulanan || defaultTrenBulanan)" 
              :key="idx"
              class="flex flex-col items-center gap-1.5 h-full justify-end"
            >
              <span class="text-[10px] font-bold text-slate-700">{{ item.halaman }}h</span>
              <div 
                class="w-full rounded-t-lg transition-all duration-500"
                :class="item.is_current ? 'bg-emerald-800' : 'bg-slate-200'"
                :style="{ height: Math.max(15, Math.min(100, item.halaman * 12)) + '%' }"
              ></div>
              <span 
                class="text-[10px] font-semibold mt-1"
                :class="item.is_current ? 'text-emerald-800 font-bold' : 'text-slate-500'"
              >
                {{ item.label }}
              </span>
            </div>
          </div>
        </div>

        <!-- EVALUASI MUSYRIF TERKINI -->
        <div v-if="progressCapaian?.evaluasi" class="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl p-4 space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
              <i class="bx bx-award text-base"></i> Catatan & Arahan Musyrif
            </span>
            <span class="text-[10px] text-slate-400">{{ progressCapaian.evaluasi.tanggal }}</span>
          </div>
          <p class="text-xs text-slate-800 italic leading-relaxed">
            "{{ progressCapaian.evaluasi.catatan }}"
          </p>
          <div class="text-[11px] font-semibold text-emerald-900 pt-1 border-t border-emerald-200/50">
            — {{ progressCapaian.evaluasi.musrif }}
          </div>
        </div>

        <!-- RIWAYAT SETORAN PEKAN INI -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <h3 class="text-xs font-bold text-slate-900 uppercase tracking-wider">Riwayat Setoran Terkini</h3>

          <div v-if="progressCapaian?.riwayat && progressCapaian.riwayat.length > 0" class="space-y-2">
            <div 
              v-for="r in progressCapaian.riwayat" 
              :key="r.id"
              class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
            >
              <div class="min-w-0 flex-1">
                <span class="font-bold text-slate-900 block truncate">{{ formatMateri(r) }}</span>
                <span class="text-[10px] text-slate-400 block mt-0.5">
                  {{ formatDate(r.tanggal) }} • {{ r.musrif?.nama || 'Musyrif' }}
                </span>
              </div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-100 flex-shrink-0 ml-2">
                {{ formatTaqdir(r.taqdir) }}
              </span>
            </div>
          </div>
          <div v-else class="text-center py-4 text-xs text-slate-400">
            Belum ada riwayat setoran di sistem
          </div>

          <!-- Tombol Buka Riwayat & Grafik Lengkap -->
          <button
            @click="router.push('/riwayat-akademik')"
            class="w-full mt-3 py-2.5 rounded-xl bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs hover:bg-emerald-700 active:scale-98 transition-all cursor-pointer"
          >
            <i class="bx bx-line-chart text-base"></i>
            <span>Buka Analisis Grafik &amp; Riwayat Lengkap</span>
          </button>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- 5. KONTEN TAB: SUB-TAB 3: PERINGKAT KELAS TAHFIDZ (DATA SETORAN + ZIYADAH) -->
      <!-- ========================================================================= -->
      <section v-if="activeSubTab === 'rankings'" class="space-y-3.5">
        
        <!-- HEADER PERINGKAT & FILTER PERIODE & FILTER KRITERIA -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="flex items-center gap-1.5">
                <h3 class="text-sm font-bold text-slate-900">Papan Prestasi Tahfidz</h3>
                <button
                  type="button"
                  @click="showTahfidzInfo = !showTahfidzInfo"
                  class="w-5 h-5 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95"
                  :class="showTahfidzInfo ? 'bg-emerald-800 text-white shadow-xs' : 'text-slate-400 hover:text-slate-600'"
                  title="Informasi Aturan Penilaian"
                  aria-label="Informasi Aturan Penilaian"
                >
                  <i class="bx bx-info-circle text-base"></i>
                </button>
              </div>
              <p class="text-[11px] text-slate-500 mt-0.5">
                Peringkat {{ filterRankBy === 'poin' ? 'akumulasi poin' : (filterRankBy === 'konsistensi' ? 'konsistensi setoran' : 'kombinasi capaian') }}
              </p>
            </div>

            <!-- Tombol Pilih Halaqoh di Papan Prestasi Tahfidz -->
            <button
              type="button"
              @click="showHalaqohModal = true"
              class="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-emerald-950 text-xs px-2.5 py-1.5 rounded-xl font-semibold border border-slate-200/80 transition-all cursor-pointer active:scale-95 max-w-[170px] shrink-0"
              title="Pilih Halaqoh"
            >
              <i class="bx bx-book-bookmark text-emerald-700 text-sm flex-shrink-0"></i>
              <span class="truncate text-[11px]">
                {{ activeHalaqoh?.nama || 'Semua Halaqoh' }}
              </span>
              <i class="bx bx-chevron-down text-slate-400 text-xs flex-shrink-0"></i>
            </button>
          </div>

          <!-- KETERANGAN ATURAN PENILAIAN SESUAI FILTER AKTIF (DI BAWAH JUDUL, DI ATAS PERIODE TABS) -->
          <div 
            v-if="showTahfidzInfo"
            class="rounded-xl p-2.5 text-[11px] leading-snug border transition-all animate-in fade-in duration-200"
            :class="filterRankBy === 'poin' ? 'bg-emerald-50/70 border-emerald-200/60 text-emerald-950' : (filterRankBy === 'konsistensi' ? 'bg-amber-50/70 border-amber-200/60 text-amber-950' : 'bg-slate-50 border-slate-200/80 text-slate-800')"
          >
            <div class="flex items-start gap-1.5">
              <i 
                class="bx text-sm mt-0.5 flex-shrink-0"
                :class="filterRankBy === 'poin' ? 'bx-award text-emerald-700' : (filterRankBy === 'konsistensi' ? 'bx-flame text-amber-600' : 'bx-intersect text-slate-700')"
              ></i>
              <div>
                <template v-if="filterRankBy === 'poin'">
                  <strong>Aturan Poin Tahfidz:</strong> Dihitung dari akumulasi setoran (10 poin/setoran) + halaman ziyadah (10 poin/halaman) + nilai kelancaran/mumtaz. Siswa tanpa setoran pada periode ini tidak mendapat poin (0 poin).
                </template>
                <template v-else-if="filterRankBy === 'konsistensi'">
                  <strong>Aturan Konsistensi:</strong> Menilai kedisiplinan dan kerajinan siswa dari total frekuensi setoran dan hari aktif setor hafalan ke musyrik/guru tahfidz di sekolah.
                </template>
                <template v-else>
                  <strong>Aturan Kombinasi:</strong> Menggabungkan capaian total poin hafalan dengan tingkat kedisiplinan dan rutinitas kehadiran setoran ananda.
                </template>
              </div>
            </div>
          </div>

          <!-- Periode Tabs -->
          <div class="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold gap-1">
            <button
              @click="switchPeriode('mingguan')"
              class="flex-1 py-1.5 rounded-lg transition-all text-center"
              :class="periode === 'mingguan' ? 'bg-white text-emerald-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
            >
              Pekan Ini
            </button>
            <button
              @click="switchPeriode('bulanan')"
              class="flex-1 py-1.5 rounded-lg transition-all text-center"
              :class="periode === 'bulanan' ? 'bg-white text-emerald-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
            >
              Bulan Ini
            </button>
            <button
              @click="switchPeriode('tahun_ajaran')"
              class="flex-1 py-1.5 rounded-lg transition-all text-center"
              :class="periode === 'tahun_ajaran' ? 'bg-white text-emerald-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
            >
              Tahun Ajaran
            </button>
          </div>

          <!-- FILTER KRITERIA: POIN | KONSISTENSI | KOMBINASI -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-[11px] font-bold text-slate-700">Filter Urutan Peringkat:</span>
              <span class="text-[10px] text-slate-400 font-medium">
                {{ filterRankBy === 'poin' ? 'Skor Poin Hafalan' : (filterRankBy === 'konsistensi' ? 'Frekuensi Setor Rutin' : 'Poin & Rutinitas Setor') }}
              </span>
            </div>
            <div class="grid grid-cols-3 gap-1.5 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70">
              <button
                @click="switchFilterRank('poin')"
                class="py-2 px-2 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                :class="filterRankBy === 'poin' ? 'bg-emerald-800 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200/60'"
              >
                <div class="flex items-center gap-1">
                  <i class="bx bx-award text-sm"></i>
                  <span>Poin</span>
                </div>
                <span class="text-[9px] font-medium" :class="filterRankBy === 'poin' ? 'text-emerald-100' : 'text-slate-400'">Setoran & Hal</span>
              </button>

              <button
                @click="switchFilterRank('konsistensi')"
                class="py-2 px-2 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                :class="filterRankBy === 'konsistensi' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200/60'"
              >
                <div class="flex items-center gap-1">
                  <i class="bx bx-flame text-sm"></i>
                  <span>Konsistensi</span>
                </div>
                <span class="text-[9px] font-medium" :class="filterRankBy === 'konsistensi' ? 'text-amber-100' : 'text-slate-400'">Rutin & Rajin</span>
              </button>

              <button
                @click="switchFilterRank('kombinasi')"
                class="py-2 px-2 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                :class="filterRankBy === 'kombinasi' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200/60'"
              >
                <div class="flex items-center gap-1">
                  <i class="bx bx-intersect text-sm"></i>
                  <span>Kombinasi</span>
                </div>
                <span class="text-[9px] font-medium" :class="filterRankBy === 'kombinasi' ? 'text-slate-300' : 'text-slate-400'">Poin + Rutin</span>
              </button>
            </div>
          </div>
        </div>

        <!-- PODIUM TOP 3 (JIKA ADA RANKINGS) -->
        <div v-if="sortedRankingsTahfidz.length > 0" class="bg-gradient-to-b from-emerald-900 via-emerald-800 to-slate-900 text-white rounded-2xl p-4 shadow-sm space-y-4">
          <div class="text-center">
            <span class="text-[10px] text-emerald-200 font-bold tracking-widest uppercase">
              {{ filterRankBy === 'poin' ? 'Peringkat Poin Tertinggi' : (filterRankBy === 'konsistensi' ? 'Siswa Paling Konsisten' : 'Peringkat Juara Kombinasi') }}
            </span>
            <h4 class="text-sm font-bold text-white mt-0.5">Bintang Tahfidz {{ activeGradeLabel }}</h4>
          </div>

          <!-- Podium Grid -->
          <div class="grid grid-cols-3 gap-2 pt-2 items-end">
            <!-- Rank 2 (Silver) -->
            <div class="flex flex-col items-center text-center">
              <template v-if="sortedRankingsTahfidz[1]">
                <div class="relative">
                  <div class="w-12 h-12 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center font-bold text-sm shadow-md ring-2 ring-slate-300">
                    {{ getInitials(sortedRankingsTahfidz[1].nama) }}
                  </div>
                  <span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-300 text-slate-800 text-[10px] font-black flex items-center justify-center shadow-xs">
                    2
                  </span>
                </div>
                <span class="text-xs font-bold text-white mt-2 max-w-[85px] truncate block">{{ sortedRankingsTahfidz[1].nama }}</span>
                <span v-if="filterRankBy === 'poin'" class="text-[10px] text-emerald-200 font-semibold">{{ sortedRankingsTahfidz[1].skor_tahfidz }} Poin</span>
                <span v-else-if="filterRankBy === 'konsistensi'" class="text-[10px] text-amber-300 font-semibold">{{ sortedRankingsTahfidz[1].total_setoran_count }}x Setor</span>
                <span v-else class="text-[10px] text-amber-200 font-semibold">{{ sortedRankingsTahfidz[1].skor_kombinasi_tahfidz }} Skor</span>
                <div class="w-full h-14 bg-white/10 rounded-t-xl mt-1.5 flex items-center justify-center text-[11px] font-bold text-slate-300">
                  Perak
                </div>
              </template>
              <div v-else class="h-20 flex items-center justify-center text-[10px] text-white/40">-</div>
            </div>

            <!-- Rank 1 (Gold) -->
            <div class="flex flex-col items-center text-center">
              <template v-if="sortedRankingsTahfidz[0]">
                <div class="relative">
                  <div class="w-14 h-14 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center font-black text-base shadow-lg ring-4 ring-amber-300/40">
                    {{ getInitials(sortedRankingsTahfidz[0].nama) }}
                  </div>
                  <i class="bx bxs-crown text-amber-300 text-xl absolute -top-4 left-1/2 -translate-x-1/2"></i>
                  <span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-400 text-amber-950 text-[10px] font-black flex items-center justify-center shadow-xs">
                    1
                  </span>
                </div>
                <span class="text-xs font-extrabold text-white mt-2 max-w-[95px] truncate block">{{ sortedRankingsTahfidz[0].nama }}</span>
                <span v-if="filterRankBy === 'poin'" class="text-[11px] text-amber-300 font-bold">{{ sortedRankingsTahfidz[0].skor_tahfidz }} Poin</span>
                <span v-else-if="filterRankBy === 'konsistensi'" class="text-[11px] text-amber-300 font-bold">{{ sortedRankingsTahfidz[0].total_setoran_count }}x Setor</span>
                <span v-else class="text-[11px] text-amber-300 font-bold">{{ sortedRankingsTahfidz[0].skor_kombinasi_tahfidz }} Skor</span>
                <div class="w-full h-20 bg-amber-400/20 border-t-2 border-amber-300 rounded-t-xl mt-1.5 flex items-center justify-center text-xs font-extrabold text-amber-300">
                  Juara 1
                </div>
              </template>
              <div v-else class="h-24 flex items-center justify-center text-[10px] text-white/40">-</div>
            </div>

            <!-- Rank 3 (Bronze) -->
            <div class="flex flex-col items-center text-center">
              <template v-if="sortedRankingsTahfidz[2]">
                <div class="relative">
                  <div class="w-12 h-12 rounded-full bg-amber-700 text-amber-100 flex items-center justify-center font-bold text-sm shadow-md ring-2 ring-amber-600">
                    {{ getInitials(sortedRankingsTahfidz[2].nama) }}
                  </div>
                  <span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-600 text-white text-[10px] font-black flex items-center justify-center shadow-xs">
                    3
                  </span>
                </div>
                <span class="text-xs font-bold text-white mt-2 max-w-[85px] truncate block">{{ sortedRankingsTahfidz[2].nama }}</span>
                <span v-if="filterRankBy === 'poin'" class="text-[10px] text-emerald-200 font-semibold">{{ sortedRankingsTahfidz[2].skor_tahfidz }} Poin</span>
                <span v-else-if="filterRankBy === 'konsistensi'" class="text-[10px] text-amber-300 font-semibold">{{ sortedRankingsTahfidz[2].total_setoran_count }}x Setor</span>
                <span v-else class="text-[10px] text-amber-200 font-semibold">{{ sortedRankingsTahfidz[2].skor_kombinasi_tahfidz }} Skor</span>
                <div class="w-full h-10 bg-white/10 rounded-t-xl mt-1.5 flex items-center justify-center text-[11px] font-bold text-amber-400">
                  Perunggu
                </div>
              </template>
              <div v-else class="h-16 flex items-center justify-center text-[10px] text-white/40">-</div>
            </div>
          </div>
        </div>

        <!-- LIST PERINGKAT KELAS LENGKAP -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2.5">
          <div class="flex items-center justify-between pb-1">
            <h4 class="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Daftar Peringkat Siswa ({{ sortedRankingsTahfidz.length }})
            </h4>
            <span class="text-[11px] text-slate-400">
              Diurutkan: {{ filterRankBy === 'poin' ? 'Poin Tertinggi' : (filterRankBy === 'konsistensi' ? 'Konsistensi Setoran' : 'Skor Kombinasi') }}
            </span>
          </div>

          <div v-if="sortedRankingsTahfidz.length > 0" class="space-y-1.5">
            <div 
              v-for="item in sortedRankingsTahfidz" 
              :key="item.santri_id"
              class="flex items-center justify-between p-2.5 rounded-xl border transition-colors"
              :class="item.is_my_child ? 'bg-emerald-50/80 border-emerald-200 shadow-xs ring-1 ring-emerald-300' : 'bg-slate-50 border-slate-100'"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <div 
                  class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0"
                  :class="item.rank === 1 ? 'bg-amber-400 text-amber-950 shadow-xs' : (item.rank === 2 ? 'bg-slate-300 text-slate-800' : (item.rank === 3 ? 'bg-amber-700 text-white' : 'bg-slate-200 text-slate-700'))"
                >
                  {{ item.rank }}
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="font-bold text-xs text-slate-900 truncate">{{ item.nama }}</span>
                    <span v-if="item.is_my_child" class="px-1.5 py-0.2 rounded bg-emerald-800 text-white text-[9px] font-bold">
                      Ananda
                    </span>
                  </div>
                  <span class="text-[10px] text-slate-400 block mt-0.5">
                    <template v-if="filterRankBy === 'konsistensi'">
                      {{ item.total_setoran_count }}x setoran • {{ item.hari_setor_count }} hari aktif • {{ item.skor_tahfidz }} poin
                    </template>
                    <template v-else-if="filterRankBy === 'kombinasi'">
                      {{ item.skor_tahfidz }} poin • {{ item.total_setoran_count }}x setoran
                    </template>
                    <template v-else>
                      {{ item.total_setoran_count }}x setoran • {{ item.total_halaman_ziyadah }} hal ziyadah
                    </template>
                  </span>
                </div>
              </div>

              <div class="text-right flex-shrink-0 ml-2">
                <template v-if="filterRankBy === 'poin'">
                  <span class="text-sm font-extrabold text-emerald-800 block">{{ item.skor_tahfidz }}</span>
                  <span class="text-[9px] text-slate-400">Poin</span>
                </template>
                <template v-else-if="filterRankBy === 'konsistensi'">
                  <span class="text-sm font-extrabold text-amber-700 block">{{ item.total_setoran_count }}<span class="text-xs font-bold">x</span></span>
                  <span class="text-[9px] text-slate-400">Setoran</span>
                </template>
                <template v-else>
                  <span class="text-sm font-extrabold text-slate-800 block">{{ item.skor_kombinasi_tahfidz }}</span>
                  <span class="text-[9px] text-slate-400">Skor Gabungan</span>
                </template>
              </div>
            </div>
          </div>

          <div v-else class="text-center py-8 text-slate-400 space-y-2">
            <i class="bx bx-award text-4xl text-slate-300"></i>
            <p class="text-xs font-semibold text-slate-600">Belum Ada Setoran pada Periode Ini</p>
            <p class="text-[11px] text-slate-400 max-w-xs mx-auto">
              Peringkat tahfidz hanya menampilkan siswa yang sudah memiliki data setoran pada periode ini.
            </p>
          </div>
        </div>
      </section>

    </main>

    <!-- CHILD SELECTOR (MODAL PILIH SISWA PERSIS SEPERTI DI /home) -->
    <StudentSelector
      :show="showChildModal"
      :students="students"
      :selected="currentStudent"
      @close="showChildModal = false"
      @select="handleSelectStudent"
    />

    <!-- HALAQOH SELECTOR (MODAL PILIH HALAQOH) -->
    <HalaqohSelector
      :show="showHalaqohModal"
      :halaqoh-list="halaqohList"
      :selected="activeHalaqoh"
      :current-student="currentStudent"
      :active-grade-label="activeGradeLabel"
      @close="showHalaqohModal = false"
      @select="handleSelectHalaqoh"
    />

    <!-- PANGGILAN MODAL (PEMANGGILAN / PENGUMUMAN PERSIS SEPERTI DI /home) -->
    <PanggilanModal 
      :show="showPanggilanModal" 
      @close="showPanggilanModal = false" 
    />

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api/axios'
import Swal from 'sweetalert2'
import StudentSelector from '../components/StudentSelector.vue'
import HalaqohSelector from '../components/HalaqohSelector.vue'
import PanggilanModal from '../components/PanggilanModal.vue'
import AudioPlayer from '../components/AudioPlayer.vue'
import AudioRecorder from '../components/AudioRecorder.vue'

const router = useRouter()

// State
const activeSubTab = ref('tugas') // 'tugas' | 'progress' | 'rankings'
const loading = ref(true)
const loadingStudent = ref(false)
const savingWazifah = ref(false)
const recordedWazifahAudio = ref(null)
const isUploadingAudio = ref(false)

const students = ref([])
const currentStudent = ref(null)
const showChildModal = ref(false)
const showHalaqohModal = ref(false)
const showPanggilanModal = ref(false)
const unreadCount = ref(0)
const isRinging = ref(false)

const surahs = ref([])
const monitoring = ref(null)
const wazifah = ref(null)
const progressCapaian = ref(null)

// Halaqoh State
const halaqohList = ref([])
const activeHalaqoh = ref(null)

// Peringkat Tahfidz State
const periode = ref('mingguan')
const filterRankBy = ref('poin') // 'poin' | 'konsistensi' | 'kombinasi'
const showTahfidzInfo = ref(false)
const rankingsTahfidz = ref([])

// Computed sorted rankings berdasarkan filter (poin / konsistensi / kombinasi)
const sortedRankingsTahfidz = computed(() => {
  if (!rankingsTahfidz.value || rankingsTahfidz.value.length === 0) return []

  const list = rankingsTahfidz.value.map(item => {
    const skorTahfidz = Number(item.skor_tahfidz) || 0
    const totalSetoran = Number(item.total_setoran_count) || 0
    const hariSetor = Number(item.hari_setor_count) || (totalSetoran > 0 ? Math.min(totalSetoran, 7) : 0)
    const skorKonsistensi = Number(item.skor_konsistensi) || (hariSetor * 20 + totalSetoran * 10)
    const skorKombinasi = Number(item.skor_kombinasi_tahfidz) || (skorTahfidz + skorKonsistensi)

    return {
      ...item,
      skor_tahfidz: skorTahfidz,
      total_setoran_count: totalSetoran,
      hari_setor_count: hariSetor,
      skor_konsistensi: skorKonsistensi,
      skor_kombinasi_tahfidz: skorKombinasi,
    }
  })

  // Pengurutan sesuai filterRankBy
  if (filterRankBy.value === 'konsistensi') {
    list.sort((a, b) => {
      if (b.total_setoran_count !== a.total_setoran_count) {
        return b.total_setoran_count - a.total_setoran_count
      }
      if (b.hari_setor_count !== a.hari_setor_count) {
        return b.hari_setor_count - a.hari_setor_count
      }
      return b.skor_tahfidz - a.skor_tahfidz
    })
  } else if (filterRankBy.value === 'kombinasi') {
    list.sort((a, b) => {
      if (b.skor_kombinasi_tahfidz !== a.skor_kombinasi_tahfidz) {
        return b.skor_kombinasi_tahfidz - a.skor_kombinasi_tahfidz
      }
      return b.skor_tahfidz - a.skor_tahfidz
    })
  } else {
    // Default 'poin'
    list.sort((a, b) => {
      if (b.skor_tahfidz !== a.skor_tahfidz) {
        return b.skor_tahfidz - a.skor_tahfidz
      }
      return b.total_setoran_count - a.total_setoran_count
    })
  }

  // Assign peringkat baru
  return list.map((item, index) => ({
    ...item,
    rank: index + 1
  }))
})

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

const defaultTrenBulanan = [
  { label: 'Jul', halaman: 0, is_current: false },
  { label: 'Agt', halaman: 0, is_current: false },
  { label: 'Sep', halaman: 0, is_current: false },
  { label: 'Okt', halaman: 0, is_current: true },
]

// Computed
const isPraTilawah = computed(() => {
  if (monitoring.value?.jenis_setoran === 'pratilawah') return true
  if (wazifah.value?.target_halaman && !wazifah.value?.target_surah_id && monitoring.value?.jenis_setoran !== 'tilawah_juziyah') return true
  const lvl = Number(currentStudent.value?.grade?.level)
  return lvl === 1 || lvl === 2
})

const isTilawahJuziyah = computed(() => {
  return monitoring.value?.jenis_setoran === 'tilawah_juziyah'
})

const isHalamanTarget = computed(() => {
  if (wazifah.value?.target_halaman) return true
  if (monitoring.value?.jenis_setoran === 'pratilawah' || monitoring.value?.jenis_setoran === 'tilawah_juziyah') return true
  const lvl = Number(currentStudent.value?.grade?.level)
  return lvl === 1 || lvl === 2
})

const judulSetoran = computed(() => {
  if (monitoring.value?.jenis_setoran === 'tilawah_juziyah') return 'SETORAN TILAWAH JUZIYAH'
  if (monitoring.value?.jenis_setoran === 'pratilawah') return 'SETORAN PRA-TILAWAH'
  if (monitoring.value?.jenis_setoran) return 'SETORAN TAHFIDZ'
  return 'SETORAN DI SEKOLAH'
})

const judulTugasRumah = computed(() => {
  if (monitoring.value?.jenis_setoran === 'tilawah_juziyah') return 'TUGAS RUMAH (TILAWAH JUZIYAH)'
  if (monitoring.value?.jenis_setoran === 'pratilawah') return 'TUGAS RUMAH (PRA-TILAWAH)'
  if (wazifah.value?.target_halaman && !wazifah.value?.target_surah_id) return 'TUGAS RUMAH (TILAWAH JUZIYAH)'
  if (isPraTilawah.value) return 'TUGAS RUMAH (PRA-TILAWAH)'
  return 'TUGAS RUMAH (WAZIFAH)'
})

const formatTargetWazifah = computed(() => {
  if (!wazifah.value) return 'Belum Ada Tugas'
  if (wazifah.value.target_halaman) {
    return 'Halaman ' + wazifah.value.target_halaman
  }
  if (wazifah.value.target_surah) {
    const awal = wazifah.value.target_ayat_mulai || 1
    const akhir = wazifah.value.target_ayat_selesai || '-'
    return `QS. ${wazifah.value.target_surah.nama_latin} : Ayat ${awal} - ${akhir}`
  }
  return 'Tugas Hafalan Mandiri'
})

const activeGradeLabel = computed(() => {
  if (currentStudent.value?.grade) {
    const g = currentStudent.value.grade
    return `Kelas ${g.level} ${g.label} - ${g.laqob}`
  }
  return 'Tahfidz'
})

const studentHalaqohName = computed(() => {
  if (currentStudent.value?.halaqoh_detail?.nama) {
    return currentStudent.value.halaqoh_detail.nama
  }
  const halaqohId = currentStudent.value?.halaqoh
  if (halaqohId && halaqohList.value && halaqohList.value.length > 0) {
    const found = halaqohList.value.find(h => Number(h.id) === Number(halaqohId))
    if (found) return found.nama
  }
  if (activeHalaqoh.value && activeHalaqoh.value.id !== 'ALL' && activeHalaqoh.value.nama) {
    return activeHalaqoh.value.nama
  }
  return '-'
})

const getInitials = (nama) => {
  if (!nama) return 'ST'
  const parts = nama.trim().split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return nama.substring(0, 2).toUpperCase()
}

// Methods
const switchSubTab = (sub) => {
  activeSubTab.value = sub
  if (sub === 'progress' || sub === 'rankings') {
    loadTahfidzRankings()
  }
}

const switchPeriode = (p) => {
  periode.value = p
  loadTahfidzRankings(p)
}

const switchFilterRank = (filter) => {
  filterRankBy.value = filter
  loadTahfidzRankings()
}

const handleSelectStudent = (student) => {
  currentStudent.value = student
  showChildModal.value = false
  activeHalaqoh.value = null // reset agar default ke halaqoh siswa terpilih
  loadSummary()
  loadTahfidzRankings()
}

const handleSelectHalaqoh = (item) => {
  activeHalaqoh.value = item
  showHalaqohModal.value = false
  loadTahfidzRankings(null, null, item.id)
}

// Load Surahs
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

// Load Summary & Wazifah
const loadSummary = async () => {
  try {
    loading.value = true
    const todayStr = new Date().toISOString().split('T')[0]
    const res = await api.post('/akademik/summary', {
      student: currentStudent.value?.kode,
      tanggal: todayStr,
    })

    if (res.data?.status === 'success') {
      const d = res.data
      if (d.student) {
        currentStudent.value = {
          ...(currentStudent.value || {}),
          ...d.student,
        }
      }
      // Murni data hari ini saja sesuai instruksi
      monitoring.value = d.monitoring || null
      wazifah.value = d.wazifah || null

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
      } else {
        wazifahForm.value = {
          wazifah_id: null,
          status_selesai: false,
          realisasi_surah_id: null,
          realisasi_ayat_mulai: null,
          realisasi_ayat_selesai: null,
          realisasi_halaman: null,
          catatan_wali: '',
          audio_catatan_wali: null,
        }
        recordedWazifahAudio.value = null
      }
    }
  } catch (e) {
    console.error('Failed to load tahfidz summary:', e)
  } finally {
    loading.value = false
  }
}

// Load Progress Capaian & Rankings Tahfidz
const loadTahfidzRankings = async (p = null, f = null, h = null) => {
  if (p) periode.value = p
  if (f) filterRankBy.value = f
  if (h !== null && h !== undefined) {
    if (h === 'ALL') {
      activeHalaqoh.value = { id: 'ALL', nama: 'Semua Halaqoh', pengampu: 'Semua Siswa di Kelas' }
    } else {
      const found = halaqohList.value.find(item => item.id === h)
      if (found) activeHalaqoh.value = found
    }
  }
  try {
    const payload = {
      student: currentStudent.value?.kode,
      periode: periode.value,
      filter_rank: filterRankBy.value,
    }
    if (activeHalaqoh.value?.id) {
      payload.halaqoh = activeHalaqoh.value.id
    }
    const res = await api.post('/akademik/feed', payload)

    if (res.data?.status === 'success') {
      const rTahfidz = res.data.rankings_tahfidz || res.data.rankings || []
      // Poin tahfidz murni dari setoran, hanya yang memiliki skor > 0 atau ada setoran
      rankingsTahfidz.value = rTahfidz.filter(item => (Number(item.skor_tahfidz) || 0) > 0 || (Number(item.total_setoran_count) || 0) > 0)
      progressCapaian.value = res.data.progress_capaian || null

      if (res.data.halaqoh_list) {
        halaqohList.value = res.data.halaqoh_list
      }
      if (res.data.active_halaqoh && !activeHalaqoh.value) {
        activeHalaqoh.value = res.data.active_halaqoh
      }
      if (res.data.active_student) {
        currentStudent.value = {
          ...(currentStudent.value || {}),
          ...res.data.active_student,
        }
      }
    }
  } catch (e) {
    console.error('Failed to load tahfidz rankings:', e)
  }
}

// Submit Konfirmasi Wazifah
const submitWazifah = async () => {
  try {
    savingWazifah.value = true

    // Jika ada rekaman audio baru, upload ke S3 terlebih dahulu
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

// Fetch list of students
const fetchStudents = async () => {
  try {
    loadingStudent.value = true
    const res = await api.post('/dashBoard')
    if (res.data?.students && res.data.students.length > 0) {
      students.value = res.data.students
      currentStudent.value = res.data.students[0]
    }
  } catch (e) {
    console.error('Failed to fetch students:', e)
  } finally {
    loadingStudent.value = false
  }
}

// Formatters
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
  if (m.jenis_setoran === 'tilawah_juziyah') {
    return `Tilawah Juziyah Hal. ${m.halaman || '-'}`
  }
  if (m.jenis_setoran === 'pratilawah') {
    return `Pra-Tilawah Hal. ${m.halaman || '-'}`
  }

  // Jika murojaah memiliki multiple items
  if (m.jenis_setoran === 'murojaah' && m.murajaah_items && Array.isArray(m.murajaah_items) && m.murajaah_items.length > 0) {
    const itemsStr = m.murajaah_items.map(it => {
      const nama = it.nama_latin || `Surat ${it.surah_id}`
      return `QS. ${nama} (${it.ayat_mulai}-${it.ayat_selesai})`
    }).join(', ')
    return `Murajaah: ${itemsStr}`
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

// Format Predikat / Taqdir: Tampilkan "Nilai : 8" tanpa tambahan kata lain seperti (Baik)
const formatTaqdir = (t) => {
  if (!t) return '-'
  const str = String(t).trim()
  
  // Jika hanya angka (misal "8", "9", "7"), tampilkan "Nilai : 8"
  if (!isNaN(str)) {
    return `Nilai : ${str}`
  }
  
  // Jika string format "Nilai 8" atau "nilai: 8"
  const m = str.match(/^nilai\s*:?\s*(\d+)/i)
  if (m) {
    return `Nilai : ${m[1]}`
  }
  
  // Jika string teks murni (misal "Mumtaz", "Jayyid"), tampilkan apa adanya dari guru
  return str
}

// Format Kelancaran: Tampilkan murni nilai dari guru (misal "Lancar")
const formatKelancaran = (k) => {
  if (!k) return ''
  const str = String(k).trim()
  return str.charAt(0).toUpperCase() + str.slice(1)
}

onMounted(async () => {
  await fetchStudents()
  await loadSurahs()
  await loadSummary()
  await loadTahfidzRankings()
})
</script>
