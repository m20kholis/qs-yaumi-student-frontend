<template>
  <div class="relative flex min-h-screen w-full max-w-[430px] mx-auto flex-col bg-[#f8f9fc] overflow-x-hidden pb-28 text-slate-800">
    
    <!-- HEADER PORTAL SISWA -->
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

    <!-- LOADING STATE -->
    <div v-if="loading" class="p-4 space-y-3">
      <div class="grid grid-cols-3 gap-2">
        <div class="h-20 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
        <div class="h-20 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
        <div class="h-20 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
      </div>
      <div class="h-36 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
      <div class="h-44 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
    </div>

    <!-- MAIN CONTENT AREA -->
    <main v-else class="flex flex-col relative w-full pt-3 pb-8 px-4 space-y-3.5">

      <!-- ========================================================================= -->
      <!-- SEGMENTED TABS NAVIGATION (LINIMASA, PERINGKAT KOMBINASI) -->
      <!-- ========================================================================= -->
      <div class="space-y-2">
        <div class="bg-slate-200/80 p-1 rounded-xl flex items-center justify-between gap-1 text-xs font-semibold">
          <button
            @click="activeSubTab = 'linimasa'"
            class="flex-1 py-2 px-1 text-center rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
            :class="activeSubTab === 'linimasa' ? 'bg-white text-emerald-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'"
          >
            <span>Linimasa</span>
          </button>

          <button
            @click="switchSubTab('rankings')"
            class="flex-1 py-2 px-1 text-center rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
            :class="activeSubTab === 'rankings' ? 'bg-white text-emerald-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'"
          >
            <span>Peringkat Kombinasi</span>
          </button>
        </div>

        <!-- OPSI B: BARIS FILTER KELOMPOK HALAQOH (DEFAULT HALAQOH SISWA SENDIRI) -->
        <div class="flex items-center justify-between gap-2 px-1 pt-0.5">
          <div class="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <i class="bx bx-group text-slate-400"></i>
            <span>Kelompok Halaqoh:</span>
          </div>
          <button
            type="button"
            @click="showHalaqohModal = true"
            class="inline-flex items-center gap-1.5 bg-white hover:bg-emerald-50 text-slate-800 hover:text-emerald-950 text-xs px-2.5 py-1.5 rounded-xl font-semibold border border-slate-200/80 shadow-2xs transition-all cursor-pointer active:scale-95 max-w-[240px]"
          >
            <i class="bx bx-book-bookmark text-emerald-700 text-sm flex-shrink-0"></i>

            <span class="truncate text-[11px]">{{ activeHalaqoh?.nama || 'Semua Halaqoh' }}</span>

            <i class="bx bx-chevron-down text-slate-400 text-xs flex-shrink-0"></i>
          </button>
        </div>
      </div>

      <!-- ========================================================================= -->
      <!-- SUB-TAB 1: LINIMASA KELAS (FEED TEMAN SEKELAS) -->
      <!-- ========================================================================= -->
      <section v-if="activeSubTab === 'linimasa'" class="space-y-3.5">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5">
            <h3 class="text-sm font-bold text-slate-900">
              Data Siswa {{ activeHalaqoh && activeHalaqoh.id !== 'ALL' ? activeHalaqoh.nama : '1 Kelas' }}
            </h3>
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
          <span class="text-[11px] text-slate-400 font-medium">Hari Ini</span>
        </div>

        <!-- FEED LIST -->
        <div v-if="feedList.length > 0" class="space-y-3">
          <article 
            v-for="item in feedList" 
            :key="item.santri_id"
            class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3"
          >
            <!-- Header Kartu Siswa -->
            <div class="flex items-center justify-between pb-2 border-b border-slate-100">
              <div class="flex items-center gap-2.5 min-w-0">
                <div 
                  class="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs text-white shadow-xs flex-shrink-0"
                  :class="item.is_my_child ? 'bg-emerald-800 ring-2 ring-emerald-300' : 'bg-slate-800'"
                >
                  {{ getInitials(item.nama) }}
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <h4 class="text-xs font-bold text-slate-900 truncate">{{ item.nama }}</h4>
                    <span v-if="item.is_my_child" class="px-1.5 py-0.2 rounded bg-emerald-800 text-white text-[9px] font-bold">
                      Ananda
                    </span>
                  </div>
                  <span class="text-[10px] text-slate-400">NIS: {{ item.nis || '-' }}</span>
                </div>
              </div>

              <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-100">
                Aktif
              </span>
            </div>

            <!-- 1. Blok Setoran Sekolah Hari Ini -->
            <div v-if="item.today_monitoring" class="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <i class="bx bx-book-open text-emerald-700"></i>
                  Setoran di Sekolah
                </span>
                <span 
                  v-if="item.today_monitoring.status_kelancaran"
                  class="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                  :class="item.today_monitoring.status_kelancaran.toLowerCase() === 'lancar' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'"
                >
                  {{ formatKelancaran(item.today_monitoring.status_kelancaran) }}
                </span>
              </div>
              <p class="text-xs font-bold text-slate-900 mt-1">
                {{ formatMateri(item.today_monitoring) }}
              </p>
              <div class="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <span>{{ formatTaqdir(item.today_monitoring.taqdir) }}</span>
                <span v-if="item.today_monitoring.musrif?.nama">Disimak: {{ item.today_monitoring.musrif.nama }}</span>
              </div>
              <p v-if="item.today_monitoring.catatan" class="text-[11px] text-slate-600 italic pt-1 border-t border-slate-200/60">
                Catatan: "{{ item.today_monitoring.catatan }}"
              </p>
            </div>

            <!-- 2. Blok Aktivitas Rumah & Wazifah (Grid) -->
            <div class="grid grid-cols-2 gap-2 text-xs">
              <!-- Aktivitas Rumah -->
              <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
                <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Aktivitas Rumah</span>
                <div v-if="item.today_aktivitas_rumah" class="mt-1 space-y-0.5">
                  <div class="flex items-center gap-1 text-[11px] font-bold text-slate-800">
                    <i class="bx bx-check-circle text-emerald-600"></i>
                    <span>{{ hitungSholat(item.today_aktivitas_rumah) }}/5 Sholat</span>
                  </div>
                  <span v-if="hitungBuku(item.today_aktivitas_rumah) > 0" class="text-[10px] text-slate-500 block truncate">
                    {{ hitungBuku(item.today_aktivitas_rumah) }} Hal. Buku
                  </span>
                </div>
                <div v-else class="text-[10px] text-slate-400 italic mt-1">
                  Belum ada laporan
                </div>
              </div>

              <!-- Tugas Wazifah -->
              <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
                <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Wazifah Mandiri</span>
                <div v-if="item.today_wazifah" class="mt-1 space-y-0.5">
                  <div class="flex items-center gap-1 text-[11px] font-bold text-slate-800">
                    <i :class="item.today_wazifah.status_selesai ? 'bx bx-check-double text-emerald-600' : 'bx bx-time text-amber-500'"></i>
                    <span :class="item.today_wazifah.status_selesai ? 'text-emerald-800' : 'text-slate-700'">
                      {{ item.today_wazifah.status_selesai ? 'Tuntas Selesai' : 'Sedang Proses' }}
                    </span>
                  </div>
                  <span v-if="item.today_wazifah.target_halaman" class="text-[10px] text-slate-500 block truncate">
                    Hal. {{ item.today_wazifah.target_halaman }}
                  </span>
                </div>
                <div v-else class="text-[10px] text-slate-400 italic mt-1">
                  Tidak ada tugas
                </div>
              </div>
            </div>

            <!-- 3. Tombol dan Status Doa & Apresiasi (Paling Bawah Article) -->
            <div class="pt-2.5 mt-0.5 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                @click="handleToggleLike(item)"
                :disabled="item.likeLoading"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer select-none active:scale-95 disabled:opacity-60"
                :class="item.is_liked 
                  ? 'bg-rose-50 text-rose-600 border border-rose-200/90 shadow-2xs' 
                  : 'bg-slate-50 text-slate-600 border border-slate-200/70 hover:bg-slate-100 hover:text-slate-800'"
                :title="item.is_liked ? 'Batalkan Doa & Apresiasi' : 'Kirim Doa & Apresiasi'"
              >
                <i 
                  class="bx text-base transition-transform"
                  :class="item.is_liked ? 'bxs-heart text-rose-500 scale-110' : 'bx-heart text-slate-400'"
                ></i>
                <span class="font-bold">{{ item.likes_count || 0 }}</span>
                <span class="text-[11px] font-medium" :class="item.is_liked ? 'text-rose-600' : 'text-slate-500'">Doa & Apresiasi</span>
              </button>

              <span v-if="item.is_liked" class="text-[10px] text-emerald-700 font-medium flex items-center gap-1 bg-emerald-50/80 px-2 py-0.5 rounded-full border border-emerald-100">
                <i class="bx bx-check-circle text-xs"></i>
                <span>Telah didoakan</span>
              </span>
            </div>
          </article>
        </div>

        <div v-else class="text-center py-10 bg-white rounded-2xl border border-slate-100 p-4 space-y-2">
          <i class="bx bx-news text-4xl text-slate-300"></i>
          <p class="text-xs font-semibold text-slate-600">Belum Ada Aktivitas Siswa Hari Ini</p>
          <p class="text-[11px] text-slate-400 max-w-xs mx-auto">
            Linimasa kelas akan otomatis terisi saat siswa atau musyrif menginput setoran dan aktivitas.
          </p>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- SUB-TAB 2: PAPAN PRESTASI & PERINGKAT KOMBINASI -->
      <!-- ========================================================================= -->
      <section v-if="activeSubTab === 'rankings'" class="space-y-3.5">
        
        <!-- HEADER PAPAN PRESTASI -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Papan Prestasi & Peringkat</h3>
              <p class="text-[11px] text-slate-500">
                Peringkat {{ activeHalaqoh && activeHalaqoh.id !== 'ALL' ? activeHalaqoh.nama : activeGradeLabel }}
              </p>
            </div>
            <div class="w-8 h-8 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold">
              <i class="bx bx-medal text-xl"></i>
            </div>
          </div>
        </div>

        <!-- 1. FILTER PERIODE WAKTU -->
        <div class="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs space-y-2">
          <div class="flex items-center justify-between text-xs px-0.5">
            <span class="font-bold text-slate-700 flex items-center gap-1.5">
              <i class="bx bx-calendar text-emerald-700"></i>
              Periode Waktu
            </span>
            <span class="text-[11px] text-slate-400 capitalize">
              {{ periode === 'harian' ? 'Hari Ini' : (periode === 'mingguan' ? 'Pekan Ini' : 'Bulan Ini') }}
            </span>
          </div>
          <div class="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold gap-1">
            <button
              type="button"
              @click="switchPeriode('harian')"
              class="flex-1 py-1.5 rounded-lg transition-all text-center cursor-pointer"
              :class="periode === 'harian' ? 'bg-white text-emerald-950 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
            >
              Hari Ini
            </button>
            <button
              type="button"
              @click="switchPeriode('mingguan')"
              class="flex-1 py-1.5 rounded-lg transition-all text-center cursor-pointer"
              :class="periode === 'mingguan' ? 'bg-white text-emerald-950 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
            >
              Pekan Ini
            </button>
            <button
              type="button"
              @click="switchPeriode('bulanan')"
              class="flex-1 py-1.5 rounded-lg transition-all text-center cursor-pointer"
              :class="periode === 'bulanan' ? 'bg-white text-emerald-950 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
            >
              Bulan Ini
            </button>
          </div>
        </div>

        <!-- 2. FILTER ASPEK AMALAN (TAHFIDZ & DAILY) -->
        <div class="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs space-y-2">
          <div class="flex items-center justify-between text-xs px-0.5">
            <span class="font-bold text-slate-700 flex items-center gap-1.5">
              <i class="bx bx-layer text-emerald-700"></i>
              Filter Aspek Amalan
            </span>
            <span class="text-[11px] text-emerald-800 font-semibold truncate max-w-[170px]">
              {{ currentAspekObj?.label }}
            </span>
          </div>

          <!-- Horizontal Scroll Filter Chips -->
          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 -mx-1 px-1">
            <button
              v-for="a in aspekList"
              :key="a.key"
              type="button"
              @click="filterAspek = a.key"
              class="px-2.5 py-1.5 rounded-xl text-xs font-semibold flex-shrink-0 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
              :class="filterAspek === a.key
                ? 'bg-emerald-800 text-white shadow-2xs font-bold'
                : 'bg-slate-50 text-slate-600 border border-slate-200/70 hover:bg-slate-100 hover:text-slate-900'"
            >
              <i :class="['bx', a.icon]"></i>
              <span>{{ a.label }}</span>
            </button>
          </div>
        </div>

        <!-- 3. FILTER KRITERIA PENGURUTAN: POIN | KONSISTENSI | KOMBINASI -->
        <div class="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs space-y-2">
          <div class="flex items-center justify-between text-xs px-0.5">
            <span class="font-bold text-slate-700 flex items-center gap-1.5">
              <i class="bx bx-filter-alt text-amber-500"></i>
              Kriteria Peringkat
            </span>
            <span class="text-[11px] text-slate-400">
              {{ filterRankBy === 'poin' ? 'Skor Poin Tertinggi' : filterRankBy === 'konsistensi' ? 'Kedisiplinan & Rutinitas' : 'Formula Juara Kombinasi' }}
            </span>
          </div>

          <div class="grid grid-cols-3 gap-1.5">
            <button
              v-for="k in kriteriaList"
              :key="k.key"
              type="button"
              @click="filterRankBy = k.key"
              class="py-2 px-1.5 rounded-xl text-center flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95"
              :class="filterRankBy === k.key
                ? (k.key === 'poin' 
                    ? 'bg-emerald-800 text-white font-bold shadow-2xs ring-1 ring-emerald-600' 
                    : (k.key === 'konsistensi' 
                        ? 'bg-amber-600 text-white font-bold shadow-2xs ring-1 ring-amber-500' 
                        : 'bg-indigo-700 text-white font-bold shadow-2xs ring-1 ring-indigo-500'))
                : 'bg-slate-50 border border-slate-200/70 text-slate-600 hover:bg-slate-100'"
            >
              <div class="flex items-center gap-1 text-xs">
                <i :class="['bx', k.icon]"></i>
                <span>{{ k.label }}</span>
              </div>
              <span class="text-[9px] mt-0.5 truncate w-full" :class="filterRankBy === k.key ? 'text-white/85' : 'text-slate-400'">
                {{ k.desc }}
              </span>
            </button>
          </div>
        </div>

        <!-- BANNER ATURAN & METODE YANG AKTIF -->
        <div 
          class="p-2.5 rounded-xl border text-xs flex items-start gap-2 shadow-2xs"
          :class="filterRankBy === 'poin'
            ? 'bg-emerald-50/80 border-emerald-200/80 text-emerald-950'
            : (filterRankBy === 'konsistensi' 
                ? 'bg-amber-50/80 border-amber-200/80 text-amber-950' 
                : 'bg-indigo-50/80 border-indigo-200/80 text-indigo-950')"
        >
          <i 
            class="bx mt-0.5 flex-shrink-0 text-base"
            :class="filterRankBy === 'poin' ? 'bx-trophy text-emerald-700' : (filterRankBy === 'konsistensi' ? 'bx-flame text-amber-600' : 'bx-target-lock text-indigo-700')"
          ></i>
          <div class="text-[11px] leading-snug">
            <span class="font-bold block">
              {{ filterRankBy === 'poin' ? 'Metode Akumulasi Skor Poin:' : (filterRankBy === 'konsistensi' ? 'Metode Kedisiplinan & Konsistensi:' : 'Metode Formula Juara Kombinasi:') }}
            </span>
            <span class="text-slate-600">
              {{ filterRankBy === 'poin' 
                ? `Peringkat berdasar total perolehan poin ${currentAspekObj?.label}. Semakin banyak capaian, semakin tinggi peringkat.` 
                : (filterRankBy === 'konsistensi' 
                    ? `Mengutamakan rutinitas & jumlah hari aktif anak dalam menjalankan amalan ${currentAspekObj?.label}.` 
                    : `Kombinasi seimbang antara akumulasi perolehan poin dan rutinitas harian anak.`) }}
            </span>
          </div>
        </div>

        <!-- PODIUM TOP 3 KOMBINASI -->
        <div v-if="sortedRankings.length > 0" class="bg-gradient-to-b from-emerald-950 via-slate-900 to-slate-900 text-white rounded-2xl p-4 shadow-sm space-y-4">
          <div class="text-center">
            <span class="text-[10px] text-emerald-300 font-bold tracking-widest uppercase">
              Top 3 Prestasi {{ currentAspekObj?.label }}
            </span>
            <h4 class="text-sm font-bold text-white mt-0.5">
              {{ activeHalaqoh && activeHalaqoh.id !== 'ALL' ? activeHalaqoh.nama : activeGradeLabel }}
            </h4>
          </div>

          <div class="grid grid-cols-3 gap-2 pt-2 items-end">
            <!-- Rank 2 -->
            <div class="flex flex-col items-center text-center">
              <template v-if="topRank2">
                <div class="relative">
                  <div class="w-12 h-12 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center font-bold text-sm shadow-md ring-2 ring-slate-300">
                    {{ getInitials(topRank2.nama) }}
                  </div>
                  <span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-300 text-slate-800 text-[10px] font-black flex items-center justify-center shadow-xs">
                    2
                  </span>
                </div>
                <span class="text-xs font-bold text-white mt-2 max-w-[85px] truncate block">{{ topRank2.nama }}</span>
                <span class="text-[10px] text-slate-300 font-semibold">{{ topRank2.display_val }} {{ topRank2.display_unit }}</span>
                <div class="w-full h-14 bg-white/10 rounded-t-xl mt-1.5 flex items-center justify-center text-[11px] font-bold text-slate-300">
                  Perak
                </div>
              </template>
              <div v-else class="h-20 flex items-center justify-center text-[10px] text-white/40">-</div>
            </div>

            <!-- Rank 1 -->
            <div class="flex flex-col items-center text-center">
              <template v-if="topRank1">
                <div class="relative">
                  <div class="w-14 h-14 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center font-black text-base shadow-lg ring-4 ring-amber-300/40">
                    {{ getInitials(topRank1.nama) }}
                  </div>
                  <i class="bx bxs-crown text-amber-300 text-xl absolute -top-4 left-1/2 -translate-x-1/2"></i>
                  <span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-400 text-amber-950 text-[10px] font-black flex items-center justify-center shadow-xs">
                    1
                  </span>
                </div>
                <span class="text-xs font-extrabold text-white mt-2 max-w-[95px] truncate block">{{ topRank1.nama }}</span>
                <span class="text-[11px] text-amber-300 font-bold">{{ topRank1.display_val }} {{ topRank1.display_unit }}</span>
                <div class="w-full h-20 bg-amber-400/20 border-t-2 border-amber-300 rounded-t-xl mt-1.5 flex items-center justify-center text-xs font-extrabold text-amber-300">
                  Juara 1
                </div>
              </template>
              <div v-else class="h-24 flex items-center justify-center text-[10px] text-white/40">-</div>
            </div>

            <!-- Rank 3 -->
            <div class="flex flex-col items-center text-center">
              <template v-if="topRank3">
                <div class="relative">
                  <div class="w-12 h-12 rounded-full bg-amber-700 text-amber-100 flex items-center justify-center font-bold text-sm shadow-md ring-2 ring-amber-600">
                    {{ getInitials(topRank3.nama) }}
                  </div>
                  <span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-600 text-white text-[10px] font-black flex items-center justify-center shadow-xs">
                    3
                  </span>
                </div>
                <span class="text-xs font-bold text-white mt-2 max-w-[85px] truncate block">{{ topRank3.nama }}</span>
                <span class="text-[10px] text-amber-200 font-semibold">{{ topRank3.display_val }} {{ topRank3.display_unit }}</span>
                <div class="w-full h-10 bg-white/10 rounded-t-xl mt-1.5 flex items-center justify-center text-[11px] font-bold text-amber-400">
                  Perunggu
                </div>
              </template>
              <div v-else class="h-16 flex items-center justify-center text-[10px] text-white/40">-</div>
            </div>
          </div>
        </div>

        <!-- LIST PERINGKAT LENGKAP -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2.5">
          <div class="flex items-center justify-between pb-1">
            <h4 class="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Daftar Peringkat ({{ sortedRankings.length }} Siswa)
            </h4>
            <span class="text-[11px] text-slate-400">{{ currentAspekObj?.label }} • {{ filterRankBy }}</span>
          </div>

          <div v-if="sortedRankings.length > 0" class="space-y-1.5">
            <div 
              v-for="item in sortedRankings" 
              :key="item.santri_id"
              class="flex items-center justify-between p-2.5 rounded-xl border transition-colors"
              :class="item.is_my_child ? 'bg-emerald-50/80 border-emerald-300 shadow-xs ring-1 ring-emerald-300' : 'bg-slate-50 border-slate-100'"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <div 
                  class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0"
                  :class="item.rank === 1 ? 'bg-amber-400 text-amber-950' : (item.rank === 2 ? 'bg-slate-300 text-slate-800' : (item.rank === 3 ? 'bg-amber-700 text-white' : 'bg-slate-200 text-slate-700'))"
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
                  <span class="text-[10px] text-slate-500 block mt-0.5 truncate max-w-[210px]">
                    {{ item.display_sub }}
                  </span>
                  <!-- Chips info jika ada -->
                  <div v-if="item.chips && item.chips.length > 0" class="flex items-center gap-1 mt-1 overflow-x-auto no-scrollbar">
                    <span 
                      v-for="(chip, cIdx) in item.chips" 
                      :key="cIdx"
                      class="text-[9px] px-1.5 py-0.2 rounded bg-white text-slate-600 border border-slate-200 font-medium whitespace-nowrap"
                    >
                      {{ chip.label }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="text-right flex-shrink-0 ml-2">
                <span class="text-sm font-extrabold text-emerald-950 block">{{ item.display_val }}</span>
                <span class="text-[9px] text-slate-500 font-medium">{{ item.display_unit }}</span>
              </div>
            </div>
          </div>

          <div v-else class="text-center py-8 text-slate-400 space-y-2">
            <i class="bx bx-award text-4xl text-slate-300"></i>
            <p class="text-xs font-semibold text-slate-600">Belum Ada Data Peringkat</p>
            <p class="text-[11px] text-slate-400 max-w-xs mx-auto">
              Tidak ada data aktivitas untuk aspek {{ currentAspekObj?.label }} pada periode ini.
            </p>
          </div>
        </div>

      </section>

    </main>

    <!-- CHILD SELECTOR -->
    <StudentSelector
      :show="showChildModal"
      :students="students"
      :selected="currentStudent"
      @close="showChildModal = false"
      @select="handleSelectStudent"
    />

    <!-- HALAQOH SELECTOR (OPSI B) -->
    <HalaqohSelector
      :show="showHalaqohModal"
      :halaqoh-list="halaqohList"
      :selected="activeHalaqoh"
      :current-student="currentStudent"
      :active-grade-label="activeGradeLabel"
      @close="showHalaqohModal = false"
      @select="handleSelectHalaqoh"
    />

    <!-- PANGGILAN MODAL -->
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
import StudentSelector from '../components/StudentSelector.vue'
import HalaqohSelector from '../components/HalaqohSelector.vue'
import PanggilanModal from '../components/PanggilanModal.vue'

const router = useRouter()

// State Navigasi & Siswa
const activeSubTab = ref('linimasa') // 'linimasa' | 'rankings'
const loading = ref(true)
const loadingStudent = ref(false)

const students = ref([])
const currentStudent = ref(null)
const showChildModal = ref(false)
const showPanggilanModal = ref(false)
const unreadCount = ref(0)
const isRinging = ref(false)

// State Halaqoh (Opsi B)
const halaqohList = ref([])
const activeHalaqoh = ref(null)
const showHalaqohModal = ref(false)

// State Linimasa
const feedList = ref([])
const myStudentFeed = ref(null)

// State Filter Papan Prestasi (Periode, Aspek, Kriteria)
const periode = ref('harian') // 'harian' | 'mingguan' | 'bulanan'
const filterAspek = ref('all') // 'all' | 'tahfidz' | 'daily' | 'sholat' | 'buku' | 'bantu_ortu' | 'gadget' | 'wazifah'
const filterRankBy = ref('poin') // 'poin' | 'konsistensi' | 'kombinasi'
const rawRankings = ref([])

// Daftar Pilihan Filter Aspek Amalan (Daily & Tahfidz)
const aspekList = [
  { key: 'all', label: 'Semua', icon: 'bx-sparkles', sub: 'Tahfidz + Daily' },
  { key: 'tahfidz', label: 'Tahfidz', icon: 'bx-book-open', sub: 'Hafalan Qur\'an' },
  { key: 'daily', label: 'Daily', icon: 'bx-home-alt', sub: 'Semua Amalan Rumah' },
  { key: 'sholat', label: 'Sholat', icon: 'bx-sun', sub: 'Ibadah Fardhu' },
  { key: 'buku', label: 'Buku Bacaan', icon: 'bx-bookmark', sub: 'Literasi' },
  { key: 'bantu_ortu', label: 'Membantu Ortu', icon: 'bx-heart', sub: 'Bakti Rumah' },
  { key: 'gadget', label: 'Bebas Gadget', icon: 'bx-mobile-vibration', sub: 'Disiplin Layar' },
  { key: 'wazifah', label: 'Wazifah', icon: 'bx-check-circle', sub: 'Tugas Rumah' },
]

// Daftar Kriteria Pengurutan
const kriteriaList = [
  { key: 'poin', label: 'Poin', icon: 'bx-trophy', desc: 'Akumulasi Skor' },
  { key: 'konsistensi', label: 'Konsistensi', icon: 'bx-flame', desc: 'Rutin & Rajin' },
  { key: 'kombinasi', label: 'Kombinasi', icon: 'bx-target-lock', desc: 'Poin + Rutinitas' },
]

// Computed Label Kelas
const activeGradeLabel = computed(() => {
  if (currentStudent.value?.grade) {
    const g = currentStudent.value.grade
    return `Kelas ${g.level} ${g.label} - ${g.laqob}`
  }
  return 'Feed Siswa'
})

// Apakah halaqoh terpilih saat ini merupakan halaqoh ananda
const isCurrentStudentHalaqoh = computed(() => {
  if (!activeHalaqoh.value || activeHalaqoh.value.id === 'ALL') return false
  const studentHalaqohId = currentStudent.value?.halaqoh || currentStudent.value?.halaqohDetail?.id
  return studentHalaqohId != null && String(activeHalaqoh.value.id) === String(studentHalaqohId)
})

const currentAspekObj = computed(() => {
  return aspekList.find(a => a.key === filterAspek.value) || aspekList[0]
})

const getInitials = (nama) => {
  if (!nama) return 'ST'
  const parts = nama.trim().split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return nama.substring(0, 2).toUpperCase()
}

// =========================================================================
// COMPUTED SORTED RANKINGS BERDASARKAN FILTER ASPEK & KRITERIA PENGURUTAN
// =========================================================================
const sortedRankings = computed(() => {
  const list = rawRankings.value || []
  if (list.length === 0) return []

  // 1. Filter santri berdasarkan keaktifan di aspek yang dipilih
  const filtered = list.filter((r) => {
    if (filterAspek.value === 'tahfidz') {
      return (Number(r.skor_setoran) || 0) > 0 || (Number(r.total_setoran_count) || 0) > 0
    }
    if (filterAspek.value === 'daily') {
      return (Number(r.skor_daily) || 0) > 0 || (Number(r.hari_aktif_daily) || 0) > 0 || (Number(r.total_sholat) || 0) > 0 || (Number(r.total_halaman_buku) || 0) > 0
    }
    if (filterAspek.value === 'sholat') {
      return (Number(r.total_sholat) || 0) > 0 || (Number(r.skor_sholat) || 0) > 0
    }
    if (filterAspek.value === 'buku') {
      return (Number(r.total_halaman_buku) || 0) > 0 || (Number(r.skor_buku) || 0) > 0
    }
    if (filterAspek.value === 'bantu_ortu') {
      return (Number(r.skor_bantu_ortu) || 0) > 0
    }
    if (filterAspek.value === 'gadget') {
      return (Number(r.hari_bebas_gadget) || 0) > 0 || (Number(r.skor_gadget) || 0) > 0
    }
    if (filterAspek.value === 'wazifah') {
      return (Number(r.wazifah_selesai_count) || 0) > 0
    }
    // 'all'
    return (Number(r.total_skor) || 0) > 0 || (Number(r.total_setoran_count) || 0) > 0 || (Number(r.total_sholat) || 0) > 0 || (Number(r.total_halaman_buku) || 0) > 0
  })

  // 2. Format nilai display, unit, deskripsi sub, sort_metric, dan chips
  const mapped = filtered.map((r) => {
    let displayVal = Number(r.total_skor) || 0
    let displayUnit = 'Pts'
    let displaySub = `${r.total_halaman_buku || 0} Hal Buku • ${r.total_sholat || 0} Sholat • ${r.skor_setoran || 0} pts Setoran`
    let sortMetric = displayVal
    let chips = []

    if (filterAspek.value === 'tahfidz') {
      const skorSetoran = Number(r.skor_setoran) || 0
      const setoranCount = Number(r.total_setoran_count) || 0
      const hariSetor = Number(r.hari_setor_count) || (setoranCount > 0 ? Math.min(setoranCount, 7) : 0)
      const skorKonsistensi = Number(r.skor_konsistensi) || (hariSetor * 20 + setoranCount * 10)
      const skorKombinasi = Number(r.skor_kombinasi_tahfidz) || (skorSetoran + skorKonsistensi)

      chips = [
        { label: `📜 ${setoranCount}x Setoran` },
        { label: `📅 ${hariSetor} Hari Aktif` },
      ]

      if (filterRankBy.value === 'konsistensi') {
        displayVal = setoranCount
        displayUnit = 'x Setor'
        displaySub = `${hariSetor} hari aktif setor hafalan • ${skorSetoran} poin tahfidz`
        sortMetric = setoranCount * 1000 + hariSetor * 50 + skorSetoran
      } else if (filterRankBy.value === 'kombinasi') {
        displayVal = skorKombinasi
        displayUnit = 'Skor'
        displaySub = `${skorSetoran} poin hafalan • ${setoranCount}x setoran rutin`
        sortMetric = skorKombinasi
      } else {
        displayVal = skorSetoran
        displayUnit = 'Pts'
        displaySub = `${setoranCount}x setoran • ${r.total_halaman_ziyadah || 0} hal ziyadah`
        sortMetric = skorSetoran
      }
    } else if (filterAspek.value === 'daily') {
      const skorDaily = Number(r.skor_daily) || 0
      const hariAktif = Number(r.hari_aktif_daily) || 0
      const totalSholat = Number(r.total_sholat) || 0
      const skorKonsistensi = Number(r.skor_konsistensi_daily) || (hariAktif * 20 + totalSholat * 5)
      const skorKombinasi = Number(r.skor_kombinasi_daily) || (skorDaily + skorKonsistensi)

      chips = [
        { label: `🕌 ${totalSholat} Sholat` },
        { label: `📖 ${r.total_halaman_buku || 0} Hal` },
        { label: `📅 ${hariAktif} Hari` },
      ]

      if (filterRankBy.value === 'konsistensi') {
        displayVal = hariAktif
        displayUnit = 'Hari Aktif'
        displaySub = `${totalSholat}x waktu sholat • ${skorDaily} poin amalan rumah`
        sortMetric = hariAktif * 1000 + totalSholat * 20 + skorDaily
      } else if (filterRankBy.value === 'kombinasi') {
        displayVal = skorKombinasi
        displayUnit = 'Skor'
        displaySub = `${skorDaily} poin amalan • ${hariAktif} hari aktif di rumah`
        sortMetric = skorKombinasi
      } else {
        displayVal = skorDaily
        displayUnit = 'Pts'
        displaySub = `Sholat: ${r.skor_sholat || 0} • Buku: ${r.skor_buku || 0} • Bantu: ${r.skor_bantu_ortu || 0}`
        sortMetric = skorDaily
      }
    } else if (filterAspek.value === 'sholat') {
      const totalSholat = Number(r.total_sholat) || 0
      const skorSholat = Number(r.skor_sholat) || (totalSholat * 5)
      const skorKombinasi = skorSholat + (totalSholat * 10)

      chips = [
        { label: `🕌 ${totalSholat}x Sholat` },
        { label: `⭐ ${skorSholat} Pts` },
      ]

      if (filterRankBy.value === 'konsistensi') {
        displayVal = totalSholat
        displayUnit = 'x Sholat'
        displaySub = `Kedisiplinan 5 waktu fardhu • ${skorSholat} poin`
        sortMetric = totalSholat * 100 + skorSholat
      } else if (filterRankBy.value === 'kombinasi') {
        displayVal = skorKombinasi
        displayUnit = 'Skor'
        displaySub = `${totalSholat}x waktu sholat • ${skorSholat} poin tertunaikan`
        sortMetric = skorKombinasi
      } else {
        displayVal = skorSholat
        displayUnit = 'Pts'
        displaySub = `${totalSholat}x waktu sholat fardhu tertunaikan`
        sortMetric = skorSholat
      }
    } else if (filterAspek.value === 'buku') {
      const totalHalaman = Number(r.total_halaman_buku) || 0
      const skorBuku = Number(r.skor_buku) || (totalHalaman * 5)
      const skorKombinasi = skorBuku + (totalHalaman * 5)

      chips = [
        { label: `📖 ${totalHalaman} Halaman` },
        { label: `📚 Literasi` },
      ]

      if (filterRankBy.value === 'konsistensi') {
        displayVal = totalHalaman
        displayUnit = 'Halaman'
        displaySub = `Literasi membaca buku • ${skorBuku} poin`
        sortMetric = totalHalaman * 100 + skorBuku
      } else if (filterRankBy.value === 'kombinasi') {
        displayVal = skorKombinasi
        displayUnit = 'Skor'
        displaySub = `${totalHalaman} halaman dibaca • ${skorBuku} poin literasi`
        sortMetric = skorKombinasi
      } else {
        displayVal = skorBuku
        displayUnit = 'Pts'
        displaySub = `${totalHalaman} halaman buku pelajaran tuntas dibaca`
        sortMetric = skorBuku
      }
    } else if (filterAspek.value === 'bantu_ortu') {
      const skorBantu = Number(r.skor_bantu_ortu) || 0
      const hariBantu = Math.max(1, Math.round(skorBantu / 10))
      const skorKombinasi = skorBantu + (hariBantu * 15)

      chips = [
        { label: `🤝 ${hariBantu} Aktivitas Membantu` },
        { label: `🏡 Bakti di Rumah` },
      ]

      if (filterRankBy.value === 'konsistensi') {
        displayVal = hariBantu
        displayUnit = 'Aktivitas'
        displaySub = `Kedisiplinan berbakti membantu orang tua • ${skorBantu} pts`
        sortMetric = hariBantu * 100 + skorBantu
      } else if (filterRankBy.value === 'kombinasi') {
        displayVal = skorKombinasi
        displayUnit = 'Skor'
        displaySub = `${hariBantu} aktivitas berbakti • ${skorBantu} poin akhlak`
        sortMetric = skorKombinasi
      } else {
        displayVal = skorBantu
        displayUnit = 'Pts'
        displaySub = `${hariBantu} aktivitas membantu pekerjaan di rumah`
        sortMetric = skorBantu
      }
    } else if (filterAspek.value === 'gadget') {
      const hariBebas = Number(r.hari_bebas_gadget) || 0
      const skorGadget = Number(r.skor_gadget) || (hariBebas * 5)
      const skorKombinasi = skorGadget + (hariBebas * 10)

      chips = [
        { label: `📱 ${hariBebas} Hari No Gadget` },
        { label: `🛡️ Disiplin Layar` },
      ]

      if (filterRankBy.value === 'konsistensi') {
        displayVal = hariBebas
        displayUnit = 'Hari Bebas'
        displaySub = `Kedisiplinan pembatasan gadget / HP • ${skorGadget} pts`
        sortMetric = hariBebas * 100 + skorGadget
      } else if (filterRankBy.value === 'kombinasi') {
        displayVal = skorKombinasi
        displayUnit = 'Skor'
        displaySub = `${hariBebas} hari tanpa gadget • ${skorGadget} poin karakter`
        sortMetric = skorKombinasi
      } else {
        displayVal = skorGadget
        displayUnit = 'Pts'
        displaySub = `${hariBebas} hari tidak bermain gadget / HP`
        sortMetric = skorGadget
      }
    } else if (filterAspek.value === 'wazifah') {
      const wazifahCount = Number(r.wazifah_selesai_count) || 0
      const skorWazifah = (wazifahCount * 15)
      const skorKombinasi = skorWazifah + (wazifahCount * 10)

      chips = [
        { label: `✅ ${wazifahCount} Tugas Tuntas` },
        { label: `📝 Wazifah Mandiri` },
      ]

      if (filterRankBy.value === 'konsistensi') {
        displayVal = wazifahCount
        displayUnit = 'Tugas Selesai'
        displaySub = `Kemandirian menyelesaikan tugas wazifah • ${skorWazifah} pts`
        sortMetric = wazifahCount * 100 + skorWazifah
      } else if (filterRankBy.value === 'kombinasi') {
        displayVal = skorKombinasi
        displayUnit = 'Skor'
        displaySub = `${wazifahCount} tugas selesai • ${skorWazifah} poin wazifah`
        sortMetric = skorKombinasi
      } else {
        displayVal = skorWazifah
        displayUnit = 'Pts'
        displaySub = `${wazifahCount} tugas wazifah mandiri tuntas dikerjakan`
        sortMetric = skorWazifah
      }
    } else {
      // 'all'
      const totalSkor = Number(r.total_skor) || 0
      const totalHariAktif = (Number(r.hari_aktif_daily) || 0) + (Number(r.hari_setor_count) || 0)
      const skorKonsistensi = (totalHariAktif * 15) + (((Number(r.total_setoran_count) || 0) + (Number(r.total_sholat) || 0)) * 5)
      const skorKombinasi = totalSkor + skorKonsistensi

      chips = [
        { label: `📖 ${r.total_halaman_buku || 0} Hal` },
        { label: `🕌 ${r.total_sholat || 0} Sholat` },
        { label: `📜 ${r.total_setoran_count || 0}x Setoran` },
      ]

      if (filterRankBy.value === 'konsistensi') {
        displayVal = totalHariAktif
        displayUnit = 'Hari Aktif'
        displaySub = `${r.total_setoran_count || 0}x setoran • ${r.total_sholat || 0}x sholat • ${totalSkor} poin`
        sortMetric = totalHariAktif * 1000 + (Number(r.total_setoran_count) || 0) * 50 + totalSkor
      } else if (filterRankBy.value === 'kombinasi') {
        displayVal = skorKombinasi
        displayUnit = 'Skor'
        displaySub = `${totalSkor} poin total • ${totalHariAktif} hari aktif amalan`
        sortMetric = skorKombinasi
      } else {
        displayVal = totalSkor
        displayUnit = 'Pts'
        displaySub = `${r.total_halaman_buku || 0} Hal Buku • ${r.total_sholat || 0} Sholat • ${r.skor_setoran || 0} pts Setoran`
        sortMetric = totalSkor
      }
    }

    return {
      ...r,
      display_val: displayVal,
      display_unit: displayUnit,
      display_sub: displaySub,
      sort_metric: sortMetric,
      chips,
    }
  })

  // 3. Urutkan berdasarkan sort_metric tertinggi
  mapped.sort((a, b) => {
    if (b.sort_metric !== a.sort_metric) {
      return b.sort_metric - a.sort_metric
    }
    return (Number(b.total_skor) || 0) - (Number(a.total_skor) || 0)
  })

  // 4. Beri peringkat nomor (rank 1, 2, 3...)
  return mapped.map((item, index) => ({
    ...item,
    rank: index + 1,
  }))
})

const topRank1 = computed(() => sortedRankings.value[0] || null)
const topRank2 = computed(() => sortedRankings.value[1] || null)
const topRank3 = computed(() => sortedRankings.value[2] || null)

// Methods
const switchSubTab = (sub) => {
  activeSubTab.value = sub
  if (sub === 'rankings') {
    loadFeedAndRankings()
  }
}

const switchPeriode = (p) => {
  periode.value = p
  loadFeedAndRankings()
}

const handleSelectHalaqoh = (h) => {
  activeHalaqoh.value = h
  showHalaqohModal.value = false
  loadFeedAndRankings()
}

const handleSelectStudent = (student) => {
  currentStudent.value = student
  showChildModal.value = false
  // Reset halaqoh agar mengikuti halaqoh default anak yang baru
  activeHalaqoh.value = null
  loadFeedAndRankings()
}

const hitungSholat = (ar) => {
  if (!ar) return 0
  let count = 0
  if (ar.sholat_subuh) count++
  if (ar.sholat_dzuhur) count++
  if (ar.sholat_ashar) count++
  if (ar.sholat_maghrib) count++
  if (ar.sholat_isya) count++
  return count
}

const hitungBuku = (ar) => {
  if (!ar || !Array.isArray(ar.buku_dibaca)) return 0
  let total = 0
  for (const b of ar.buku_dibaca) {
    if (b.total_halaman && !isNaN(b.total_halaman)) {
      total += Number(b.total_halaman)
    } else if (b.halaman_mulai && b.halaman_selesai) {
      total += Math.max(0, Number(b.halaman_selesai) - Number(b.halaman_mulai) + 1)
    }
  }
  return total
}

// Toggle Doa & Apresiasi (Like)
const handleToggleLike = async (item) => {
  if (!item || item.likeLoading) return
  item.likeLoading = true

  const previousIsLiked = item.is_liked
  const previousCount = Number(item.likes_count) || 0

  // Optimistic update
  item.is_liked = !previousIsLiked
  item.likes_count = item.is_liked ? previousCount + 1 : Math.max(0, previousCount - 1)

  // Sinkronkan state antara kartu ananda dan item di list jika sama
  if (myStudentFeed.value && (item.santri_id == myStudentFeed.value.santri_id || item.id == myStudentFeed.value.id)) {
    myStudentFeed.value.is_liked = item.is_liked
    myStudentFeed.value.likes_count = item.likes_count
  }
  const feedMatch = feedList.value.find(f => (f.santri_id == item.santri_id || f.id == item.id))
  if (feedMatch && feedMatch !== item) {
    feedMatch.is_liked = item.is_liked
    feedMatch.likes_count = item.likes_count
  }

  try {
    const res = await api.post('/akademik/feed/like', {
      target_student_id: item.santri_id || item.id,
      feed_date: item.feed_date,
      feed_item_id: item.feed_item_id,
      student: currentStudent.value?.kode,
    })

    if (res.data?.status === 'success' && res.data.data) {
      const newIsLiked = !!res.data.data.is_liked
      const newCount = Number(res.data.data.likes_count) || 0

      item.is_liked = newIsLiked
      item.likes_count = newCount

      if (myStudentFeed.value && (item.santri_id == myStudentFeed.value.santri_id || item.id == myStudentFeed.value.id)) {
        myStudentFeed.value.is_liked = newIsLiked
        myStudentFeed.value.likes_count = newCount
      }
      if (feedMatch) {
        feedMatch.is_liked = newIsLiked
        feedMatch.likes_count = newCount
      }
    }
  } catch (e) {
    console.error('Gagal memproses doa & apresiasi:', e)
    // Rollback jika error
    item.is_liked = previousIsLiked
    item.likes_count = previousCount

    if (myStudentFeed.value && (item.santri_id == myStudentFeed.value.santri_id || item.id == myStudentFeed.value.id)) {
      myStudentFeed.value.is_liked = previousIsLiked
      myStudentFeed.value.likes_count = previousCount
    }
    if (feedMatch) {
      feedMatch.is_liked = previousIsLiked
      feedMatch.likes_count = previousCount
    }
  } finally {
    item.likeLoading = false
  }
}

// Load Feed & Rankings
const loadFeedAndRankings = async () => {
  try {
    loading.value = true
    const payload = {
      student: currentStudent.value?.kode,
      periode: periode.value,
      filter_rank: filterRankBy.value,
      filter_aspek: filterAspek.value,
      filter_rank_daily: filterRankBy.value,
      filter_aspek_daily: filterAspek.value,
    }

    if (activeHalaqoh.value && activeHalaqoh.value.id !== 'ALL') {
      payload.halaqoh = activeHalaqoh.value.id
    } else if (activeHalaqoh.value && activeHalaqoh.value.id === 'ALL') {
      payload.halaqoh = 'ALL'
    }

    const res = await api.post('/akademik/feed', payload)

    if (res.data?.status === 'success') {
      // 0. Sinkronkan Data Siswa Aktif (termasuk data halaqoh)
      if (res.data.active_student) {
        currentStudent.value = {
          ...currentStudent.value,
          ...res.data.active_student
        }
      }

      // 1. Data Halaqoh List & Active Halaqoh
      if (res.data.halaqoh_list) {
        halaqohList.value = res.data.halaqoh_list
      }
      if (!activeHalaqoh.value && res.data.active_halaqoh) {
        activeHalaqoh.value = res.data.active_halaqoh
      }

      // 2. Data Feed Linimasa
      const rawFeed = res.data.feed || []
      feedList.value = rawFeed.filter(item => {
        return !!item.today_monitoring || !!item.today_aktivitas_rumah || !!(item.today_wazifah && (item.today_wazifah.status_selesai || item.today_wazifah.catatan_wali))
      }).map(item => ({
        ...item,
        is_liked: !!item.is_liked,
        likes_count: Number(item.likes_count) || 0,
        likeLoading: false
      }))

      if (res.data.my_student_feed) {
        myStudentFeed.value = {
          ...res.data.my_student_feed,
          is_liked: !!res.data.my_student_feed.is_liked,
          likes_count: Number(res.data.my_student_feed.likes_count) || 0,
          likeLoading: false
        }
      } else if (currentStudent.value) {
        myStudentFeed.value = rawFeed.find(f => (f.santri_id == currentStudent.value.id || f.id == currentStudent.value.id)) || null
      }

      // 3. Raw Data Rankings untuk dihitung di computed
      rawRankings.value = res.data.rankings || res.data.rankings_kombinasi || []
    }
  } catch (e) {
    console.error('Failed to load feed & rankings:', e)
  } finally {
    loading.value = false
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
const formatMateri = (m) => {
  if (!m) return '-'
  if (m.jenis_setoran === 'pratilawah') {
    return `Pra-Tilawah Hal. ${m.halaman || '-'}`
  }
  const surahName = m.ziyadah_surah?.nama_latin || m.murajaah_surah?.nama_latin || 'Surah'
  const mulai = m.ziyadah_ayat_mulai || m.murajaah_ayat_mulai || 1
  const selesai = m.ziyadah_ayat_selesai || m.murajaah_ayat_selesai || mulai
  const jenis = m.jenis_setoran === 'ziyadah' ? 'Ziyadah' : 'Murajaah'
  return `${jenis}: QS. ${surahName} : Ayat ${mulai} - ${selesai}`
}

// Format Predikat / Taqdir
const formatTaqdir = (t) => {
  if (!t) return '-'
  const str = String(t).trim()
  if (!isNaN(str)) {
    return `Nilai : ${str}`
  }
  const m = str.match(/^nilai\s*:?\s*(\d+)/i)
  if (m) {
    return `Nilai : ${m[1]}`
  }
  return str
}

// Format Kelancaran
const formatKelancaran = (k) => {
  if (!k) return ''
  const str = String(k).trim()
  return str.charAt(0).toUpperCase() + str.slice(1)
}

onMounted(async () => {
  await fetchStudents()
  await loadFeedAndRankings()
})
</script>
