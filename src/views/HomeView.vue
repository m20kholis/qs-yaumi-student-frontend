<template>
  <div class="relative flex min-h-screen w-full flex-col bg-[#f8f9fc] pb-24 overflow-x-hidden text-slate-800">
    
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
                {{ selectedStudent?.nama ? getInitials(selectedStudent.nama) : 'ST' }}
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
                {{ selectedStudent?.nama || 'Pilih Siswa' }}
              </span>
              <i class="bx bx-chevron-down text-slate-400 text-base flex-shrink-0 group-hover:text-emerald-700 transition-colors"></i>
            </div>
            <span class="text-[11px] text-slate-500 font-medium truncate">
              Kelas {{ selectedStudent?.grade?.level || '' }} {{ selectedStudent?.grade?.label || '' }} • Siswa Aktif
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

    <!-- CONTENT BODY -->
    <main class="flex flex-col relative w-full pt-3 pb-8 space-y-4">
      
      <!-- SLIDER PENGUMUMAN & SYIAR (SWIPER) -->
      <section class="px-4">
        <HomeSlider :slider="dashboard.slider" @agenda="showPanggilanModal = true" />
      </section>

      <!-- RINGKASAN KEUANGAN (GRID 3 KOLOM NON-SCROLLABLE) -->
      <section class="px-4">
        <div class="flex items-center justify-between mb-2.5">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Ringkasan Keuangan</h3>
            <p class="text-[11px] text-slate-500">Monitoring SPP, tabungan, dan bekal saku siswa</p>
          </div>
          <button 
            @click="router.push('/tagihan')"
            class="text-emerald-700 font-semibold text-xs hover:underline flex items-center gap-0.5"
          >
            <span>Detail</span>
            <i class="bx bx-chevron-right text-sm"></i>
          </button>
        </div>

        <!-- 3-Column Non-scrollable Grid Container -->
        <div class="grid grid-cols-3 gap-2">
          <!-- Tagihan SPP Card -->
          <div 
            class="bg-white rounded-xl p-2.5 shadow-xs flex flex-col justify-between border"
            :class="dashboard.tagihan > 0 ? 'border-rose-200' : 'border-slate-100'"
          >
            <div class="flex items-center justify-between">
              <div 
                class="w-7 h-7 rounded-lg flex items-center justify-center text-xs"
                :class="dashboard.tagihan > 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'"
              >
                <i class="bx bx-receipt text-base"></i>
              </div>
              <span 
                class="px-1.5 py-0.5 rounded-full text-[10px] font-semibold"
                :class="dashboard.tagihan > 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'"
              >
                Tagihan
              </span>
            </div>

            <div class="my-1.5">
              <span class="text-[10px] text-slate-500 block truncate">Kewajiban</span>
              <p 
                class="font-bold text-[13px] leading-tight mt-0.5 truncate"
                :class="dashboard.tagihan > 0 ? 'text-rose-600' : 'text-slate-900'"
              >
                Rp {{ format(dashboard.tagihan) }}
              </p>
              <span 
                class="text-[9px] block mt-0.5 truncate"
                :class="dashboard.tagihan > 0 ? 'text-rose-500' : 'text-emerald-600'"
              >
                {{ dashboard.tagihan > 0 ? 'Belum lunas' : 'Semua lunas' }}
              </span>
            </div>

            <button 
              @click="router.push('/tagihan')"
              class="w-full py-1 px-1 rounded-lg bg-emerald-800 text-white text-[11px] font-semibold flex items-center justify-center gap-0.5 hover:bg-emerald-900 active:scale-95 transition-all shadow-xs"
            >
              <span>Bayar</span>
              <i class="bx bx-chevron-right text-xs"></i>
            </button>
          </div>

          <!-- Tabungan Siswa Card -->
          <div class="bg-white rounded-xl p-2.5 shadow-xs flex flex-col justify-between border border-slate-100">
            <div class="flex items-center justify-between">
              <div class="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center text-xs">
                <i class="bx bx-wallet text-base"></i>
              </div>
              <span class="px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                Tabungan
              </span>
            </div>

            <div class="my-1.5">
              <span class="text-[10px] text-slate-500 block truncate">Saldo Simpanan</span>
              <p class="font-bold text-[13px] text-slate-900 leading-tight mt-0.5 truncate">
                Rp {{ format(dashboard.tabungan) }}
              </p>
              <span class="text-[9px] text-emerald-700 block mt-0.5 truncate">
                Simpanan aman
              </span>
            </div>

            <button 
              @click="router.push('/tabungan')"
              class="w-full py-1 px-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200/60 text-[11px] font-semibold flex items-center justify-center gap-0.5 hover:bg-emerald-100 active:scale-95 transition-all"
            >
              <i class="bx bx-plus text-xs"></i>
              <span>Setor</span>
            </button>
          </div>

          <!-- E-Money / Kantin Card -->
          <div class="bg-white rounded-xl p-2.5 shadow-xs flex flex-col justify-between border border-slate-100">
            <div class="flex items-center justify-between">
              <div class="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center text-xs">
                <i class="bx bx-credit-card text-base"></i>
              </div>
              <span class="px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                E-Money
              </span>
            </div>

            <div class="my-1.5">
              <span class="text-[10px] text-slate-500 block truncate">Saku Siswa</span>
              <p class="font-bold text-[13px] text-slate-900 leading-tight mt-0.5 truncate">
                Rp {{ format(dashboard.emoney) }}
              </p>
              <span class="text-[9px] text-slate-500 block mt-0.5 truncate">
                Limit 25k/hari
              </span>
            </div>

            <button 
              @click="router.push('/emoney')"
              class="w-full py-1 px-1 rounded-lg bg-slate-100 text-slate-800 text-[11px] font-semibold flex items-center justify-center gap-0.5 hover:bg-slate-200 active:scale-95 transition-all"
            >
              <i class="bx bx-bolt-circle text-xs"></i>
              <span>Top Up</span>
            </button>
          </div>
        </div>
      </section>

      <!-- MENU CEPAT KEUANGAN (4 GRID) -->
      <section class="px-4">
        <div class="mb-2.5">
          <h3 class="text-sm font-bold text-slate-900">Layanan Keuangan</h3>
          <p class="text-[11px] text-slate-500">Akses instan pembayaran dan mutasi siswa</p>
        </div>

        <div class="grid grid-cols-4 gap-2.5">
          <!-- Action 1: Tagihan -->
          <button 
            @click="router.push('/tagihan')"
            class="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white border border-slate-100 shadow-xs hover:shadow-sm transition-all active:scale-95 group text-center"
          >
            <div class="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 border border-amber-100/70 flex items-center justify-center relative group-hover:scale-105 transition-transform">
              <i class="bx bx-receipt text-2xl"></i>
              <span 
                v-if="dashboard.tagihan > 0"
                class="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 border-2 border-white"
              ></span>
            </div>
            <span class="text-xs font-semibold text-slate-700">Tagihan</span>
          </button>

          <!-- Action 2: Riwayat -->
          <button 
            @click="router.push('/riwayat')"
            class="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white border border-slate-100 shadow-xs hover:shadow-sm transition-all active:scale-95 group text-center"
          >
            <div class="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 border border-slate-200/60 flex items-center justify-center group-hover:scale-105 transition-transform">
              <i class="bx bx-history text-2xl"></i>
            </div>
            <span class="text-xs font-semibold text-slate-700">Riwayat</span>
          </button>

          <!-- Action 3: Tabungan -->
          <button 
            @click="router.push('/tabungan')"
            class="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white border border-slate-100 shadow-xs hover:shadow-sm transition-all active:scale-95 group text-center"
          >
            <div class="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100/70 flex items-center justify-center group-hover:scale-105 transition-transform">
              <i class="bx bx-wallet text-2xl"></i>
            </div>
            <span class="text-xs font-semibold text-slate-700">Tabungan</span>
          </button>

          <!-- Action 4: E-Money -->
          <button 
            @click="router.push('/emoney')"
            class="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white border border-slate-100 shadow-xs hover:shadow-sm transition-all active:scale-95 group text-center"
          >
            <div class="w-12 h-12 rounded-xl bg-teal-50 text-teal-800 border border-teal-100/70 flex items-center justify-center group-hover:scale-105 transition-transform">
              <i class="bx bx-credit-card text-2xl"></i>
            </div>
            <span class="text-xs font-semibold text-slate-700">E-Money</span>
          </button>
        </div>
      </section>

      <!-- PRESENSI / ABSENSI STATUS HARI INI -->
      <section class="px-4">
        <div class="bg-white rounded-2xl p-4 shadow-xs border border-slate-100">
          <div class="flex items-center justify-between pb-3">
            <div class="flex items-center gap-2">
              <div class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-100">
                <i class="bx bx-user-check text-xl"></i>
              </div>
              <div>
                <h4 class="text-sm font-bold text-slate-900 leading-tight">Presensi Hari Ini</h4>
                <span class="text-[11px] text-slate-500">{{ todayFormatted }}</span>
              </div>
            </div>
            <button 
              @click="showGatePassModal = true"
              class="px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 font-semibold text-xs hover:bg-emerald-100 transition-colors flex items-center gap-1.5 border border-emerald-200/50"
            >
              <i class="bx bx-qr-scan text-sm"></i>
              <span>Gate Pass</span>
            </button>
          </div>

          <!-- Timeline Masuk & Pulang -->
          <div class="grid grid-cols-2 gap-2.5 mt-1">
            <!-- Keberangkatan / Masuk -->
            <div class="bg-slate-50 rounded-xl p-3 flex flex-col justify-between border border-slate-100">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-medium text-slate-500">Kedatangan</span>
                <i class="bx bx-log-in text-slate-400 text-base"></i>
              </div>
              <div class="mt-2">
                <div class="text-base font-bold text-slate-900">
                  -
                </div>
                <div class="mt-1 flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full bg-slate-300"></span>
                  <span class="text-[11px] font-medium text-slate-500">Belum presensi</span>
                </div>
              </div>
            </div>

            <!-- Kepulangan / Asrama -->
            <div class="bg-slate-50 rounded-xl p-3 flex flex-col justify-between border border-slate-100">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-medium text-slate-500">Jam Pulang</span>
                <i class="bx bx-log-out text-slate-400 text-base"></i>
              </div>
              <div class="mt-2">
                <div class="text-base font-bold text-slate-900">
                  -
                </div>
                <div class="mt-1 flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full bg-slate-300"></span>
                  <span class="text-[11px] font-medium text-slate-500">Belum presensi</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Footnote Gate -->
          <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-slate-500">
            <span class="text-[11px] flex items-center gap-1">
              <i class="bx bx-map-pin text-emerald-700 text-xs"></i>
              Gerbang Utama Pesantren
            </span>
            <button 
              @click="router.push('/akademik')"
              class="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Riwayat Bulan Ini
            </button>
          </div>
        </div>
      </section>

      <!-- TAHFIDZ & IBADAH YAUMIYAH -->
      <section class="px-4">
        <div class="flex items-center justify-between mb-2.5">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Tahfidz & Ibadah Yaumiyah</h3>
            <p class="text-[11px] text-slate-500">Monitoring hafalan Quran & amalan rumah</p>
          </div>
          <button 
            @click="router.push('/tahfidz')"
            class="text-emerald-700 font-semibold text-xs hover:underline flex items-center gap-0.5"
          >
            <span>Lihat Rapor</span>
            <i class="bx bx-chevron-right text-sm"></i>
          </button>
        </div>

        <!-- Tahfidz Card Showcase (Data Valid dari Sekolah) -->
        <div class="bg-white rounded-2xl p-4 shadow-xs border border-slate-100 mb-3">
          <template v-if="akademikData.loading">
            <div class="space-y-2 animate-pulse">
              <div class="h-4 bg-slate-100 rounded w-1/3"></div>
              <div class="h-6 bg-slate-200 rounded w-2/3"></div>
              <div class="h-16 bg-slate-50 rounded mt-2"></div>
            </div>
          </template>

          <template v-else-if="akademikData.monitoring && akademikData.monitoring.status_kehadiran === 'absen'">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shadow-xs flex-shrink-0">
                  <i class="bx bx-user-x text-xl"></i>
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="text-[10px] text-rose-700 font-bold uppercase tracking-wider block">Status Kehadiran</span>
                    <span class="text-[10px] text-slate-400 font-medium">• {{ formatDate(akademikData.monitoring.tanggal) }}</span>
                  </div>
                  <h4 class="text-sm font-bold text-slate-900 truncate">
                    Absen di Halaqoh Hari Ini
                  </h4>
                </div>
              </div>
              <span class="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold flex-shrink-0 ml-1">
                Absen
              </span>
            </div>

            <div class="mt-3 bg-rose-50/50 rounded-xl p-3 border border-rose-100/80">
              <div class="flex items-center justify-between text-slate-600 text-xs">
                <span class="truncate">Dicatat oleh: <strong class="text-slate-900">{{ akademikData.monitoring.musrif?.nama || 'Ustadz Musyrif' }}</strong></span>
                <span class="text-[11px] font-medium text-rose-600 flex-shrink-0 ml-1">
                  Tidak Hadir Setoran
                </span>
              </div>
            </div>
          </template>

          <template v-else-if="akademikData.monitoring">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-9 h-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center shadow-xs flex-shrink-0">
                  <i class="bx bx-book-open text-lg"></i>
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="text-[10px] text-emerald-800 font-bold uppercase tracking-wider block">Setoran di Sekolah</span>
                    <span class="text-[10px] text-slate-400 font-medium">• {{ formatDate(akademikData.monitoring.tanggal) }}</span>
                  </div>
                  <h4 class="text-sm font-bold text-slate-900 truncate">
                    {{ formatMateri(akademikData.monitoring) }}
                  </h4>
                </div>
              </div>
              <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-100 text-xs font-bold flex-shrink-0 ml-1">
                {{ formatTaqdir(akademikData.monitoring.taqdir) }}
              </span>
            </div>

            <div class="mt-3 bg-slate-50 rounded-xl p-3 border border-slate-100">
              <div class="flex items-center justify-between text-slate-600 text-xs">
                <span class="truncate">Disimak: <strong class="text-slate-900">{{ akademikData.monitoring.musrif?.nama || 'Ustadz Musyrif' }}</strong></span>
                <span class="text-[11px] font-medium text-emerald-700 flex-shrink-0 ml-1">
                  {{ akademikData.monitoring.jenis_setoran === 'ziyadah' ? 'Ziyadah (Hafalan Baru)' : (akademikData.monitoring.jenis_setoran === 'murajaah' ? 'Muraja\'ah' : 'Pra-Tilawah') }}
                </span>
              </div>
              
              <!-- Progress Bar -->
              <div class="mt-2.5 flex items-center gap-2.5">
                <div class="flex-1 bg-slate-200 rounded-full h-2 overflow-hidden">
                  <div 
                    class="bg-emerald-700 h-full rounded-full transition-all duration-500" 
                    :style="{ width: getMonitoringProgress.percent + '%' }"
                  ></div>
                </div>
                <span class="text-xs font-bold text-emerald-800 whitespace-nowrap">
                  {{ getMonitoringProgress.text }}
                </span>
              </div>

              <div v-if="akademikData.monitoring.catatan" class="mt-2 text-[11px] text-slate-500 leading-snug">
                Catatan: {{ akademikData.monitoring.catatan }}
              </div>
            </div>
          </template>

          <template v-else>
            <div class="text-center py-5">
              <div class="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-slate-400">
                <i class="bx bx-book-open text-2xl"></i>
              </div>
              <h4 class="text-xs font-bold text-slate-800">Belum Ada Setoran Hari Ini</h4>
              <p class="text-[11px] text-slate-400 mt-1 max-w-[280px] mx-auto leading-relaxed">
                Ustadz pembimbing belum mencatat setoran hafalan Quran untuk hari ini.
              </p>
            </div>
          </template>
        </div>

        <!-- Daily Checklist Siswa (Mutaba'ah Yaumiyah Valid dari Ortu & Sekolah) -->
        <div class="bg-white rounded-2xl p-4 shadow-xs border border-slate-100">
          <div class="flex items-center justify-between pb-2">
            <div class="flex items-center gap-2">
              <i class="bx bx-check-shield text-emerald-700 text-lg"></i>
              <h4 class="text-sm font-bold text-slate-900">Checklist Mutaba'ah di Rumah</h4>
            </div>
            <span class="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
              {{ checklistTuntasCount }} dari 4 Tuntas
            </span>
          </div>

          <div v-if="!akademikData.aktivitas_rumah && !akademikData.wazifah" class="mb-2 p-2.5 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center">
            <p class="text-[11px] text-slate-500 font-medium">Belum ada amalan rumah yang dicatat untuk hari ini.</p>
          </div>

          <div class="flex flex-col gap-2 mt-1">
            <div 
              v-for="item in dynamicChecklistItems" 
              :key="item.id"
              @click="router.push('/daily')"
              class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer hover:bg-emerald-50/50 transition-colors group"
            >
              <div class="flex items-center gap-2.5 min-w-0 flex-1">
                <i 
                  :class="item.done ? 'bx bxs-check-circle text-emerald-600 text-xl' : 'bx bx-circle text-slate-300 text-xl'"
                  class="flex-shrink-0"
                ></i>
                <span class="text-xs font-medium text-slate-800 truncate group-hover:text-emerald-800 transition-colors">
                  {{ item.title }}
                </span>
              </div>
              <span 
                :class="item.done ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-100 text-slate-600 border-slate-200'"
                class="px-2 py-0.5 rounded-md text-[10px] font-semibold border flex-shrink-0 ml-1"
              >
                {{ item.status }}
              </span>
            </div>
          </div>

          <button 
            @click="router.push('/daily')"
            class="w-full mt-3 py-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/60 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-emerald-100 active:scale-98 transition-all cursor-pointer"
          >
            <i class="bx bx-edit text-sm"></i>
            <span>{{ akademikData.aktivitas_rumah ? 'Perbarui Kegiatan Rumah' : 'Input Kegiatan Rumah Hari Ini' }}</span>
          </button>

          <button 
            @click="router.push('/riwayat-akademik')"
            class="w-full mt-2 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-slate-200 active:scale-98 transition-all cursor-pointer"
          >
            <i class="bx bx-history text-sm text-slate-500"></i>
            <span>Lihat Riwayat &amp; Grafik Amalan</span>
          </button>
        </div>
      </section>

      <!-- FEED AKTIVITAS SISWA HARI INI (DENGAN EMPTY STATE JIKA BELUM ADA DATA HARI INI) -->
      <section class="px-4">
        <div class="flex items-center justify-between mb-2.5">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Feed Aktivitas Siswa</h3>
            <p class="text-[11px] text-slate-500">Laporan capaian & kegiatan ananda hari ini</p>
          </div>
          <button 
            @click="router.push('/feed')"
            class="text-emerald-700 font-semibold text-xs hover:underline flex items-center gap-0.5"
          >
            <span>Semua Feed</span>
            <i class="bx bx-chevron-right text-sm"></i>
          </button>
        </div>

        <!-- 1. JIKA SUDAH ADA AKTIVITAS HARI INI -->
        <div v-if="myStudentFeed" class="bg-white rounded-2xl p-4 shadow-xs border border-slate-100 space-y-3">
          <!-- Feed Header: Profil Siswa -->
          <div class="flex items-center justify-between pb-2.5 border-b border-slate-100">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-full bg-emerald-800 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                {{ getInitials(myStudentFeed.nama) }}
              </div>
              <div>
                <div class="flex items-center gap-1.5">
                  <h4 class="text-xs font-bold text-slate-900 leading-tight">{{ myStudentFeed.nama }}</h4>
                  <span class="bg-emerald-50 text-emerald-800 border border-emerald-100 text-[9px] font-bold px-1.5 py-0.2 rounded-md">
                    Ananda
                  </span>
                </div>
                <span class="text-[10px] text-slate-400">Hari Ini • {{ todayFormatted }}</span>
              </div>
            </div>
            <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-semibold border border-emerald-100">
              Aktif
            </span>
          </div>

          <!-- 1. Blok Setoran Sekolah Hari Ini (Jika ada) -->
          <div v-if="myStudentFeed.monitoring" class="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <i class="bx bx-book-open text-emerald-700"></i>
                Setoran di Sekolah
              </span>
              <span 
                class="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                :class="myStudentFeed.monitoring.status_kelancaran === 'lancar' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'"
              >
                {{ myStudentFeed.monitoring.status_kelancaran === 'lancar' ? 'Lancar' : 'Ulangi' }}
              </span>
            </div>
            <p class="text-xs font-bold text-slate-900 mt-1">
              {{ formatMateri(myStudentFeed.monitoring) }}
            </p>
            <div class="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <span>Predikat: <strong class="text-slate-800">{{ formatTaqdir(myStudentFeed.monitoring.taqdir) }}</strong></span>
              <span v-if="myStudentFeed.monitoring.musrif?.nama">Disimak: {{ myStudentFeed.monitoring.musrif.nama }}</span>
            </div>
            <p v-if="myStudentFeed.monitoring.catatan" class="text-[11px] text-slate-500 italic pt-1 border-t border-slate-100">
              Catatan: {{ myStudentFeed.monitoring.catatan }}
            </p>
          </div>

          <!-- 2. Blok Aktivitas Rumah & Wazifah (Grid 2 Kolom) -->
          <div class="grid grid-cols-2 gap-2 text-xs">
            <!-- Aktivitas Rumah -->
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2">
              <div class="w-7 h-7 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center flex-shrink-0">
                <i class="bx bx-home-alt text-base"></i>
              </div>
              <div class="min-w-0">
                <span class="text-[10px] text-slate-400 block leading-tight">Aktivitas Rumah</span>
                <span v-if="myStudentFeed.aktivitas_rumah" class="font-bold text-slate-800 text-[11px] truncate block">
                  {{ (myStudentFeed.aktivitas_rumah.sholat_subuh ? 1 : 0) + (myStudentFeed.aktivitas_rumah.sholat_dzuhur ? 1 : 0) + (myStudentFeed.aktivitas_rumah.sholat_ashar ? 1 : 0) + (myStudentFeed.aktivitas_rumah.sholat_maghrib ? 1 : 0) + (myStudentFeed.aktivitas_rumah.sholat_isya ? 1 : 0) }}/5 Sholat
                </span>
                <span v-else class="text-slate-400 italic text-[10px]">Belum diisi</span>
              </div>
            </div>

            <!-- Tugas Wazifah -->
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2">
              <div class="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center flex-shrink-0">
                <i class="bx bx-task text-base"></i>
              </div>
              <div class="min-w-0">
                <span class="text-[10px] text-slate-400 block leading-tight">Tugas Wazifah</span>
                <span 
                  v-if="myStudentFeed.wazifah" 
                  class="font-bold text-[11px] truncate block"
                  :class="myStudentFeed.wazifah.status_selesai ? 'text-emerald-700' : 'text-amber-700'"
                >
                  {{ myStudentFeed.wazifah.status_selesai ? 'Selesai' : 'Belum selesai' }}
                </span>
                <span v-else class="text-slate-400 italic text-[10px]">Belum ada tugas</span>
              </div>
            </div>
          </div>

          <!-- 3. Pesan / Catatan Orang Tua (Jika ada) -->
          <div 
            v-if="myStudentFeed.aktivitas_rumah?.catatan_wali || myStudentFeed.wazifah?.catatan_wali" 
            class="p-3 rounded-xl bg-amber-50/70 border border-amber-200/60 text-xs flex items-start gap-2"
          >
            <i class="bx bx-message-detail text-amber-700 text-base mt-0.5 flex-shrink-0"></i>
            <div class="min-w-0 flex-1">
              <span class="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">Catatan Orang Tua</span>
              <p class="text-[11px] italic text-amber-950 mt-0.5 leading-relaxed">
                "{{ myStudentFeed.wazifah?.catatan_wali || myStudentFeed.aktivitas_rumah?.catatan_wali }}"
              </p>
            </div>
          </div>

          <!-- Shortcut ke Halaman Akademik -->
          <button 
            @click="router.push('/akademik')"
            class="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          >
            <span>Buka Rincian di Menu Akademik</span>
            <i class="bx bx-chevron-right text-sm"></i>
          </button>
        </div>

        <!-- 2. JIKA BELUM ADA DATA HARI INI (STATE KOSONG) -->
        <div v-else class="bg-white rounded-2xl p-6 shadow-xs border border-slate-100 text-center space-y-3">
          <div class="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-2xl">
            <i class="bx bx-news"></i>
          </div>
          <div>
            <h4 class="text-xs font-bold text-slate-800">Belum Ada Aktivitas Hari Ini</h4>
            <p class="text-[11px] text-slate-400 mt-1 max-w-[280px] mx-auto leading-relaxed">
              Belum ada catatan setoran di sekolah maupun laporan mutaba'ah rumah untuk hari ini.
            </p>
          </div>
          <div class="pt-1">
            <button 
              @click="router.push('/daily')"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/60 text-xs font-semibold transition active:scale-95 cursor-pointer"
            >
              <i class="bx bx-edit text-sm"></i>
              <span>Input Aktivitas Rumah</span>
            </button>
          </div>
        </div>
      </section>

    </main>

    <!-- GATE PASS MODAL (QR CODE DIALOG) -->
    <div 
      v-if="showGatePassModal" 
      class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex justify-center items-end sm:items-center p-0 sm:p-4"
      @click.self="showGatePassModal = false"
    >
      <div class="bg-white w-full max-w-[400px] rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl relative animate-fade-in">
        <div class="flex justify-between items-center pb-3 border-b border-slate-100">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold">
              <i class="bx bx-qr-scan text-lg"></i>
            </div>
            <div>
              <h3 class="font-bold text-slate-900 text-sm">Digital Gate Pass</h3>
              <p class="text-[10px] text-slate-500">Tunjukkan pada gerbang saat menjemput siswa</p>
            </div>
          </div>
          <button 
            @click="showGatePassModal = false"
            class="w-7 h-7 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center"
          >
            <i class="bx bx-x text-lg"></i>
          </button>
        </div>

        <div class="my-5 flex flex-col items-center justify-center text-center">
          <!-- QR Dummy Box -->
          <div class="p-3 rounded-2xl bg-slate-50 border-2 border-dashed border-emerald-300">
            <div class="w-44 h-44 bg-white rounded-xl flex flex-col items-center justify-center p-2 shadow-xs">
              <i class="bx bx-qr text-8xl text-slate-900"></i>
              <span class="text-[10px] font-mono font-bold text-slate-500 mt-1">
                {{ selectedStudent?.kode || 'SANTRI-2024' }}
              </span>
            </div>
          </div>

          <div class="mt-4">
            <h4 class="font-bold text-slate-900 text-base">{{ selectedStudent?.nama }}</h4>
            <span class="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-100">
              Kelas {{ selectedStudent?.grade?.level }} {{ selectedStudent?.grade?.label }} • Terverifikasi
            </span>
            <p class="text-[11px] text-slate-500 mt-2 max-w-xs">
              Berlaku untuk izin penjemputan resmi hari ini ({{ todayFormatted }})
            </p>
          </div>
        </div>

        <button 
          @click="showGatePassModal = false"
          class="w-full py-2.5 rounded-xl bg-emerald-800 text-white font-semibold text-xs hover:bg-emerald-900 transition-colors"
        >
          Tutup Gate Pass
        </button>
      </div>
    </div>

    <!-- MODAL DIALOGS / SHEETS -->
    <Jajane 
      :show="showJajaneModal"
      :transaksi="dashboard.last_emoney?.kode" 
      :studentKode="selectedStudent?.kode"
      @close="showJajaneModal = false" 
    />

    <Riwayat 
      :show="showRiwayatModal"
      :transaksi="dashboard.last_pembayaran?.kode"
      :studentKode="selectedStudent?.kode"
      @close="showRiwayatModal = false"
    />

    <!-- CHILD SELECTOR (MODAL PILIH SISWA) -->
    <StudentSelector
      :show="showChildModal"
      :students="dashboard.students"
      :selected="selectedStudent"
      @close="showChildModal = false"
      @select="handleSelectStudent"
    />

    <!-- PANGGILAN MODAL (PEMANGGILAN / PENGUMUMAN) -->
    <PanggilanModal 
      :show="showPanggilanModal" 
      @close="showPanggilanModal = false" 
    />

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import api from '../api/axios'
import StudentSelector from '../components/StudentSelector.vue'
import HomeSlider from '../components/HomeSlider.vue'
import Jajane from '../components/Jajane.vue'
import Riwayat from '../components/Riwayat1.vue'
import PanggilanModal from '../components/PanggilanModal.vue'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

const dashboard = ref({
  student: '',
  students: [],
  slider: [],
  tagihan: 0,
  tabungan: 0,
  emoney: 0,
  last_pembayaran: null,
  last_tabungan: null,
  last_emoney: null
})

const showJajaneModal = ref(false)
const showRiwayatModal = ref(false)
const showPanggilanModal = ref(false)
const showGatePassModal = ref(false)

const selectedStudent = ref(null)
const showChildModal = ref(false)

const loadingStudent = ref(true)
const unreadCount = ref(0)
const isRinging = ref(false)

// Akademik Data State (Valid Data dari Sekolah & Orang Tua)
const akademikData = ref({
  monitoring: null,
  wazifah: null,
  aktivitas_rumah: null,
  loading: false
})

// Feed Aktivitas Siswa Hari Ini (Hanya bernilai objek jika siswa memiliki data/aktivitas hari ini)
const myStudentFeed = computed(() => {
  const m = akademikData.value.monitoring
  const ar = akademikData.value.aktivitas_rumah
  const wz = akademikData.value.wazifah

  const todayStr = new Date().toISOString().split('T')[0]
  const isTodayMonitoring = m && (m.tanggal === todayStr || String(m.tanggal).startsWith(todayStr))
  const isTodayAktivitas = ar && (ar.tanggal === todayStr || String(ar.tanggal).startsWith(todayStr))
  const isTodayWazifah = wz && (wz.tanggal === todayStr || String(wz.tanggal).startsWith(todayStr)) && (wz.status_selesai || (wz.catatan_wali && wz.catatan_wali.trim().length > 0))

  // Hanya bernilai objek jika benar-benar ada data aktivitas siswa hari ini
  if (!isTodayMonitoring && !isTodayAktivitas && !isTodayWazifah) {
    return null
  }

  return {
    nama: selectedStudent.value?.nama || 'Ananda',
    monitoring: isTodayMonitoring ? m : null,
    aktivitas_rumah: isTodayAktivitas ? ar : null,
    wazifah: isTodayWazifah ? wz : null
  }
})

// Helpers Akademik & Mutaba'ah
const formatDate = (d) => {
  if (!d) return '-'
  try {
    const options = { day: 'numeric', month: 'short', year: 'numeric' }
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
  const lower = String(t).toLowerCase()
  if (lower === 'mumtaz') return 'Mumtaz'
  if (lower === '9') return 'Nilai 9'
  if (lower === '8') return 'Nilai 8'
  if (lower === '7') return 'Nilai 7'
  if (lower === 'u') return 'Diulang'
  return t
}

const getMonitoringProgress = computed(() => {
  const m = akademikData.value.monitoring
  if (!m) return { percent: 0, text: '0%' }
  if (m.jenis_setoran === 'pratilawah') {
    const hal = Number(m.halaman) || 1
    const percent = Math.min(100, Math.round((hal / 60) * 100))
    return { percent, text: `Hal. ${hal}` }
  }
  const mulai = Number(m.ziyadah_ayat_mulai || m.murajaah_ayat_mulai) || 1
  const selesai = Number(m.ziyadah_ayat_selesai || m.murajaah_ayat_selesai) || mulai
  const totalAyat = Math.max(1, (selesai - mulai + 1))
  return { percent: 100, text: `${totalAyat} Ayat` }
})

// Checklist Mutaba'ah Dinamis dari Data Riil
const dynamicChecklistItems = computed(() => {
  const ar = akademikData.value.aktivitas_rumah
  const wz = akademikData.value.wazifah

  const sholatCount = (ar?.sholat_subuh ? 1 : 0) +
    (ar?.sholat_dzuhur ? 1 : 0) +
    (ar?.sholat_ashar ? 1 : 0) +
    (ar?.sholat_maghrib ? 1 : 0) +
    (ar?.sholat_isya ? 1 : 0)

  const hasBuku = Array.isArray(ar?.buku_dibaca) && ar.buku_dibaca.length > 0
  const bukuCount = hasBuku ? ar.buku_dibaca.length : 0
  const hasBantu = !!(ar?.kegiatan_bantu_ortu && ar.kegiatan_bantu_ortu.trim().length > 0)
  const isWazifahDone = !!wz?.status_selesai

  return [
    {
      id: 1,
      title: 'Sholat 5 Waktu',
      done: sholatCount === 5,
      status: sholatCount === 5 ? '5/5 Tuntas' : (sholatCount > 0 ? `${sholatCount}/5 Waktu` : 'Belum')
    },
    {
      id: 2,
      title: 'Tugas Wazifah / Tilawah Rumah',
      done: isWazifahDone,
      status: isWazifahDone ? 'Tuntas' : (wz ? 'Belum Selesai' : 'Tidak Ada Tugas')
    },
    {
      id: 3,
      title: 'Literasi / Membaca Buku',
      done: hasBuku,
      status: hasBuku ? `${bukuCount} Buku` : 'Belum'
    },
    {
      id: 4,
      title: 'Berbakti / Bantu Orang Tua',
      done: hasBantu,
      status: hasBantu ? 'Terlaksana' : 'Belum'
    }
  ]
})

const checklistTuntasCount = computed(() => {
  return dynamicChecklistItems.value.filter(item => item.done).length
})

// Format Nominal Rupiah
const format = (value) => {
  return new Intl.NumberFormat('id-ID').format(value || 0)
}

// Inisial Nama Siswa
const getInitials = (nama) => {
  if (!nama) return 'ST'
  const parts = nama.trim().split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return nama.substring(0, 2).toUpperCase()
}

// Format Hari & Tanggal Hari Ini
const todayFormatted = computed(() => {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ]
  const now = new Date()
  const dayName = days[now.getDay()]
  const dateNum = now.getDate()
  const monthName = months[now.getMonth()]
  const year = now.getFullYear()
  return `${dayName}, ${dateNum} ${monthName} ${year}`
})

const fetchUnreadCount = async () => {
  try {
    const res = await api.post('/notifications/unread-count', { student: auth.student })
    unreadCount.value = res.data.unread_count || 0
  } catch (err) {
    console.warn('Gagal ambil unread count')
  }
}

const handleRealtimeNotification = () => {
  unreadCount.value++
  isRinging.value = true
  setTimeout(() => {
    isRinging.value = false
  }, 1000)
}

const fetchAkademikSummary = async (kodeStudent = null) => {
  const targetKode = kodeStudent || selectedStudent.value?.kode || auth.student
  if (!targetKode) return
  akademikData.value.loading = true
  try {
    const res = await api.post('/akademik/summary', {
      student: targetKode,
      tanggal: new Date().toISOString().split('T')[0]
    })
    if (res.data?.status === 'success') {
      // HANYA DATA HARI INI: Tidak menggunakan fallback last_monitoring agar jika belum ada data tampil kosong
      akademikData.value.monitoring = res.data.monitoring || null
      akademikData.value.wazifah = res.data.wazifah || null
      akademikData.value.aktivitas_rumah = res.data.aktivitas_rumah || null
    }
  } catch (err) {
    console.warn('Gagal ambil data akademik:', err)
  } finally {
    akademikData.value.loading = false
  }
}

const fetchDashboard = async (kodeStudent = null) => {
  loadingStudent.value = true
  try {
    const response = await api.post('/dashBoard', {
      student: kodeStudent
    })
    dashboard.value = response.data
  } catch (e) {
    console.error('Error fetchDashboard:', e)
  } finally {
    loadingStudent.value = false
  }
}

onMounted(async () => {
  await fetchDashboard(auth.student)

  if (dashboard.value?.students?.length) {
    selectedStudent.value =
      dashboard.value.students.find(
        s => s.kode === auth.student
      ) || dashboard.value.students[0]

    if (selectedStudent.value && selectedStudent.value.kode !== auth.student) {
      const remember = !!localStorage.getItem('token')
      auth.setStudent(selectedStudent.value.kode, remember)
    }
  }

  // Load valid academic data from server
  await fetchAkademikSummary(selectedStudent.value?.kode || auth.student)

  fetchUnreadCount()
  window.addEventListener('new-firebase-notification', handleRealtimeNotification)
})

onUnmounted(() => {
  window.removeEventListener('new-firebase-notification', handleRealtimeNotification)
})

const handleSelectStudent = async (student) => {
  selectedStudent.value = student
  const remember = !!localStorage.getItem('token')
  auth.setStudent(student.kode, remember)
  await fetchDashboard(student.kode)
  await fetchAkademikSummary(student.kode)
  fetchUnreadCount()
}
</script>