<template>
  <div class="relative flex min-h-screen w-full max-w-[430px] mx-auto flex-col bg-[#f8f9fc] overflow-x-hidden pb-36 text-slate-800">
    
    <!-- HEADER PORTAL SISWA -->
    <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-[0_1px_8px_rgba(0,0,0,0.03)]">
      <div class="h-16 px-4 flex items-center justify-between gap-2 max-w-[430px] mx-auto">
        <!-- Tombol Kembali & Info Halaman -->
        <div class="flex items-center gap-2.5 min-w-0 flex-1">
          <button 
            @click="router.back()"
            class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer"
            title="Kembali"
          >
            <i class="bx bx-arrow-back text-lg"></i>
          </button>

          <div class="flex flex-col min-w-0">
            <h1 class="font-bold text-sm text-slate-900 truncate">
              Riwayat &amp; Analisis Siswa
            </h1>
            <p class="text-[11px] text-slate-500 font-medium truncate">
              Kelas {{ currentStudent?.grade?.label || currentStudent?.kelas || '1' }} • {{ currentStudent?.halaqohDetail?.nama || 'Halaqoh Santri' }}
            </p>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center gap-1.5 flex-shrink-0">
          <!-- Toggle Chart Mode -->
          <button
            @click="showChartSection = !showChartSection"
            class="w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
            :class="showChartSection ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
            title="Tampilkan / Sembunyikan Grafik Tren"
          >
            <i class="bx bx-line-chart text-lg"></i>
          </button>

          <!-- Download PDF Rekap -->
          <button
            @click="exportPdfReport"
            :disabled="loading"
            class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-800 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
            title="Unduh Laporan PDF"
          >
            <i class="bx bxs-file-pdf text-lg"></i>
          </button>

          <!-- Refresh -->
          <button
            @click="fetchRiwayat"
            class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-emerald-800 flex items-center justify-center transition-colors cursor-pointer"
            title="Muat Ulang Data"
          >
            <i class="bx bx-refresh text-xl" :class="{ 'animate-spin': loading }"></i>
          </button>
        </div>
      </div>
    </header>

    <!-- CONTENT BODY -->
    <main class="flex-1 p-4 space-y-4">

      <!-- 1. CARD PROFIL SISWA & SMART DATE RANGE FILTER -->
      <section class="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-3.5">
        <!-- Santri Header & Quick Switch -->
        <div class="flex items-center justify-between gap-2.5">
          <div class="flex items-center gap-3 min-w-0">
            <div class="relative flex-shrink-0 cursor-pointer" @click="showChildModal = true">
              <template v-if="loadingStudent">
                <div class="w-12 h-12 rounded-2xl bg-slate-200 animate-pulse"></div>
              </template>
              <template v-else>
                <div class="w-12 h-12 rounded-2xl bg-emerald-800 text-emerald-100 flex items-center justify-center font-bold text-base shadow-sm ring-2 ring-emerald-50">
                  {{ currentStudent?.nama ? getInitials(currentStudent.nama) : 'ST' }}
                </div>
              </template>
              <span class="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white"></span>
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <h2 class="font-bold text-sm text-slate-900 truncate">
                  {{ currentStudent?.nama || 'Pilih Santri' }}
                </h2>
                <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                  Aktif
                </span>
              </div>
              <p class="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                NIS: {{ currentStudent?.nis || '-' }} • Kelas {{ currentStudent?.grade?.label || currentStudent?.kelas || '1' }}
              </p>
            </div>
          </div>

          <!-- Quick Switch Santri Pill -->
          <button 
            type="button"
            @click="showChildModal = true"
            class="h-8 px-3 rounded-full bg-slate-100 hover:bg-emerald-50 text-emerald-800 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer shrink-0"
          >
            <span>Ganti</span>
            <i class="bx bx-chevron-down text-base"></i>
          </button>
        </div>

        <!-- Quick Preset Filter Chips -->
        <div class="pt-1 border-t border-slate-100">
          <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Preset Rentang Waktu
          </span>
          <div class="flex items-center gap-1.5 overflow-x-auto pb-1 text-nowrap no-scrollbar">
            <button
              v-for="p in presetOptions"
              :key="p.key"
              type="button"
              @click="applyPreset(p)"
              class="px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex-shrink-0"
              :class="activePreset === p.key 
                ? 'bg-emerald-800 text-white shadow-xs' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
            >
              {{ p.label }}
            </button>
          </div>
        </div>

        <!-- Date Range Selector Inputs -->
        <div class="bg-slate-50/80 rounded-xl p-3 space-y-2.5 border border-slate-100">
          <div class="grid grid-cols-2 gap-2">
            <!-- Dari Tanggal -->
            <div class="space-y-1">
              <span class="text-[10px] font-semibold text-slate-500 block">Dari Tanggal</span>
              <div class="flex items-center gap-1.5 px-2.5 py-1.5 bg-white rounded-lg border border-slate-200/80 shadow-2xs">
                <i class="bx bx-calendar text-emerald-700 text-sm"></i>
                <input
                  type="date"
                  v-model="startDate"
                  @change="activePreset = 'custom'"
                  class="w-full text-xs font-semibold text-slate-800 bg-transparent outline-none"
                />
              </div>
            </div>

            <!-- Sampai Tanggal -->
            <div class="space-y-1">
              <span class="text-[10px] font-semibold text-slate-500 block">Sampai Tanggal</span>
              <div class="flex items-center gap-1.5 px-2.5 py-1.5 bg-white rounded-lg border border-slate-200/80 shadow-2xs">
                <i class="bx bx-calendar-check text-emerald-700 text-sm"></i>
                <input
                  type="date"
                  v-model="endDate"
                  @change="activePreset = 'custom'"
                  class="w-full text-xs font-semibold text-slate-800 bg-transparent outline-none"
                />
              </div>
            </div>
          </div>

          <button 
            type="button"
            @click="fetchRiwayat"
            class="w-full h-10 bg-emerald-800 hover:bg-emerald-900 active:scale-[0.99] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <i class="bx bx-filter-alt text-base"></i>
            <span>Terapkan Rentang Evaluasi</span>
          </button>
        </div>
      </section>

      <!-- LOADING STATE -->
      <div v-if="loading" class="py-16 text-center space-y-3">
        <div class="w-10 h-10 border-3 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p class="text-xs text-slate-500 font-medium">Memuat riwayat dan kalkulasi evaluasi santri...</p>
      </div>

      <template v-else>
        <!-- 2. KPI SUMMARY CARDS (4 CARDS GRID) -->
        <section class="space-y-2">
          <div class="flex items-center justify-between px-1">
            <h3 class="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <i class="bx bx-trophy text-emerald-700 text-base"></i>
              <span>Ringkasan Mutaba'ah</span>
            </h3>
            <span class="text-[11px] text-slate-500 font-medium">
              {{ ringkasan.total_hari }} Hari Terpilih
            </span>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <!-- Card 1: Total Poin -->
            <div class="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-2xs flex flex-col justify-between space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-medium text-slate-500">Total Poin</span>
                <div class="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center text-base">
                  <i class="bx bxs-star"></i>
                </div>
              </div>
              <div>
                <div class="flex items-baseline gap-1">
                  <span class="text-2xl font-black text-emerald-800">
                    {{ ringkasan.total_poin.toLocaleString() }}
                  </span>
                  <span class="text-[11px] text-slate-400 font-bold">pts</span>
                </div>
                <p class="text-[10px] text-emerald-700 font-semibold flex items-center gap-0.5 mt-0.5">
                  <i class="bx bx-trending-up"></i>
                  <span>+{{ ringkasan.rata_rata_harian }} pts / hari</span>
                </p>
              </div>
            </div>

            <!-- Card 2: Konsistensi -->
            <div class="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-2xs flex flex-col justify-between space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-medium text-slate-500">Konsistensi</span>
                <div class="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-base">
                  <i class="bx bxs-award"></i>
                </div>
              </div>
              <div>
                <div class="flex items-baseline gap-1">
                  <span class="text-2xl font-black text-amber-600">
                    {{ konsistensi.overall }}%
                  </span>
                  <span class="text-[11px] text-amber-600 font-bold">★ {{ predikatBintang }}</span>
                </div>
                <p class="text-[10px] text-slate-500 font-medium mt-0.5">
                  Predikat {{ predikatLabel }}
                </p>
              </div>
            </div>

            <!-- Card 3: Keaktifan Buku -->
            <div class="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-2xs flex flex-col justify-between space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-medium text-slate-500">Tingkat Pengisian</span>
                <div class="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center text-base">
                  <i class="bx bxs-check-shield"></i>
                </div>
              </div>
              <div>
                <div class="text-sm font-bold text-slate-900">
                  {{ countHariTerisi }} / {{ ringkasan.total_hari }} Hari
                </div>
                <p class="text-[10px] text-emerald-700 font-semibold mt-0.5">
                  {{ pctHariTerisi }}% ({{ ringkasan.total_hari - countHariTerisi }} Hari Kosong)
                </p>
              </div>
            </div>

            <!-- Card 4: Catatan Masuk -->
            <div class="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-2xs flex flex-col justify-between space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-medium text-slate-500">Catatan Masuk</span>
                <div class="w-7 h-7 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center text-base">
                  <i class="bx bxs-message-square-detail"></i>
                </div>
              </div>
              <div>
                <div class="text-sm font-bold text-slate-900">
                  {{ totalCatatanWali }} Catatan
                </div>
                <p class="text-[10px] text-slate-500 font-medium mt-0.5">
                  Telah Terverifikasi
                </p>
              </div>
            </div>
          </div>
        </section>

        <!-- 3. VISUALISASI 5 PILAR KEBIASAAN (CLEAN & HIGH READABILITY PROGRESS BAR) -->
        <section class="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-3.5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <i class="bx bx-pie-chart-alt-2 text-emerald-700 text-lg"></i>
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-800">
                Pilar Karakter &amp; Ibadah
              </h3>
            </div>
            <span class="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 rounded-full text-xs font-bold border border-emerald-200">
              Skor: {{ konsistensi.overall }} / 100
            </span>
          </div>

          <div class="space-y-3">
            <!-- Pilar 1: Shalat 5 Waktu -->
            <div class="space-y-1">
              <div class="flex justify-between items-center text-xs">
                <span class="text-slate-800 font-semibold flex items-center gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-emerald-700 shrink-0"></span>
                  <span>Shalat 5 Waktu</span>
                </span>
                <span class="text-slate-600 font-bold">
                  {{ konsistensi.sholat }}% 
                  <span class="text-[10px] font-normal text-slate-400">({{ totalWaktuSholatSelesai }}/{{ ringkasan.total_hari * 5 }} Waktu)</span>
                </span>
              </div>
              <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-emerald-700 rounded-full transition-all duration-500" :style="{ width: `${konsistensi.sholat}%` }"></div>
              </div>
            </div>

            <!-- Pilar 2: Setoran Tahfidz -->
            <div class="space-y-1">
              <div class="flex justify-between items-center text-xs">
                <span class="text-slate-800 font-semibold flex items-center gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-teal-600 shrink-0"></span>
                  <span>Setoran Tahfidz &amp; Muroja'ah</span>
                </span>
                <span class="text-slate-600 font-bold">
                  {{ konsistensi.setoran }}%
                  <span class="text-[10px] font-normal text-slate-400">({{ countHariSetoran }} Hari Setor)</span>
                </span>
              </div>
              <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-teal-600 rounded-full transition-all duration-500" :style="{ width: `${konsistensi.setoran}%` }"></div>
              </div>
            </div>

            <!-- Pilar 3: Wazifah Rumah -->
            <div class="space-y-1">
              <div class="flex justify-between items-center text-xs">
                <span class="text-slate-800 font-semibold flex items-center gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-indigo-600 shrink-0"></span>
                  <span>Wazifah Rumah (Ziyadah)</span>
                </span>
                <span class="text-slate-600 font-bold">
                  {{ konsistensi.wazifah }}%
                  <span class="text-[10px] font-normal text-slate-400">({{ countWazifahTuntas }} Tuntas)</span>
                </span>
              </div>
              <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-indigo-600 rounded-full transition-all duration-500" :style="{ width: `${konsistensi.wazifah}%` }"></div>
              </div>
            </div>

            <!-- Pilar 4: Literasi & Tugas -->
            <div class="space-y-1">
              <div class="flex justify-between items-center text-xs">
                <span class="text-slate-800 font-semibold flex items-center gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-amber-600 shrink-0"></span>
                  <span>Aktivitas Literasi &amp; Tugas</span>
                </span>
                <span class="text-slate-600 font-bold">
                  {{ konsistensi.literasi }}%
                  <span class="text-[10px] font-normal text-slate-400">({{ totalAktivitasBelajar }} Bab &amp; PR)</span>
                </span>
              </div>
              <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-amber-600 rounded-full transition-all duration-500" :style="{ width: `${konsistensi.literasi}%` }"></div>
              </div>
            </div>

            <!-- Pilar 5: Disiplin Gadget & Adab -->
            <div class="space-y-1">
              <div class="flex justify-between items-center text-xs">
                <span class="text-slate-800 font-semibold flex items-center gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0"></span>
                  <span>Bantu Orang Tua &amp; Disiplin Gadget</span>
                </span>
                <span class="text-slate-600 font-bold">
                  {{ konsistensi.gadget }}%
                  <span class="text-[10px] font-normal text-slate-400">({{ countHariBebasGadget }} Hari Bebas)</span>
                </span>
              </div>
              <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-rose-500 rounded-full transition-all duration-500" :style="{ width: `${konsistensi.gadget}%` }"></div>
              </div>
            </div>
          </div>
        </section>

        <!-- OPTIONAL: GRAFIK TREN POIN (CHART.JS EXPANDABLE) -->
        <transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 -translate-y-2"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-2"
        >
          <section v-if="showChartSection" class="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <i class="bx bx-line-chart text-emerald-600 text-base"></i>
                <span>Grafik Tren Poin Harian</span>
              </span>
              <span class="text-[10px] text-slate-400 font-medium">
                {{ startDate }} s/d {{ endDate }}
              </span>
            </div>
            <div class="h-48 w-full pt-2 relative">
              <canvas ref="lineChartCanvas"></canvas>
            </div>
          </section>
        </transition>

        <!-- 4. TIMELINE RINCIAN LINIMASA RIWAYAT (ACCORDION DATA-RICH) -->
        <section class="space-y-2.5 pt-1">
          <div class="flex items-center justify-between px-1 gap-2 flex-wrap">
            <div class="flex items-center gap-2">
              <div class="flex items-center gap-1.5">
                <i class="bx bx-calendar text-emerald-700 text-base"></i>
                <h3 class="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Rincian Buku Harian
                </h3>
              </div>

              
              <span class="text-[11px] text-slate-500 font-medium">
                {{ displayedTimeline.length }}<span v-if="hideZeroPoints && displayedTimeline.length !== timeline.length" class="text-slate-400">/{{ timeline.length }}</span> Hari
              </span>
            </div>
            <!-- Toggle Hide Hari Poin 0 (Default Active) -->
              <button
                type="button"
                @click="hideZeroPoints = !hideZeroPoints"
                class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all border shrink-0 cursor-pointer select-none active:scale-95"
                :class="hideZeroPoints 
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-2xs hover:bg-emerald-100/70' 
                  : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200/80'"
                :title="hideZeroPoints ? 'Klik untuk menampilkan semua hari termasuk poin 0' : 'Klik untuk menyembunyikan hari dengan 0 poin'"
              >
                <span 
                  class="w-3.5 h-3.5 rounded-full flex items-center justify-center transition-colors text-[9px]"
                  :class="hideZeroPoints ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-transparent'"
                >
                  <i v-if="hideZeroPoints" class="bx bx-check"></i>
                </span>
                <span>Hide Poin 0</span>
              </button>

            
          </div>

          <div v-if="displayedTimeline.length === 0" class="text-center py-10 bg-white rounded-2xl border border-slate-100 text-slate-400 text-xs px-4">
            <template v-if="timeline.length > 0 && hideZeroPoints">
              <i class="bx bx-filter-alt text-2xl text-slate-300 mb-1 block"></i>
              <p>Tidak ada hari dengan perolehan poin pada rentang ini.</p>
              <button 
                type="button" 
                @click="hideZeroPoints = false" 
                class="mt-2 inline-flex items-center gap-1 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full text-[11px] font-semibold transition cursor-pointer"
              >
                <i class="bx bx-show"></i> Tampilkan semua hari (0 Poin)
              </button>
            </template>
            <template v-else>
              Belum ada catatan aktivitas pada rentang tanggal ini.
            </template>
          </div>

          <!-- LOOP HARI (ACCORDION) -->
          <div v-else class="space-y-2">
            <div
              v-for="day in displayedTimeline"
              :key="day.tanggal"
              class="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden transition-all"
            >
              <!-- Accordion Header -->
              <button
                type="button"
                @click="toggleDay(day.tanggal)"
                class="w-full p-3.5 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer"
                :class="openDay === day.tanggal ? 'bg-slate-50/80 border-b border-slate-100' : 'hover:bg-slate-50/50'"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <!-- Date Badge Box -->
                  <div 
                    class="w-10 h-10 rounded-xl flex flex-col items-center justify-center shrink-0 shadow-2xs transition-colors"
                    :class="openDay === day.tanggal 
                      ? 'bg-emerald-800 text-white' 
                      : 'bg-slate-100 text-slate-700'"
                  >
                    <span class="text-sm font-black leading-none">{{ day.tanggal.slice(-2) }}</span>
                    <span class="text-[9px] uppercase font-bold tracking-wider opacity-80 mt-0.5">
                      {{ formatMonthShort(day.tanggal) }}
                    </span>
                  </div>

                  <div class="min-w-0">
                    <h4 class="font-bold text-xs text-slate-900 truncate">
                      {{ day.label }}
                    </h4>
                    <p class="text-[10px] text-slate-500 truncate mt-0.5">
                      {{ day.monitorings.length }} Setoran • {{ day.wazifahs.length }} Wazifah • {{ day.aktivitas_rumah.length }} Aktivitas
                    </p>
                  </div>
                </div>

                <div class="flex items-center gap-1.5 shrink-0">
                  <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 font-bold text-xs border border-emerald-200">
                    +{{ day.total_poin }} pts
                  </span>
                  <i 
                    class="bx bx-chevron-down text-slate-400 text-xl transition-transform duration-200"
                    :class="{ 'rotate-180': openDay === day.tanggal }"
                  ></i>
                </div>
              </button>

              <!-- Accordion Detail Body -->
              <div 
                v-if="openDay === day.tanggal"
                class="p-3.5 space-y-3.5 bg-white"
              >
                <!-- 1. Shalat 5 Waktu (5 Grid Badges) -->
                <div class="space-y-1.5">
                  <div class="flex items-center justify-between">
                    <span class="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                      <i class="bx bx-time-five text-emerald-700 text-sm"></i>
                      <span>Shalat 5 Waktu</span>
                    </span>
                    <span 
                      class="px-2 py-0.5 rounded-md text-[10px] font-bold"
                      :class="getSholatSummary(day).count === 5 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                        : 'bg-slate-100 text-slate-600'"
                    >
                      {{ getSholatSummary(day).count }} / 5 Waktu Lengkap
                    </span>
                  </div>

                  <div class="grid grid-cols-5 gap-1.5">
                    <div 
                      v-for="s in getSholatSummary(day).list"
                      :key="s.name"
                      class="flex flex-col items-center p-2 rounded-xl text-center border transition-all"
                      :class="s.done 
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' 
                        : 'bg-slate-50 border-slate-100 text-slate-400'"
                    >
                      <i :class="s.icon" class="text-sm"></i>
                      <span class="text-[10px] font-bold mt-1">{{ s.name }}</span>
                      <i 
                        :class="s.done ? 'bx bx-check-circle text-emerald-600' : 'bx bx-x-circle text-slate-300'"
                        class="text-sm mt-0.5"
                      ></i>
                    </div>
                  </div>
                </div>

                <!-- 2. Setoran & Wazifah (Card Stack) -->
                <div class="space-y-2">
                  <!-- Setoran Sekolah -->
                  <div 
                    v-for="m in day.monitorings" 
                    :key="'mon-' + m.id"
                    class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-2"
                  >
                    <div class="space-y-0.5 min-w-0">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          Tahfidz Sekolah
                        </span>
                        <span class="text-xs font-bold text-slate-800">
                          {{ m.halaman ? `Pra-tilawah Hal. ${m.halaman}` : `${m.jenis} ${m.surah || ''}` }}
                        </span>
                      </div>
                      <p v-if="!m.halaman" class="text-[11px] text-slate-600">
                        Ayat {{ m.ayat_mulai }} s/d {{ m.ayat_selesai }}
                      </p>
                      <p v-if="m.catatan" class="text-[10px] text-slate-500 italic">
                        Catatan Guru: "{{ m.catatan }}"
                      </p>
                    </div>
                    <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200 shrink-0">
                      {{ m.kelancaran || (m.taqdir ? `Nilai: ${m.taqdir}` : 'Lancar') }}
                    </span>
                  </div>

                  <!-- Wazifah Rumah -->
                  <div 
                    v-for="w in day.wazifahs" 
                    :key="'waz-' + w.id"
                    class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-2"
                  >
                    <div class="space-y-0.5 min-w-0">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                          Wazifah Rumah
                        </span>
                        <span class="text-xs font-bold text-slate-800">
                          {{ w.target_halaman ? `Pra-tilawah Target Hal. ${w.target_halaman}` : `${w.jenis} ${w.target_surah || ''} (${w.target_ayat_mulai}-${w.target_ayat_selesai})` }}
                        </span>
                      </div>
                      <p v-if="w.catatan_wali" class="text-[10px] text-amber-800 italic">
                        Catatan Wali: "{{ w.catatan_wali }}"
                      </p>
                    </div>
                    <span 
                      class="px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0"
                      :class="w.status_selesai ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-200 text-slate-600 border-slate-300'"
                    >
                      {{ w.status_selesai ? 'Tuntas' : 'Belum' }}
                    </span>
                  </div>
                </div>

                <!-- 3. Aktivitas Belajar & Karakter -->
                <div 
                  v-for="a in day.aktivitas_rumah"
                  :key="'akt-' + a.id"
                  class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
                >
                  <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Aktivitas Belajar &amp; Karakter di Rumah
                  </span>

                  <!-- Buku & Tugas Belajar -->
                  <div v-if="a.buku_items && a.buku_items.length > 0" class="space-y-1">
                    <div 
                      v-for="(b, bIdx) in a.buku_items" 
                      :key="bIdx" 
                      class="flex items-start gap-1.5 text-xs text-slate-800"
                    >
                      <i :class="b.tipe === 'aktivitas' ? 'bx bx-edit text-emerald-700' : 'bx bx-book-open text-amber-600'" class="mt-0.5 text-sm"></i>
                      <div>
                        <strong>{{ b.nama_mapel }}:</strong>
                        <span class="text-slate-600 ml-1">
                          {{ b.tipe === 'aktivitas' 
                            ? (b.deskripsi || 'Aktivitas Belajar Mandiri') 
                            : (b.halaman_mulai === b.halaman_selesai 
                                ? `Hal ${b.halaman_mulai} (${b.total_halaman || 1} hal)` 
                                : `Hal ${b.halaman_mulai}-${b.halaman_selesai} (${b.total_halaman || ((b.halaman_selesai || 1) - (b.halaman_mulai || 1) + 1)} hal)`) }}
                        </span>
                      </div>
                    </div>
                  </div>

                  <!-- Badges Membantu Orang Tua & Gadget -->
                  <div class="pt-1 space-y-1.5">
                    <span class="text-[10px] font-bold text-slate-500 block">Kemandirian &amp; Disiplin:</span>
                    <div class="flex flex-wrap gap-1.5">
                      <!-- Membantu Orang Tua -->
                      <span 
                        v-if="a.bantu_ortu"
                        class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-800 text-[11px] font-medium shadow-2xs flex items-center gap-1"
                      >
                        <i class="bx bx-home-heart text-pink-600"></i>
                        <span>{{ a.bantu_ortu }}</span>
                      </span>

                      <!-- Bebas Gadget -->
                      <span 
                        v-if="!a.main_gadget"
                        class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold flex items-center gap-1"
                      >
                        <i class="bx bx-mobile-alt text-emerald-700"></i>
                        <span>Bebas Gadget Seharian (+10 pts)</span>
                      </span>

                      <!-- Main Gadget Detail -->
                      <template v-else>
                        <span 
                          v-for="(g, gIdx) in parseGadgetItems(a.gadget_keterangan)"
                          :key="gIdx"
                          class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium border border-slate-200 flex items-center gap-1"
                        >
                          <i class="bx bx-mobile-alt text-slate-500"></i>
                          <span>{{ g }}</span>
                        </span>
                      </template>
                    </div>
                  </div>

                  <!-- Catatan Wali & Paraf -->
                  <div v-if="a.catatan_wali" class="pt-1.5 border-t border-slate-200/60 text-xs">
                    <span class="text-[10px] font-bold text-slate-500 block mb-0.5">Catatan Orang Tua:</span>
                    <p class="italic text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200/80 leading-relaxed">
                      "{{ a.catatan_wali }}"
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 5. FLOATING BOTTOM ACTION BAR -->
        <section class="pt-2 pb-6 space-y-2">
          <div class="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-md space-y-2.5">
            <div class="flex items-center justify-between px-1">
              <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Aksi Dokumen &amp; Tindak Lanjut
              </span>
              <span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                Tersimpan Otomatis
              </span>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <!-- Unduh Rekap PDF -->
              <button 
                type="button"
                @click="exportPdfReport"
                class="h-11 px-3 bg-slate-100 hover:bg-slate-200 active:scale-[0.99] text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              >
                <i class="bx bxs-file-pdf text-rose-600 text-base"></i>
                <span>Unduh Rekap PDF</span>
              </button>

              <!-- Konsultasi ke AI Assistant -->
              <button 
                type="button"
                @click="router.push('/chat-ai')"
                class="h-11 px-3 bg-emerald-800 hover:bg-emerald-900 active:scale-[0.99] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <i class="bx bx-bot text-base"></i>
                <span>Tanya AI Assistant</span>
              </button>
            </div>
          </div>
        </section>
      </template>

      <!-- Bottom Spacer -->
      <div class="h-12 w-full shrink-0 pointer-events-none" aria-hidden="true"></div>

    </main>

    <!-- STUDENT SELECTOR MODAL -->
    <StudentSelector 
      v-if="showChildModal" 
      :show="showChildModal"
      :students="students" 
      :selected="currentStudent"
      @select="selectStudent" 
      @close="showChildModal = false" 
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
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)

const router = useRouter()
const authStore = useAuthStore()

// State Siswa
const students = ref([])
const currentStudent = ref(null)
const showChildModal = ref(false)
const loadingStudent = ref(false)

// State Riwayat
const loading = ref(true)
const showChartSection = ref(false)
const activePreset = ref('14') // '7' | '14' | '30' | 'bulan_ini' | 'custom'

const endDate = ref(new Date().toISOString().slice(0, 10))
const dInit = new Date()
dInit.setDate(dInit.getDate() - 13)
const startDate = ref(dInit.toISOString().slice(0, 10))

const openDay = ref(null)

const ringkasan = ref({
  total_poin: 0,
  rata_rata_harian: 0,
  total_hari: 0,
})

const konsistensi = ref({
  overall: 0,
  setoran: 0,
  wazifah: 0,
  sholat: 0,
  literasi: 0,
  gadget: 0,
})

const chartData = ref({
  labels: [],
  poinSetoran: [],
  poinWazifah: [],
  poinAktivitas: [],
  poinTotal: [],
})

const timeline = ref([])
const hideZeroPoints = ref(true)

// Linimasa yang ditampilkan sesuai toggle hide poin 0
const displayedTimeline = computed(() => {
  if (!hideZeroPoints.value) {
    return timeline.value
  }
  return timeline.value.filter(d => (Number(d.total_poin) || 0) > 0)
})

// Canvas ref & chart instance
const lineChartCanvas = ref(null)
let lineChartInstance = null

// Preset options
const presetOptions = [
  { key: '7', label: '7 Hari', days: 7 },
  { key: '14', label: '14 Hari', days: 14 },
  { key: '30', label: '30 Hari', days: 30 },
  { key: 'bulan_ini', label: 'Bulan Ini' },
  { key: 'custom', label: 'Custom' },
]

// Computed Metrik
const predikatBintang = computed(() => {
  const o = konsistensi.value.overall || 0
  if (o >= 90) return '5.0'
  if (o >= 80) return '4.8'
  if (o >= 70) return '4.2'
  if (o >= 60) return '3.8'
  return '3.0'
})

const predikatLabel = computed(() => {
  const o = konsistensi.value.overall || 0
  if (o >= 85) return 'Sangat Baik'
  if (o >= 70) return 'Baik'
  if (o >= 50) return 'Cukup'
  return 'Perlu Dorongan'
})

const countHariTerisi = computed(() => {
  return timeline.value.filter(d => 
    (d.monitorings && d.monitorings.length > 0) || 
    (d.wazifahs && d.wazifahs.length > 0) || 
    (d.aktivitas_rumah && d.aktivitas_rumah.length > 0)
  ).length
})

const pctHariTerisi = computed(() => {
  if (!ringkasan.value.total_hari) return 0
  return Math.round((countHariTerisi.value / ringkasan.value.total_hari) * 100)
})

const totalCatatanWali = computed(() => {
  let count = 0
  timeline.value.forEach(d => {
    d.wazifahs?.forEach(w => { if (w.catatan_wali) count++ })
    d.aktivitas_rumah?.forEach(a => { if (a.catatan_wali) count++ })
  })
  return count
})

const totalWaktuSholatSelesai = computed(() => {
  let count = 0
  timeline.value.forEach(d => {
    d.aktivitas_rumah?.forEach(a => {
      count += (a.total_sholat || 0)
    })
  })
  return count
})

const countHariSetoran = computed(() => {
  return timeline.value.filter(d => d.monitorings && d.monitorings.length > 0).length
})

const countWazifahTuntas = computed(() => {
  let count = 0
  timeline.value.forEach(d => {
    d.wazifahs?.forEach(w => { if (w.status_selesai) count++ })
  })
  return count
})

const totalAktivitasBelajar = computed(() => {
  let count = 0
  timeline.value.forEach(d => {
    d.aktivitas_rumah?.forEach(a => {
      if (a.buku_items && Array.isArray(a.buku_items)) {
        count += a.buku_items.length
      }
    })
  })
  return count
})

const countHariBebasGadget = computed(() => {
  return timeline.value.filter(d => 
    d.aktivitas_rumah && d.aktivitas_rumah.some(a => !a.main_gadget)
  ).length
})

// Helpers
const getInitials = (nama) => {
  if (!nama) return 'ST'
  const parts = nama.trim().split(' ')
  return parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : parts[0].slice(0, 2).toUpperCase()
}

const formatMonthShort = (tglStr) => {
  if (!tglStr) return ''
  try {
    return new Date(tglStr).toLocaleDateString('id-ID', { month: 'short' })
  } catch (e) {
    return ''
  }
}

const toggleDay = (tgl) => {
  openDay.value = openDay.value === tgl ? null : tgl
}

// Preset Handler
const applyPreset = (preset) => {
  activePreset.value = preset.key
  const today = new Date()
  const endStr = today.toISOString().slice(0, 10)

  if (preset.days) {
    const dt = new Date()
    dt.setDate(dt.getDate() - (preset.days - 1))
    startDate.value = dt.toISOString().slice(0, 10)
    endDate.value = endStr
  } else if (preset.key === 'bulan_ini') {
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
    startDate.value = firstDay.toISOString().slice(0, 10)
    endDate.value = endStr
  }
  fetchRiwayat()
}

// Helper Sholat per Hari
const getSholatSummary = (day) => {
  const akt = day.aktivitas_rumah?.[0]
  if (!akt) {
    return {
      count: 0,
      list: [
        { name: 'Subuh', done: false, icon: 'bx bx-sun' },
        { name: 'Dzuhur', done: false, icon: 'bx bxs-sun' },
        { name: 'Ashar', done: false, icon: 'bx bxs-sun' },
        { name: 'Maghrib', done: false, icon: 'bx bx-moon' },
        { name: 'Isya', done: false, icon: 'bx bxs-moon' },
      ]
    }
  }

  const list = [
    { name: 'Subuh', done: !!akt.sholat_subuh, icon: 'bx bx-sun' },
    { name: 'Dzuhur', done: !!akt.sholat_dzuhur, icon: 'bx bxs-sun' },
    { name: 'Ashar', done: !!akt.sholat_ashar, icon: 'bx bxs-sun' },
    { name: 'Maghrib', done: !!akt.sholat_maghrib, icon: 'bx bx-moon' },
    { name: 'Isya', done: !!akt.sholat_isya, icon: 'bx bxs-moon' },
  ]
  const count = list.filter(s => s.done).length
  return { count, list }
}

// Parse Keterangan Gadget
const parseGadgetItems = (raw) => {
  if (!raw) return []
  let text = raw
  if (typeof raw === 'string' && (raw.trim().startsWith('{') || raw.trim().startsWith('['))) {
    try {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') {
        if (Array.isArray(parsed.items) && parsed.items.length > 0) {
          return parsed.items.map((it) => {
            const kat = it.kategori ? `[${it.kategori.charAt(0).toUpperCase() + it.kategori.slice(1)}]` : '[Gadget]'
            const akt = it.aktivitas ? `: ${it.aktivitas}` : ''
            const dur = it.durasi ? (it.durasi === 'none' ? ' (Tanpa durasi)' : ` (${it.durasi} menit)`) : ''
            return `${kat}${akt}${dur}`
          })
        }
        if (parsed.ringkasan && typeof parsed.ringkasan === 'string') {
          text = parsed.ringkasan
        }
      }
    } catch (e) {}
  }

  if (typeof text === 'string') {
    if (text.includes('|')) {
      return text.split('|').map(s => s.trim().replace(/^\d+\.\s*/, '')).filter(Boolean)
    }
    return [text.trim().replace(/^\d+\.\s*/, '')].filter(Boolean)
  }

  return []
}

// Select Santri
const selectStudent = (student) => {
  currentStudent.value = student
  localStorage.setItem('selected_student', JSON.stringify(student))
  showChildModal.value = false
  fetchRiwayat()
}

// Fetch Initial Students
const loadInitialStudents = async () => {
  try {
    loadingStudent.value = true
    let list = await authStore.getStudents()
    if (!list || list.length === 0) {
      const resDash = await api.post('/dashBoard')
      if (resDash.data?.students && resDash.data.students.length > 0) {
        list = resDash.data.students
      }
    }

    if (list && list.length > 0) {
      students.value = list
      const activeStudentKode = authStore.student
      const saved = localStorage.getItem('selected_student')

      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          currentStudent.value = list.find(s => (s.id && s.id === parsed.id) || (s.kode && s.kode === parsed.kode)) || null
        } catch (e) {}
      }

      if (!currentStudent.value && activeStudentKode) {
        currentStudent.value = list.find(s => s.kode === activeStudentKode || String(s.id) === String(activeStudentKode)) || null
      }

      if (!currentStudent.value) {
        currentStudent.value = list[0]
      }
    }
  } catch (err) {
    console.error('Error loadInitialStudents:', err)
  } finally {
    loadingStudent.value = false
  }
}

// Fetch Riwayat Akademik dari Server
const fetchRiwayat = async () => {
  if (!currentStudent.value?.kode && !currentStudent.value?.id) return

  try {
    loading.value = true
    const res = await api.post('/akademik/riwayat', {
      student: currentStudent.value?.kode,
      student_id: currentStudent.value?.id,
      start_date: startDate.value,
      end_date: endDate.value,
    })

    if (res.data?.status === 'success') {
      const d = res.data
      ringkasan.value = d.ringkasan || { total_poin: 0, rata_rata_harian: 0, total_hari: 0 }
      konsistensi.value = d.konsistensi || { overall: 0, setoran: 0, wazifah: 0, sholat: 0, literasi: 0, gadget: 0 }
      chartData.value = d.chartData || { labels: [], poinTotal: [] }
      timeline.value = d.timeline || []

      // Buka accordion hari pertama secara otomatis jika ada data
      if (displayedTimeline.value.length > 0 && !openDay.value) {
        openDay.value = displayedTimeline.value[0].tanggal
      } else if (timeline.value.length > 0 && !openDay.value) {
        openDay.value = timeline.value[0].tanggal
      }

      await nextTick()
      renderLineChart()
    }
  } catch (err) {
    console.error('Error fetchRiwayat:', err)
  } finally {
    loading.value = false
  }
}

// Render Chart.js Tren Poin
const renderLineChart = () => {
  if (!lineChartCanvas.value) return

  if (lineChartInstance) {
    lineChartInstance.destroy()
  }

  const ctx = lineChartCanvas.value.getContext('2d')
  lineChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: chartData.value.labels || [],
      datasets: [
        {
          label: 'Total Poin',
          data: chartData.value.poinTotal || [],
          borderColor: '#006948',
          backgroundColor: 'rgba(0, 105, 72, 0.08)',
          fill: true,
          tension: 0.35,
          pointRadius: 3,
          pointHoverRadius: 5,
          borderWidth: 2.5,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#002114',
          titleFont: { size: 11 },
          bodyFont: { size: 12, weight: 'bold' },
          padding: 8,
          displayColors: false,
          callbacks: {
            label: (ctx) => `${ctx.parsed.y} pts`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 10 }, maxRotation: 0 }
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(0,0,0,0.04)' },
          ticks: { font: { size: 10 } }
        }
      }
    }
  })
}

// Export Dokumen Rekap PDF
const exportPdfReport = () => {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    })

    const santriNama = currentStudent.value?.nama || 'Santri'
    const kelasStr = currentStudent.value?.grade?.label || currentStudent.value?.kelas || '1'
    const halaqohStr = currentStudent.value?.halaqohDetail?.nama || '-'

    // HEADER
    doc.setFillColor(0, 105, 72)
    doc.rect(0, 0, 210, 24, 'F')

    doc.setTextColor(255, 255, 255)
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text('LAPORAN EVALUASI MUTABA\'AH & AKADEMIK SANTRI', 14, 11)

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text(`Periode: ${startDate.value} s/d ${endDate.value} • Aplikasi GELIS`, 14, 18)

    // IDENTITAS SANTRI
    doc.setTextColor(30, 41, 59)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text('IDENTITAS SANTRI:', 14, 32)

    doc.setFont('helvetica', 'normal')
    doc.text(`Nama Santri : ${santriNama}`, 14, 38)
    doc.text(`NIS / Kode   : ${currentStudent.value?.nis || currentStudent.value?.kode || '-'}`, 14, 43)
    doc.text(`Kelas / Halaqoh: Kelas ${kelasStr} (${halaqohStr})`, 110, 38)
    doc.text(`Total Poin   : ${ringkasan.value.total_poin} pts (Rata-rata: ${ringkasan.value.rata_rata_harian} pts/hari)`, 110, 43)

    // TABEL RINGKASAN PILAR
    const pilarRows = [
      ['Sholat 5 Waktu', `${konsistensi.value.sholat}%`, `${totalWaktuSholatSelesai.value}/${ringkasan.value.total_hari * 5} Waktu Tertib`],
      ['Setoran Tahfidz', `${konsistensi.value.setoran}%`, `${countHariSetoran.value} Hari Setoran Murojaah/Ziyadah`],
      ['Wazifah Rumah', `${konsistensi.value.wazifah}%`, `${countWazifahTuntas.value} Target Selesai`],
      ['Aktivitas Literasi & Tugas', `${konsistensi.value.literasi}%`, `${totalAktivitasBelajar.value} Buku/Tugas Selesai`],
      ['Bantu Ortu & Disiplin Gadget', `${konsistensi.value.gadget}%`, `${countHariBebasGadget.value} Hari Bebas Gadget`],
      ['Konsistensi Keseluruhan', `${konsistensi.value.overall}%`, `Predikat: ${predikatLabel.value}`],
    ]

    autoTable(doc, {
      startY: 48,
      head: [['Pilar Karakter & Ibadah', 'Tingkat Konsistensi', 'Keterangan Metrik']],
      body: pilarRows,
      theme: 'grid',
      headStyles: { fillColor: [0, 105, 72], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 2.5 }
    })

    // TABEL RINCIAN HARIAN
    const timelineRows = []
    timeline.value.forEach(d => {
      const monStr = d.monitorings.map(m => m.halaman ? `Hal ${m.halaman}` : `${m.jenis} ${m.surah || ''}`).join(', ') || '-'
      const wazStr = d.wazifahs.map(w => `${w.status_selesai ? '✓' : '✗'} ${w.target_surah || 'Wazifah'}`).join(', ') || '-'
      const akt = d.aktivitas_rumah?.[0]
      const aktStr = akt ? `${akt.total_sholat || 0}/5 Sholat, ${!akt.main_gadget ? 'Bebas Gadget' : 'Gadget'}` : '-'
      timelineRows.push([
        d.tanggal,
        d.label,
        monStr,
        wazStr,
        aktStr,
        `+${d.total_poin} pts`
      ])
    })

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Tanggal', 'Hari', 'Tahfidz Sekolah', 'Wazifah Rumah', 'Aktivitas Harian', 'Poin']],
      body: timelineRows,
      theme: 'striped',
      headStyles: { fillColor: [0, 80, 55], textColor: 255 },
      styles: { fontSize: 7, cellPadding: 2 }
    })

    doc.save(`Laporan_Evaluasi_${santriNama.replace(/\s+/g, '_')}_${startDate.value}_${endDate.value}.pdf`)

    Swal.fire({
      icon: 'success',
      title: 'Laporan PDF Berhasil Diunduh!',
      text: `File laporan untuk ${santriNama} telah tersimpan.`,
      confirmButtonColor: '#006948'
    })
  } catch (err) {
    console.error('Error generating PDF:', err)
    Swal.fire({
      icon: 'error',
      title: 'Gagal Membuat PDF',
      text: 'Terjadi kendala saat menyusun dokumen PDF.',
      confirmButtonColor: '#006948'
    })
  }
}

onMounted(async () => {
  await loadInitialStudents()
  await fetchRiwayat()
})
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
