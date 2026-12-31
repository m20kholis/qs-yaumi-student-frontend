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

    <!-- LOADING STATE -->
    <div v-if="loading" class="p-4 space-y-3">
      <div class="h-32 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
      <div class="h-12 bg-white border border-slate-100 rounded-xl animate-pulse"></div>
      <div class="h-44 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
    </div>

    <!-- MAIN CONTENT AREA -->
    <main v-else class="flex flex-col relative w-full pt-3 pb-8 px-4 space-y-3.5">

      <!-- ========================================================================= -->
      <!-- 1. PALING ATAS: HERO BANNER MUTABA'AH -->
      <!-- ========================================================================= -->
      <section class="bg-gradient-to-br from-emerald-800 via-teal-900 to-slate-900 text-white rounded-2xl p-4 shadow-sm relative overflow-hidden">
        <!-- Header Info Kelas & Halaqoh -->
        <div class="flex items-center justify-between gap-2 mb-2 relative z-10">
          <span class="bg-white/15 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-[10px] font-semibold text-emerald-100">
            {{ activeGradeLabel }}
          </span>
          <!-- Nama Halaqoh Anak (atau '-' jika belum ada) -->
          <span class="inline-flex items-center gap-1.5 bg-white text-emerald-950 text-[10px] px-2.5 py-0.5 rounded-full font-bold shadow-xs">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            {{ studentHalaqohName }}
          </span>
        </div>

        <div class="relative z-10 flex items-center justify-between">
          <div class="flex flex-col">
            <div class="flex items-center gap-1.5 mb-1">
              <i class="bx bx-badge-check text-emerald-300 text-base"></i>
              <span class="text-[10px] font-bold tracking-wider uppercase text-emerald-200">Mutaba'ah Yaumiyah</span>
            </div>
            <h2 class="text-base font-bold text-white leading-tight">
              Buku Aktivitas {{ currentStudent?.nama || 'Ananda' }}
            </h2>
            <p class="text-[11px] text-emerald-100/90 mt-0.5">Bina karakter mulia & disiplin mandiri di rumah</p>
          </div>
          <div class="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-emerald-200 flex-shrink-0">
            <i class="bx bx-task text-2xl"></i>
          </div>
        </div>

        <!-- TOMBOL PINTAS RIWAYAT & GRAFIK -->
        <div class="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between">
          <span class="text-[11px] text-emerald-200/90 font-medium flex items-center gap-1">
            <i class="bx bx-line-chart text-emerald-300"></i>
            <span>Pantau tren &amp; konsistensi ananda</span>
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
      <!-- 2. DIBAWAH BANNER: SEGMENTED TABS NAVIGATION (FORM, PROGRESS, PAPAN PRESTASI) -->
      <!-- ========================================================================= -->
      <section>
        <div class="bg-slate-200/80 p-1 rounded-xl flex items-center justify-between gap-1 text-xs font-semibold">
          <button
            @click="activeSubTab = 'form'"
            class="flex-1 py-2 px-1 text-center rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
            :class="activeSubTab === 'form' ? 'bg-white text-emerald-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'"
          >
            <span>Form Harian</span>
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
            <span>Papan Prestasi</span>
          </button>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- 3. KONTEN TAB: SUB-TAB 1: FORM AKTIVITAS HARIAN DI RUMAH -->
      <!-- ========================================================================= -->
      <section v-if="activeSubTab === 'form'" class="space-y-3.5">
        
        <!-- HEADER FORM & SELECTOR TANGGAL -->
        <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <h3 class="text-xs font-bold text-slate-800 uppercase tracking-wider">Tanggal Aktivitas</h3>
            <span class="text-[11px] text-slate-400">Pilih hari untuk diisi atau diedit</span>
          </div>
          <div class="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 px-3 py-1.5 rounded-xl transition cursor-pointer">
            <i class="bx bx-calendar text-emerald-700 text-sm"></i>
            <input 
              type="date" 
              v-model="selectedTanggal" 
              @change="loadSummary"
              class="bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
            />
          </div>
        </div>

        <!-- 1. SHOLAT 5 WAKTU (IBADAH WAJIB - TETAP DIHITUNG 5 POIN/WAKTU) -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-800 font-bold text-xs flex items-center justify-center">1</span>
              <div>
                <h4 class="text-xs font-bold text-slate-800 uppercase tracking-wider">Sholat 5 Waktu</h4>
                <span class="text-[10px] text-slate-400 block">5 Poin per waktu sholat</span>
              </div>
            </div>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-100">
              {{ totalSholatCount }} / 5 WAKTU ({{ totalSholatCount * 5 }} Poin)
            </span>
          </div>

          <!-- 5 GRID SHOLAT INTERAKTIF -->
          <div class="grid grid-cols-5 gap-1.5 pt-1">
            <button
              v-for="s in sholatList"
              :key="s.key"
              type="button"
              @click="aktivitasForm[s.key] = !aktivitasForm[s.key]"
              class="flex flex-col items-center justify-between p-2 rounded-xl h-20 transition-all active:scale-95 border cursor-pointer"
              :class="aktivitasForm[s.key] 
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs font-semibold' 
                : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100'"
            >
              <i :class="[s.icon, 'text-lg', aktivitasForm[s.key] ? 'text-emerald-400' : 'text-slate-400']"></i>
              <span class="text-[11px] font-medium leading-none">{{ s.label }}</span>
              <i 
                :class="aktivitasForm[s.key] ? 'bx bxs-check-circle text-emerald-400' : 'bx bx-circle text-slate-300'"
                class="text-sm"
              ></i>
            </button>
          </div>
        </div>

        <!-- 2. BUKU BACAAN & AKTIVITAS BELAJAR (5 POIN/HALAMAN ATAU 10 POIN/AKTIVITAS) -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-800 font-bold text-xs flex items-center justify-center">2</span>
              <div>
                <h4 class="text-xs font-bold text-slate-800 uppercase tracking-wider">Buku Bacaan &amp; Aktivitas Belajar</h4>
                <span class="text-[10px] text-slate-400 block">5 Poin/Halaman Bacaan • 10 Poin/Aktivitas</span>
              </div>
            </div>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-100">
              {{ calculatedSkorBukuDanAktivitas }} Poin
            </span>
          </div>

          <!-- List Buku / Aktivitas Belajar -->
          <div v-if="aktivitasForm.buku_dibaca.length > 0" class="space-y-2.5">
            <div 
              v-for="(b, idx) in aktivitasForm.buku_dibaca" 
              :key="idx"
              class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5 relative"
            >
              <button 
                type="button" 
                @click="removeBuku(idx)"
                class="absolute top-2.5 right-2.5 text-slate-400 hover:text-rose-600 text-lg cursor-pointer"
                title="Hapus"
              >
                <i class="bx bx-trash"></i>
              </button>

              <!-- Pill Toggle Mode: Baca Buku vs Aktivitas Tugas -->
              <div class="flex items-center gap-1.5 pr-8">
                <button
                  type="button"
                  @click="b.tipe = 'buku'"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition active:scale-95 cursor-pointer"
                  :class="b.tipe !== 'aktivitas' 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'"
                >
                  <i class="bx bx-book-open"></i>
                  <span>Baca Buku (Hal)</span>
                </button>
                <button
                  type="button"
                  @click="b.tipe = 'aktivitas'"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition active:scale-95 cursor-pointer"
                  :class="b.tipe === 'aktivitas' 
                    ? 'bg-emerald-700 text-white shadow-xs' 
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'"
                >
                  <i class="bx bx-pencil"></i>
                  <span>Tugas / Aktivitas</span>
                </button>
              </div>

              <!-- JIKA MODE: BACA BUKU (HALAMAN) -->
              <template v-if="b.tipe !== 'aktivitas'">
                <div>
                  <label class="text-[10px] font-bold text-slate-500 uppercase">Judul Buku / Mata Pelajaran:</label>
                  <input 
                    type="text" 
                    v-model="b.nama_mapel" 
                    placeholder="Contoh: Fiqih Ibadah / Sirah Nabawiyah"
                    class="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 mt-0.5 focus:outline-emerald-800"
                  />
                </div>

                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="text-[10px] font-bold text-slate-500 uppercase">Halaman Awal:</label>
                    <input 
                      type="number" 
                      v-model="b.halaman_mulai" 
                      class="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 mt-0.5 focus:outline-emerald-800"
                    />
                  </div>
                  <div>
                    <label class="text-[10px] font-bold text-slate-500 uppercase">Halaman Akhir:</label>
                    <input 
                      type="number" 
                      v-model="b.halaman_selesai" 
                      class="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 mt-0.5 focus:outline-emerald-800"
                    />
                  </div>
                </div>
                <div class="text-[10px] font-semibold text-blue-700 flex items-center justify-between pt-0.5">
                  <span>{{ Math.max(0, (Number(b.halaman_selesai) || 0) - (Number(b.halaman_mulai) || 0) + 1) }} Halaman dibaca</span>
                  <span>+{{ Math.max(0, (Number(b.halaman_selesai) || 0) - (Number(b.halaman_mulai) || 0) + 1) * 5 }} Poin</span>
                </div>
              </template>

              <!-- JIKA MODE: TUGAS / AKTIVITAS BELAJAR (10 POIN) -->
              <template v-else>
                <div>
                  <label class="text-[10px] font-bold text-slate-500 uppercase">Mata Pelajaran:</label>
                  <input 
                    type="text" 
                    v-model="b.nama_mapel" 
                    placeholder="Contoh: Matematika, B. Indo, IPAS"
                    class="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 mt-0.5 focus:outline-emerald-800"
                  />
                </div>
                <div>
                  <label class="text-[10px] font-bold text-slate-500 uppercase">Aktivitas / Tugas Yang Dikerjakan:</label>
                  <textarea 
                    v-model="b.deskripsi" 
                    rows="2"
                    placeholder="Contoh: Mengerjakan PR penjumlahan bersusun / Latihan soal TKA / Menggambar Alur Fotosintesis"
                    class="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 mt-0.5 focus:outline-emerald-800 resize-none"
                  ></textarea>
                </div>
                <div class="text-[10px] font-semibold text-emerald-700 flex items-center justify-between pt-0.5">
                  <span>1 Tugas Belajar Mandiri</span>
                  <span class="font-bold">+10 Poin</span>
                </div>
              </template>
            </div>
          </div>

          <!-- Tombol Tambah Buku / Tugas -->
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button 
              type="button"
              @click="addBuku('buku')"
              class="py-2 px-2 border-2 border-dashed border-blue-200 hover:border-blue-500 rounded-xl text-xs font-semibold text-blue-700 hover:bg-blue-50/50 flex items-center justify-center gap-1.5 transition active:scale-98 cursor-pointer"
            >
              <i class="bx bx-book-plus text-base"></i>
              <span>+ Baca Buku</span>
            </button>
            <button 
              type="button"
              @click="addBuku('aktivitas')"
              class="py-2 px-2 border-2 border-dashed border-emerald-200 hover:border-emerald-500 rounded-xl text-xs font-semibold text-emerald-700 hover:bg-emerald-50/50 flex items-center justify-center gap-1.5 transition active:scale-98 cursor-pointer"
            >
              <i class="bx bx-edit text-base"></i>
              <span>+ Tugas Belajar</span>
            </button>
          </div>
        </div>

        <!-- 3. MEMBANTU ORANG TUA / PEKERJAAN DI RUMAH (DIHITUNG PER ITEM: 10 POIN/ITEM) -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-800 font-bold text-xs flex items-center justify-center">3</span>
              <div>
                <h4 class="text-xs font-bold text-slate-800 uppercase tracking-wider">Membantu Pekerjaan di Rumah</h4>
                <span class="text-[10px] text-slate-400 block">Dihitung per item (10 Poin / item pekerjaan)</span>
              </div>
            </div>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-100">
              {{ aktivitasForm.bantu_ortu_items.length }} Item ({{ aktivitasForm.bantu_ortu_items.length * 10 }} Poin)
            </span>
          </div>

          <!-- Input Tambah Item Pekerjaan Rumah -->
          <div class="flex gap-2">
            <input 
              type="text" 
              v-model="newItemPekerjaan" 
              @keyup.enter="tambahItemPekerjaan"
              placeholder="Ketik pekerjaan (misal: Mencuci piring)..."
              class="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-emerald-800 focus:bg-white"
            />
            <button 
              type="button"
              @click="tambahItemPekerjaan"
              class="px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition active:scale-95 cursor-pointer flex items-center gap-1"
            >
              <i class="bx bx-plus"></i>
              <span>Tambah</span>
            </button>
          </div>

          <!-- Quick-Pick Chips Rekomendasi Pekerjaan Rumah -->
          <div class="space-y-1.5 pt-0.5">
            <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pilihan Cepat:</span>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="preset in presetPekerjaanRumah"
                :key="preset"
                type="button"
                @click="togglePresetPekerjaan(preset)"
                class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition active:scale-95 cursor-pointer flex items-center gap-1"
                :class="aktivitasForm.bantu_ortu_items.includes(preset) 
                  ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs' 
                  : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-slate-100'"
              >
                <i :class="aktivitasForm.bantu_ortu_items.includes(preset) ? 'bx bx-check' : 'bx bx-plus'"></i>
                <span>{{ preset }}</span>
              </button>
            </div>
          </div>

          <!-- List Item Pekerjaan Rumah Yang Aktif Dikerjakan Hari Ini -->
          <div v-if="aktivitasForm.bantu_ortu_items.length > 0" class="space-y-1.5 pt-1 border-t border-slate-100">
            <span class="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Daftar Pekerjaan Yang Dilakukan Hari Ini:
            </span>
            <div class="flex flex-wrap gap-1.5">
              <span 
                v-for="(item, idx) in aktivitasForm.bantu_ortu_items" 
                :key="idx"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200/80 text-xs font-bold shadow-xs"
              >
                <i class="bx bx-check-circle text-emerald-700"></i>
                <span>{{ item }}</span>
                <button 
                  type="button" 
                  @click="hapusItemPekerjaan(idx)"
                  class="ml-0.5 text-emerald-600 hover:text-rose-600 font-black cursor-pointer text-sm"
                  title="Hapus item"
                >
                  &times;
                </button>
              </span>
            </div>
          </div>
          <div v-else class="text-[11px] text-slate-400 italic bg-slate-50 p-2.5 rounded-xl text-center">
            Belum ada item pekerjaan rumah yang ditambahkan hari ini.
          </div>
        </div>

        <!-- 4. KEDISIPLINAN GADGET / HP (OPSI A: GRADASI WAKTU & AKTIVITAS) -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-800 font-bold text-xs flex items-center justify-center">4</span>
              <div>
                <h4 class="text-xs font-bold text-slate-800 uppercase tracking-wider">Kedisiplinan Gadget</h4>
                <span class="text-[10px] text-slate-400 block">
                  {{ !aktivitasForm.main_gadget ? 'Bebas gadget mendapat bonus +10 Poin' : `Poin Gadget: +${calculatedSkorGadget} Poin` }}
                </span>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
                :class="calculatedSkorGadget > 0 
                  ? 'bg-purple-50 text-purple-800 border-purple-200' 
                  : 'bg-slate-100 text-slate-600 border-slate-200'"
              >
                +{{ calculatedSkorGadget }}
              </span>
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  v-model="aktivitasForm.main_gadget" 
                  class="sr-only peer"
                >
                <div class="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-700"></div>
              </label>
            </div>
          </div>

          <!-- JIKA MENGGUNAKAN GADGET HARI INI (MULTIPLE SESI AKTIVITAS) -->
          <div v-if="aktivitasForm.main_gadget" class="space-y-3 pt-1 border-t border-slate-100">
            <!-- List Sesi Gadget -->
            <div class="space-y-3">
              <div 
                v-for="(session, sIdx) in aktivitasForm.gadget_items" 
                :key="session.id || sIdx"
                class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5 relative transition-all"
              >
                <!-- Header Sesi & Tombol Hapus -->
                <div class="flex items-center justify-between border-b border-slate-200/60 pb-1.5">
                  <div class="flex items-center gap-1.5">
                    <span class="w-5 h-5 rounded-full bg-purple-100 text-purple-900 text-[10px] font-bold flex items-center justify-center">
                      {{ sIdx + 1 }}
                    </span>
                    <span class="text-xs font-bold text-slate-800">Sesi Gadget #{{ sIdx + 1 }}</span>
                    <span 
                      class="text-[10px] font-bold px-1.5 py-0.5 rounded-md"
                      :class="session.kategori === 'edukasi' ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'"
                    >
                      {{ session.kategori === 'edukasi' ? 'Belajar / Edukasi' : 'Hiburan / Game' }}
                    </span>
                  </div>
                  <button 
                    type="button" 
                    @click="removeGadgetItem(sIdx)"
                    class="text-[11px] font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-0.5 cursor-pointer"
                    v-if="aktivitasForm.gadget_items.length > 1"
                  >
                    <i class="bx bx-trash"></i>
                    <span>Hapus</span>
                  </button>
                </div>

                <!-- 1. Kategori Penggunaan Sesi -->
                <div>
                  <label class="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Kategori:
                  </label>
                  <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    <button
                      v-for="kat in presetKategoriGadget"
                      :key="kat.key"
                      type="button"
                      @click="session.kategori = kat.key"
                      class="p-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 transition active:scale-95 cursor-pointer"
                      :class="session.kategori === kat.key 
                        ? 'bg-purple-800 text-white border-purple-800 shadow-xs' 
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'"
                    >
                      <i :class="kat.icon"></i>
                      <span>{{ kat.label }}</span>
                    </button>
                  </div>
                </div>

                <!-- 2. Aktivitas Yang Diakses Sesi Ini -->
                <div>
                  <label class="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Aktivitas / Yang Diakses:
                  </label>
                  <input 
                    type="text" 
                    v-model="session.aktivitas" 
                    :placeholder="session.kategori === 'edukasi' ? 'Contoh: Menonton video sains / Belajar Canva / Quizziz' : 'Contoh: Main game Roblox / Buka YouTube / Main ML'"
                    class="w-full bg-white border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-emerald-800"
                  />
                </div>

                <!-- 3. Durasi Penggunaan Sesi Ini -->
                <div>
                  <label class="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Durasi Penggunaan (Opsional):
                  </label>
                  <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    <button
                      v-for="dur in presetDurasiGadget"
                      :key="dur.key"
                      type="button"
                      @click="session.durasi = dur.key"
                      class="p-1.5 rounded-lg border text-[10px] font-bold flex flex-col items-center justify-center transition active:scale-95 cursor-pointer"
                      :class="session.durasi === dur.key 
                        ? 'bg-purple-800 text-white border-purple-800 shadow-xs' 
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'"
                    >
                      <span>{{ dur.label }}</span>
                      <span class="text-[9px] font-normal opacity-85">{{ dur.sub }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tombol Tambah Sesi Gadget -->
            <div class="grid grid-cols-2 gap-2 pt-0.5">
              <button 
                type="button"
                @click="addGadgetItem('edukasi')"
                class="py-2 px-2 border-2 border-dashed border-emerald-300 hover:border-emerald-600 rounded-xl text-xs font-semibold text-emerald-800 hover:bg-emerald-50/50 flex items-center justify-center gap-1.5 transition active:scale-98 cursor-pointer"
              >
                <i class="bx bx-book-reader text-base"></i>
                <span>+ Sesi Belajar / Edukasi</span>
              </button>
              <button 
                type="button"
                @click="addGadgetItem('game')"
                class="py-2 px-2 border-2 border-dashed border-purple-300 hover:border-purple-600 rounded-xl text-xs font-semibold text-purple-800 hover:bg-purple-50/50 flex items-center justify-center gap-1.5 transition active:scale-98 cursor-pointer"
              >
                <i class="bx bx-game text-base"></i>
                <span>+ Sesi Hiburan / Game</span>
              </button>
            </div>

            <!-- Info Preview Penilaian Opsi A Gabungan -->
            <div class="p-2.5 rounded-xl bg-purple-50/70 border border-purple-200/80 text-[11px] text-purple-900 flex items-center justify-between">
              <div class="flex items-center gap-1.5">
                <i class="bx bx-info-circle text-purple-700 text-base"></i>
                <span>{{ keteranganStatusGadget }}</span>
              </div>
              <span class="font-bold text-purple-800 shrink-0">+{{ calculatedSkorGadget }} Poin</span>
            </div>
          </div>

          <!-- JIKA BEBAS GADGET (TIDAK PAKAI HP) -->
          <div v-else class="text-[11px] text-emerald-800 bg-emerald-50/70 p-2.5 rounded-xl flex items-center justify-between border border-emerald-200/80">
            <div class="flex items-center gap-1.5">
              <i class="bx bx-check-shield text-base text-emerald-700"></i>
              <span>Alhamdulillah, ananda disiplin tanpa gadget hari ini.</span>
            </div>
            <span class="font-bold text-emerald-800 shrink-0">+10 Poin</span>
          </div>
        </div>

        <!-- 5. CATATAN & PARAF WALI -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-center gap-2">
            <span class="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-800 font-bold text-xs flex items-center justify-center">5</span>
            <h4 class="text-xs font-bold text-slate-800 uppercase tracking-wider">Catatan & Paraf Orang Tua</h4>
          </div>

          <div class="space-y-2">
            <div>
              <label class="text-[11px] font-semibold text-slate-600 block mb-1">Nama Orang Tua / Wali:</label>
              <input 
                type="text" 
                v-model="aktivitasForm.nama_wali" 
                placeholder="Nama Ayah/Bunda"
                class="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-emerald-800 focus:bg-white"
              />
            </div>
            <div>
              <label class="text-[11px] font-semibold text-slate-600 block mb-1">Pesan untuk Ustadz / Wali Kelas:</label>
              <textarea 
                v-model="aktivitasForm.catatan_wali" 
                rows="2" 
                placeholder="Tulis pesan atau evaluasi amalan ananda di rumah..."
                class="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-emerald-800 focus:bg-white resize-none"
              ></textarea>
            </div>
          </div>

          <div 
            v-if="aktivitasForm.paraf_wali_at"
            class="bg-emerald-50/70 border border-emerald-100 rounded-xl p-2.5 flex items-center gap-2 text-emerald-900"
          >
            <i class="bx bxs-check-circle text-emerald-700 text-lg flex-shrink-0"></i>
            <span class="text-xs truncate font-medium">
              Telah diparaf pada: <strong>{{ formatDateTime(aktivitasForm.paraf_wali_at) }}</strong>
            </span>
          </div>

          <!-- BOTTOM ACTION AREA: SAVE & VOICE ACTIONS (SESUAI REFERENSI daily_buku_aktivitas_harian_penilaian) -->
          <div class="flex flex-col space-y-2.5 pt-1">
            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="submitAktivitasRumah"
                :disabled="savingAktivitas"
                class="flex-1 h-12 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-98 disabled:opacity-50 cursor-pointer"
              >
                <i v-if="savingAktivitas" class="bx bx-loader-alt animate-spin text-lg"></i>
                <i v-else class="bx bx-save text-lg"></i>
                <span>{{ savingAktivitas ? 'Menyimpan...' : 'SIMPAN BUKU AKTIVITAS RUMAH' }}</span>
              </button>

              <button
                type="button"
                @click="openVoiceModal"
                :disabled="processingAi"
                title="Input dengan Suara"
                class="w-12 h-12 bg-emerald-100 hover:bg-emerald-200 text-emerald-950 rounded-xl flex items-center justify-center shadow-xs flex-shrink-0 relative group transition-transform active:scale-95 cursor-pointer"
                :class="{ 'bg-rose-600 text-white': isListening }"
              >
                <i v-if="processingAi" class="bx bx-loader-alt animate-spin text-xl"></i>
                <i v-else-if="isListening" class="bx bx-microphone text-xl text-white animate-pulse"></i>
                <i v-else class="bx bx-microphone text-[22px] group-hover:scale-110 transition-transform"></i>
                <span class="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 rounded-full animate-ping"></span>
                <span class="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 rounded-full"></span>
              </button>
            </div>

            <button
              type="button"
              @click="openVoiceModal"
              :disabled="processingAi"
              class="w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-emerald-800 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <i class="bx bx-microphone text-[15px] text-emerald-700"></i>
              <span>Cepat &amp; Praktis: Klik untuk Isi Otomatis Lewat Suara</span>
            </button>
          </div>
        </div>

      </section>

      <!-- ========================================================================= -->
      <!-- 4. KONTEN TAB: SUB-TAB 2: PROGRESS CAPAIAN (4 POIN EVALUASI LENGKAP) -->
      <!-- ========================================================================= -->
      <section v-if="activeSubTab === 'progress'" class="space-y-3.5">
        
        <!-- HEADER PROGRESS & REKAP 4 POIN -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-sm font-bold text-slate-900">Rekap & Progress 4 Poin</h2>
              <span class="text-[11px] text-slate-500">Evaluasi mutaba'ah & konsistensi di rumah</span>
            </div>
            <div class="px-3 py-1 rounded-full bg-emerald-800 text-white font-bold text-xs shadow-xs">
              Total: {{ progressData?.total_poin || 0 }} Poin
            </div>
          </div>

          <!-- Filter Periode Tab -->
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
        </div>

        <!-- 1. SHOLAT 5 WAKTU METRIC CARD -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center text-lg">
                <i class="bx bx-check-shield"></i>
              </div>
              <div>
                <h3 class="text-xs font-bold text-slate-900 uppercase tracking-wider">1. Sholat 5 Waktu (Ibadah Wajib)</h3>
                <span class="text-[11px] text-slate-500">
                  {{ progressData?.sholat?.total_tuntas || 0 }} dari {{ progressData?.sholat?.target_total || 35 }} waktu sholat tuntas
                </span>
              </div>
            </div>
            <div class="text-right">
              <span class="text-lg font-black text-emerald-800 leading-none">{{ progressData?.sholat?.poin || 0 }}</span>
              <span class="text-[10px] text-slate-400 block font-medium">Poin</span>
            </div>
          </div>

          <!-- Consistency Progress Bar -->
          <div class="space-y-1">
            <div class="flex justify-between text-[11px] font-semibold">
              <span class="text-slate-500">Konsistensi Sholat:</span>
              <span class="text-emerald-800">{{ progressData?.sholat?.persen || 0 }}% Tercapai</span>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div 
                class="h-full bg-emerald-700 rounded-full transition-all duration-500" 
                :style="{ width: (progressData?.sholat?.persen || 0) + '%' }"
              ></div>
            </div>
          </div>

          <!-- Mini Day Breakdown (Subuh, Dzuhur, Ashar, Maghrib, Isya) -->
          <div class="grid grid-cols-5 gap-1 pt-1 text-center text-[10px]">
            <div class="bg-slate-50 p-1.5 rounded-lg border border-slate-100">
              <span class="text-slate-400 block font-medium">Subuh</span>
              <span class="font-bold text-emerald-800">{{ progressData?.sholat?.breakdown?.subuh || '-' }}</span>
            </div>
            <div class="bg-slate-50 p-1.5 rounded-lg border border-slate-100">
              <span class="text-slate-400 block font-medium">Dzuhur</span>
              <span class="font-bold text-emerald-800">{{ progressData?.sholat?.breakdown?.dzuhur || '-' }}</span>
            </div>
            <div class="bg-slate-50 p-1.5 rounded-lg border border-slate-100">
              <span class="text-slate-400 block font-medium">Ashar</span>
              <span class="font-bold text-emerald-800">{{ progressData?.sholat?.breakdown?.ashar || '-' }}</span>
            </div>
            <div class="bg-slate-50 p-1.5 rounded-lg border border-slate-100">
              <span class="text-slate-400 block font-medium">Maghrib</span>
              <span class="font-bold text-emerald-800">{{ progressData?.sholat?.breakdown?.maghrib || '-' }}</span>
            </div>
            <div class="bg-slate-50 p-1.5 rounded-lg border border-slate-100">
              <span class="text-slate-400 block font-medium">Isya</span>
              <span class="font-bold text-emerald-800">{{ progressData?.sholat?.breakdown?.isya || '-' }}</span>
            </div>
          </div>
        </div>

        <!-- 2. BUKU & LITERASI CARD -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
                <i class="bx bx-book-open"></i>
              </div>
              <div>
                <h3 class="text-xs font-bold text-slate-900 uppercase tracking-wider">2. Buku Bacaan & Tugas Belajar</h3>
                <span class="text-[11px] text-slate-500">
                  {{ progressData?.buku?.total_halaman || 0 }} Halaman • {{ progressData?.buku?.total_aktivitas || 0 }} Tugas
                </span>
              </div>
            </div>
            <div class="text-right">
              <span class="text-lg font-black text-blue-600 leading-none">{{ progressData?.buku?.poin || 0 }}</span>
              <span class="text-[10px] text-slate-400 block font-medium">Poin</span>
            </div>
          </div>

          <!-- Book & Task list badges -->
          <div v-if="progressData?.buku?.list_buku && progressData.buku.list_buku.length > 0" class="flex flex-wrap gap-1.5">
            <template v-for="(bk, idx) in progressData.buku.list_buku" :key="idx">
              <span 
                v-if="bk.tipe === 'aktivitas'"
                class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-100 text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <i class="bx bx-edit text-emerald-600"></i>
                <span>{{ bk.nama }}: {{ bk.keterangan }}</span>
                <span class="font-bold text-emerald-700 ml-0.5">(+10 Pts)</span>
              </span>
              <span 
                v-else
                class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-100 text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <i class="bx bx-book text-blue-600"></i>
                <span>{{ bk.nama }} ({{ bk.halaman }} hal)</span>
              </span>
            </template>
          </div>
          <div v-else class="text-[11px] text-slate-400 italic">
            Belum ada catatan membaca atau tugas belajar pada periode ini
          </div>

          <!-- Target Bar -->
          <div class="space-y-1">
            <div class="flex justify-between text-[11px] font-semibold">
              <span class="text-slate-500">Target: {{ progressData?.buku?.target_halaman || 15 }} Hal</span>
              <span class="text-blue-800">{{ progressData?.buku?.persen || 0 }}% Tercapai</span>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div 
                class="h-full bg-blue-600 rounded-full transition-all duration-500" 
                :style="{ width: (progressData?.buku?.persen || 0) + '%' }"
              ></div>
            </div>
          </div>
        </div>

        <!-- 3. MEMBANTU PEKERJAAN DI RUMAH (DIHITUNG PER ITEM) -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center text-lg">
                <i class="bx bx-home-heart"></i>
              </div>
              <div>
                <h3 class="text-xs font-bold text-slate-900 uppercase tracking-wider">3. Membantu Pekerjaan di Rumah</h3>
                <span class="text-[11px] text-slate-500">
                  {{ progressData?.pekerjaan_rumah?.total_items || 0 }} item pekerjaan rumah diselesaikan
                </span>
              </div>
            </div>
            <div class="text-right">
              <span class="text-lg font-black text-amber-700 leading-none">{{ progressData?.pekerjaan_rumah?.poin || 0 }}</span>
              <span class="text-[10px] text-slate-400 block font-medium">Poin</span>
            </div>
          </div>

          <!-- Daftar item pekerjaan rumah yang dilakukan -->
          <div v-if="progressData?.pekerjaan_rumah?.items && progressData.pekerjaan_rumah.items.length > 0" class="flex flex-wrap gap-1.5">
            <span 
              v-for="(it, idx) in progressData.pekerjaan_rumah.items" 
              :key="idx"
              class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-bold flex items-center gap-1 shadow-xs"
            >
              <i class="bx bx-check text-amber-700"></i>
              <span>{{ it }}</span>
            </span>
          </div>
          <div v-else class="text-[11px] text-slate-400 italic">
            Belum ada item pekerjaan rumah yang tercatat pada periode ini
          </div>

          <!-- Konsistensi Membantu di Rumah -->
          <div class="space-y-1">
            <div class="flex justify-between text-[11px] font-semibold">
              <span class="text-slate-500">Konsistensi Membantu di Rumah:</span>
              <span class="text-amber-800">{{ progressData?.pekerjaan_rumah?.persen_konsistensi || 0 }}% Hari Aktif</span>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div 
                class="h-full bg-amber-600 rounded-full transition-all duration-500" 
                :style="{ width: (progressData?.pekerjaan_rumah?.persen_konsistensi || 0) + '%' }"
              ></div>
            </div>
          </div>
        </div>

        <!-- 4. KONTROL GADGET CARD -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center text-lg">
                <i class="bx bx-devices"></i>
              </div>
              <div>
                <h3 class="text-xs font-bold text-slate-900 uppercase tracking-wider">4. Kontrol Screentime Gadget</h3>
                <span class="text-[11px] text-slate-500">
                  {{ progressData?.gadget?.hari_bebas || 0 }} hari bebas gadget tanpa HP
                </span>
              </div>
            </div>
            <div class="text-right">
              <span class="text-lg font-black text-purple-700 leading-none">{{ progressData?.gadget?.poin || 0 }}</span>
              <span class="text-[10px] text-slate-400 block font-medium">Poin</span>
            </div>
          </div>

          <div class="space-y-1">
            <div class="flex justify-between text-[11px] font-semibold">
              <span class="text-slate-500">Kedisiplinan Bebas Gadget:</span>
              <span class="text-purple-800">{{ progressData?.gadget?.persen_konsistensi || 0 }}% Tercapai</span>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div 
                class="h-full bg-purple-600 rounded-full transition-all duration-500" 
                :style="{ width: (progressData?.gadget?.persen_konsistensi || 0) + '%' }"
              ></div>
            </div>
          </div>
        </div>

      </section>

      <!-- ========================================================================= -->
      <!-- 5. KONTEN TAB: SUB-TAB 3: PAPAN PRESTASI DAILY (DAILY LEADERBOARD) -->
      <!-- ========================================================================= -->
      <section v-if="activeSubTab === 'rankings'" class="space-y-3.5">
        
        <!-- HEADER PAPAN PRESTASI DAILY & FILTER -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Papan Prestasi</h3>
              <p class="text-[11px] text-slate-500">
                Peringkat {{ filterAspekLabel }}
              </p>
            </div>
            <!-- Tombol Ganti Halaqoh (Menggantikan bx bx-star) -->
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

          <!-- Periode Tabs -->
          <div class="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold gap-1">
            <button
              @click="switchPeriode('mingguan')"
              class="flex-1 py-1.5 rounded-lg transition-all text-center cursor-pointer"
              :class="periode === 'mingguan' ? 'bg-white text-emerald-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
            >
              Pekan Ini
            </button>
            <button
              @click="switchPeriode('bulanan')"
              class="flex-1 py-1.5 rounded-lg transition-all text-center cursor-pointer"
              :class="periode === 'bulanan' ? 'bg-white text-emerald-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
            >
              Bulan Ini
            </button>
            <button
              @click="switchPeriode('tahun_ajaran')"
              class="flex-1 py-1.5 rounded-lg transition-all text-center cursor-pointer"
              :class="periode === 'tahun_ajaran' ? 'bg-white text-emerald-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
            >
              Tahun Ajaran
            </button>
          </div>

          <!-- FILTER 1: PILIHAN ASPEK AMALAN (SEMUANYA | SHOLAT | BUKU | BANTU PEKERJAAN | TIDAK MAIN GADGET) -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-[11px] font-bold text-slate-700">Filter Aspek Amalan:</span>
              <span class="text-[10px] text-teal-800 font-bold bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                {{ filterAspekLabel }}
              </span>
            </div>
            
            <div class="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar -mx-1 px-1">
              <button
                v-for="a in aspekList"
                :key="a.key"
                @click="switchFilterAspek(a.key)"
                class="flex-shrink-0 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border cursor-pointer active:scale-95 whitespace-nowrap"
                :class="filterAspek === a.key 
                  ? 'bg-teal-900 text-white border-teal-900 shadow-xs' 
                  : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100'"
              >
                <i :class="[a.icon, 'text-sm', filterAspek === a.key ? 'text-teal-200' : 'text-slate-400']"></i>
                <span>{{ a.label }}</span>
              </button>
            </div>
          </div>

          <!-- FILTER 2: KRITERIA PENGURUTAN: POIN | KONSISTENSI | KOMBINASI -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-[11px] font-bold text-slate-700">Urutkan Berdasarkan:</span>
              <span class="text-[10px] text-slate-400 font-medium">
                {{ filterRankBy === 'poin' ? 'Total Poin Capaian' : (filterRankBy === 'konsistensi' ? 'Kedisiplinan & Rutinitas' : 'Poin & Rutinitas') }}
              </span>
            </div>
            <div class="grid grid-cols-3 gap-1.5 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70">
              <button
                @click="switchFilterRank('poin')"
                class="py-2 px-2 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                :class="filterRankBy === 'poin' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200/60'"
              >
                <div class="flex items-center gap-1">
                  <i class="bx bx-award text-sm"></i>
                  <span>Poin</span>
                </div>
                <span class="text-[9px] font-medium" :class="filterRankBy === 'poin' ? 'text-teal-100' : 'text-slate-400'">Skor Amalan</span>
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
                <span class="text-[9px] font-medium" :class="filterRankBy === 'konsistensi' ? 'text-amber-100' : 'text-slate-400'">Rutin & Disiplin</span>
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

          <!-- KETERANGAN ATURAN PENILAIAN SESUAI ASPEK & FILTER AKTIF -->
          <div 
            class="rounded-xl p-2.5 text-[11px] leading-snug border transition-all"
            :class="filterRankBy === 'poin' ? 'bg-teal-50/70 border-teal-200/60 text-teal-950' : (filterRankBy === 'konsistensi' ? 'bg-amber-50/70 border-amber-200/60 text-amber-950' : 'bg-slate-50 border-slate-200/80 text-slate-800')"
          >
            <div class="flex items-start gap-1.5">
              <i 
                class="bx text-sm mt-0.5 flex-shrink-0"
                :class="filterRankBy === 'poin' ? 'bx-award text-teal-700' : (filterRankBy === 'konsistensi' ? 'bx-flame text-amber-600' : 'bx-intersect text-slate-700')"
              ></i>
              <div>
                <template v-if="filterAspek === 'sholat'">
                  <strong>Fokus Sholat 5 Waktu:</strong> Menilai pelaksanaan ibadah sholat Subuh, Dzuhur, Ashar, Maghrib, dan Isya ananda (5 poin/waktu).
                </template>
                <template v-else-if="filterAspek === 'buku'">
                  <strong>Fokus Literasi & Belajar:</strong> Menilai membaca buku pelajaran (5 poin/halaman) dan aktivitas tugas belajar mandiri (10 poin/tugas).
                </template>
                <template v-else-if="filterAspek === 'bantu_ortu'">
                  <strong>Fokus Membantu Pekerjaan:</strong> Menilai bakti ananda membantu orang tua seperti menyapu, mencuci, merapikan kasur (10 poin/aktivitas).
                </template>
                <template v-else-if="filterAspek === 'gadget'">
                  <strong>Fokus Kedisiplinan Gadget (Opsi A):</strong> Menilai bebas dari HP/gadget (+10 poin) serta penggunaan terkontrol ≤ 30 mnt / edukasi (+5 poin).
                </template>
                <template v-else>
                  <strong>Semua Aspek Amalan:</strong> Akumulasi Sholat 5 Waktu + Halaman Buku & Tugas Belajar + Membantu Pekerjaan Rumah + Kedisiplinan Gadget.
                </template>
              </div>
            </div>
          </div>
        </div>

        <!-- PODIUM TOP 3 DAILY -->
        <div v-if="sortedRankingsDaily.length > 0" class="bg-gradient-to-b from-teal-900 via-slate-800 to-slate-900 text-white rounded-2xl p-4 shadow-sm space-y-4">
          <div class="text-center">
            <span class="text-[10px] text-teal-200 font-bold tracking-widest uppercase">
              {{ filterRankBy === 'poin' ? 'Peringkat Poin Tertinggi' : (filterRankBy === 'konsistensi' ? 'Siswa Paling Konsisten' : 'Peringkat Juara Kombinasi') }}
            </span>
            <h4 class="text-sm font-bold text-white mt-0.5">
              <template v-if="filterAspek === 'sholat'">Bintang Sholat 5 Waktu {{ activeGradeLabel }}</template>
              <template v-else-if="filterAspek === 'buku'">Bintang Literasi Buku {{ activeGradeLabel }}</template>
              <template v-else-if="filterAspek === 'bantu_ortu'">Bintang Berbakti di Rumah {{ activeGradeLabel }}</template>
              <template v-else-if="filterAspek === 'gadget'">Bintang Bebas Gadget {{ activeGradeLabel }}</template>
              <template v-else>Bintang Mutaba'ah {{ activeGradeLabel }}</template>
            </h4>
          </div>

          <div class="grid grid-cols-3 gap-2 pt-2 items-end">
            <!-- Rank 2 -->
            <div class="flex flex-col items-center text-center">
              <template v-if="sortedRankingsDaily[1]">
                <div class="relative">
                  <div class="w-12 h-12 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center font-bold text-sm shadow-md ring-2 ring-slate-300">
                    {{ getInitials(sortedRankingsDaily[1].nama) }}
                  </div>
                  <span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-300 text-slate-800 text-[10px] font-black flex items-center justify-center shadow-xs">
                    2
                  </span>
                </div>
                <span class="text-xs font-bold text-white mt-2 max-w-[85px] truncate block">{{ sortedRankingsDaily[1].nama }}</span>
                <span class="text-[10px] text-teal-200 font-semibold truncate max-w-[85px] block">
                  {{ sortedRankingsDaily[1].display_val }} {{ sortedRankingsDaily[1].display_unit }}
                </span>
                <div class="w-full h-14 bg-white/10 rounded-t-xl mt-1.5 flex items-center justify-center text-[11px] font-bold text-slate-300">
                  Perak
                </div>
              </template>
              <div v-else class="h-20 flex items-center justify-center text-[10px] text-white/40">-</div>
            </div>

            <!-- Rank 1 -->
            <div class="flex flex-col items-center text-center">
              <template v-if="sortedRankingsDaily[0]">
                <div class="relative">
                  <div class="w-14 h-14 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center font-black text-base shadow-lg ring-4 ring-amber-300/40">
                    {{ getInitials(sortedRankingsDaily[0].nama) }}
                  </div>
                  <i class="bx bxs-crown text-amber-300 text-xl absolute -top-4 left-1/2 -translate-x-1/2"></i>
                  <span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-400 text-amber-950 text-[10px] font-black flex items-center justify-center shadow-xs">
                    1
                  </span>
                </div>
                <span class="text-xs font-extrabold text-white mt-2 max-w-[95px] truncate block">{{ sortedRankingsDaily[0].nama }}</span>
                <span class="text-[11px] text-amber-300 font-bold truncate max-w-[95px] block">
                  {{ sortedRankingsDaily[0].display_val }} {{ sortedRankingsDaily[0].display_unit }}
                </span>
                <div class="w-full h-20 bg-amber-400/20 border-t-2 border-amber-300 rounded-t-xl mt-1.5 flex items-center justify-center text-xs font-extrabold text-amber-300">
                  Juara 1
                </div>
              </template>
              <div v-else class="h-24 flex items-center justify-center text-[10px] text-white/40">-</div>
            </div>

            <!-- Rank 3 -->
            <div class="flex flex-col items-center text-center">
              <template v-if="sortedRankingsDaily[2]">
                <div class="relative">
                  <div class="w-12 h-12 rounded-full bg-amber-700 text-amber-100 flex items-center justify-center font-bold text-sm shadow-md ring-2 ring-amber-600">
                    {{ getInitials(sortedRankingsDaily[2].nama) }}
                  </div>
                  <span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-600 text-white text-[10px] font-black flex items-center justify-center shadow-xs">
                    3
                  </span>
                </div>
                <span class="text-xs font-bold text-white mt-2 max-w-[85px] truncate block">{{ sortedRankingsDaily[2].nama }}</span>
                <span class="text-[10px] text-teal-200 font-semibold truncate max-w-[85px] block">
                  {{ sortedRankingsDaily[2].display_val }} {{ sortedRankingsDaily[2].display_unit }}
                </span>
                <div class="w-full h-10 bg-white/10 rounded-t-xl mt-1.5 flex items-center justify-center text-[11px] font-bold text-amber-400">
                  Perunggu
                </div>
              </template>
              <div v-else class="h-16 flex items-center justify-center text-[10px] text-white/40">-</div>
            </div>
          </div>
        </div>

        <!-- LIST PERINGKAT DAILY LENGKAP -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2.5">
          <div class="flex items-center justify-between pb-1">
            <h4 class="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Daftar Siswa Terdisiplin ({{ sortedRankingsDaily.length }})
            </h4>
            <span class="text-[11px] text-slate-400">
              {{ filterAspekLabel }} • {{ filterRankBy === 'poin' ? 'Poin' : (filterRankBy === 'konsistensi' ? 'Konsistensi' : 'Kombinasi') }}
            </span>
          </div>

          <div v-if="sortedRankingsDaily.length > 0" class="space-y-1.5">
            <div 
              v-for="item in sortedRankingsDaily" 
              :key="item.santri_id"
              class="flex items-center justify-between p-2.5 rounded-xl border transition-colors"
              :class="item.is_my_child ? 'bg-teal-50/80 border-teal-200 shadow-xs ring-1 ring-teal-300' : 'bg-slate-50 border-slate-100'"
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
                    <span v-if="item.is_my_child" class="px-1.5 py-0.2 rounded bg-teal-800 text-white text-[9px] font-bold">
                      Ananda
                    </span>
                  </div>
                  <span class="text-[10px] text-slate-400 block mt-0.5 truncate">
                    {{ item.display_sub }}
                  </span>
                </div>
              </div>

              <div class="text-right flex-shrink-0 ml-2">
                <span class="text-sm font-extrabold text-teal-800 block">
                  {{ item.display_val }}
                </span>
                <span class="text-[9px] text-slate-400 block">
                  {{ item.display_unit }}
                </span>
              </div>
            </div>
          </div>

          <div v-else class="text-center py-8 text-slate-400 space-y-2">
            <i class="bx bx-award text-4xl text-slate-300"></i>
            <p class="text-xs font-semibold text-slate-600">Belum Ada Amalan Tercatat</p>
            <p class="text-[11px] text-slate-400 max-w-xs mx-auto">
              Belum ada siswa yang memiliki catatan {{ filterAspekLabel.toLowerCase() }} pada periode ini.
            </p>
          </div>
        </div>

      </section>

    </main>

    <!-- VOICE LISTENING FLOATING CARD OVERLAY (SESUAI REFERENSI code.html:L334-L373) -->
    <div
      v-if="showVoiceModal"
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center px-4"
    >
      <div class="w-full max-w-sm bg-slate-900 text-white rounded-2xl p-4 shadow-2xl relative flex flex-col space-y-3 transform transition-all duration-300">
        <!-- Top bar modal -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-full" :class="processingAi ? 'bg-amber-400 animate-spin' : (isListening ? 'bg-rose-500 animate-pulse' : 'bg-emerald-400')"></span>
            <span class="text-xs font-bold" :class="processingAi ? 'text-amber-300' : (isListening ? 'text-rose-400' : 'text-emerald-300')">
              {{ processingAi ? 'AI Assistant Memproses...' : (isListening ? 'Mendengarkan... Silakan Bicara' : 'Siap Merekam Suara') }}
            </span>
          </div>
          <button
            type="button"
            @click="closeVoiceModal"
            class="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 cursor-pointer"
          >
            <i class="bx bx-x text-lg"></i>
          </button>
        </div>

        <!-- Prompt box -->
        <div class="rounded-xl bg-white/5 p-3 text-slate-300 border border-white/10">
          <p v-if="!voiceTranscript" class="text-xs italic leading-relaxed text-slate-400">
            "Katakan misalnya: 'Hari ini sholat lengkap, bantu mencuci piring dan mencuci baju, baca fiqih hal 10 sampai 15...'"
          </p>
          <div v-else class="space-y-1">
            <span class="text-[10px] uppercase font-bold text-emerald-400 tracking-wider block">Suara Terdeteksi:</span>
            <p class="text-xs font-medium text-white leading-relaxed">
              {{ voiceTranscript }}
            </p>
          </div>
        </div>

        <!-- Action / Status bar -->
        <div class="flex items-center justify-between pt-1">
          <div class="flex items-center gap-1.5 text-slate-400 text-[11px]">
            <i class="bx bx-magic-wand text-emerald-400 text-sm"></i>
            <span>{{ isListening ? 'Otomatis proses saat hening' : 'Klik mic untuk mulai berbicara' }}</span>
          </div>

          <!-- Pulsing Red Recording Mic Bubble -->
          <button
            type="button"
            @click="toggleVoiceRecordInModal"
            :disabled="processingAi"
            class="relative flex items-center justify-center cursor-pointer active:scale-95 transition"
            title="Klik untuk mulai/berhenti bicara"
          >
            <div v-if="isListening" class="absolute w-12 h-12 bg-rose-500/30 rounded-full animate-ping"></div>
            <div 
              class="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg transition"
              :class="processingAi ? 'bg-slate-700' : (isListening ? 'bg-rose-600' : 'bg-emerald-600 hover:bg-emerald-700')"
            >
              <i v-if="processingAi" class="bx bx-loader-alt animate-spin text-lg"></i>
              <i v-else class="bx bx-microphone text-xl"></i>
            </div>
          </button>
        </div>

        <!-- Tombol Manual Selesai -->
        <div v-if="voiceTranscript && !processingAi" class="pt-1">
          <button
            type="button"
            @click="stopAndProcessVoiceAi"
            class="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            <i class="bx bx-check"></i>
            <span>Selesai Bicara &amp; Proses Otomatis</span>
          </button>
        </div>
      </div>
    </div>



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
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api/axios'
import Swal from 'sweetalert2'
import StudentSelector from '../components/StudentSelector.vue'
import HalaqohSelector from '../components/HalaqohSelector.vue'
import PanggilanModal from '../components/PanggilanModal.vue'

const router = useRouter()

// State
const activeSubTab = ref('form') // 'form' | 'progress' | 'rankings'
const loading = ref(true)
const loadingStudent = ref(false)
const savingAktivitas = ref(false)

const students = ref([])
const currentStudent = ref(null)
const showChildModal = ref(false)
const showHalaqohModal = ref(false)
const showPanggilanModal = ref(false)
const unreadCount = ref(0)
const isRinging = ref(false)

// Halaqoh State
const halaqohList = ref([])
const activeHalaqoh = ref(null)

const selectedTanggal = ref(new Date().toISOString().split('T')[0])

// Voice AI Assistant State
const isListening = ref(false)
const showVoiceModal = ref(false)
const voiceTranscript = ref('')
const processingAi = ref(false)
const recognitionSupported = ref(false)
let recognition = null
let silenceTimer = null
const SILENCE_DURATION_MS = 1500

const openVoiceModal = () => {
  showVoiceModal.value = true
  startVoiceRecordingDirectly()
}

const closeVoiceModal = () => {
  cancelVoiceRecording()
  showVoiceModal.value = false
}

const toggleVoiceRecordInModal = () => {
  if (isListening.value) {
    if (voiceTranscript.value.trim().length >= 3) {
      stopAndProcessVoiceAi()
    } else {
      cancelVoiceRecording()
    }
  } else {
    startVoiceRecordingDirectly()
  }
}

// Tab Aktivitas Data
const sholatList = [
  { key: 'sholat_subuh', label: 'Subuh', icon: 'bx bx-circle' },
  { key: 'sholat_dzuhur', label: 'Dzuhur', icon: 'bx bx-sun' },
  { key: 'sholat_ashar', label: 'Ashar', icon: 'bx bx-cloud-sun' },
  { key: 'sholat_maghrib', label: 'Maghrib', icon: 'bx bx-moon' },
  { key: 'sholat_isya', label: 'Isya', icon: 'bx bx-planet' },
]

// Preset rekomendasi pekerjaan rumah
const presetPekerjaanRumah = [
  'Mencuci piring',
  'Mencuci baju',
  'Menyapu lantai',
  'Mengepel lantai',
  'Merapikan tempat tidur',
  'Menyiram tanaman',
  'Membuang sampah',
]

const newItemPekerjaan = ref('')

const aktivitasForm = ref({
  sholat_subuh: false,
  sholat_dzuhur: false,
  sholat_ashar: false,
  sholat_maghrib: false,
  sholat_isya: false,
  buku_dibaca: [],
  bantu_ortu_items: [],
  kegiatan_bantu_ortu: '',
  main_gadget: false,
  gadget_items: [],
  gadget_keterangan: '',
  nama_wali: '',
  catatan_wali: '',
  paraf_wali_at: null,
})

// Progress & Peringkat Daily State
const periode = ref('mingguan')
const filterRankBy = ref('poin') // 'poin' | 'konsistensi' | 'kombinasi'
const filterAspek = ref('all') // 'all' | 'sholat' | 'buku' | 'bantu_ortu' | 'gadget'
const progressData = ref(null)
const rankingsDaily = ref([])

// Daftar Pilihan Filter Aspek Amalan
const aspekList = [
  { key: 'all', label: 'Semuanya', icon: 'bx bx-grid-alt', sub: 'Semua Amalan' },
  { key: 'sholat', label: 'Sholat 5 Waktu', icon: 'bx bx-sun', sub: 'Ibadah Wajib' },
  { key: 'buku', label: 'Buku Bacaan', icon: 'bx bx-book-open', sub: 'Literasi' },
  { key: 'bantu_ortu', label: 'Membantu Pekerjaan', icon: 'bx bx-home-heart', sub: 'Bakti Rumah' },
  { key: 'gadget', label: 'Tidak Main Gadget', icon: 'bx bx-devices', sub: 'Disiplin Screen' },
]

const filterAspekLabel = computed(() => {
  const item = aspekList.find(a => a.key === filterAspek.value)
  return item ? item.label : 'Semua Amalan'
})

const activeGradeLabel = computed(() => {
  if (currentStudent.value?.grade) {
    const g = currentStudent.value.grade
    return `Kelas ${g.level} ${g.label} - ${g.laqob}`
  }
  return 'Daily'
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

// Computed sorted rankings daily berdasarkan filter aspek dan metode perankingan
const sortedRankingsDaily = computed(() => {
  if (!rankingsDaily.value || rankingsDaily.value.length === 0) return []

  // 1. Filter awal berdasarkan aspek amalan yang dipilih
  let filtered = rankingsDaily.value.filter(item => {
    if (filterAspek.value === 'sholat') {
      return (Number(item.total_sholat) || 0) > 0 || (Number(item.skor_sholat) || 0) > 0
    }
    if (filterAspek.value === 'buku') {
      return (Number(item.total_halaman_buku) || 0) > 0 || (Number(item.skor_buku) || 0) > 0
    }
    if (filterAspek.value === 'bantu_ortu') {
      return (Number(item.skor_bantu_ortu) || 0) > 0
    }
    if (filterAspek.value === 'gadget') {
      return (Number(item.hari_bebas_gadget) || 0) > 0 || (Number(item.skor_gadget) || 0) > 0
    }
    return (Number(item.skor_daily) || 0) > 0 || (Number(item.hari_aktif_daily) || 0) > 0
  })

  // 2. Format properti siswa sesuai aspek & metode
  const list = filtered.map(item => {
    const skorDaily = Number(item.skor_daily) || 0
    const hariAktif = Number(item.hari_aktif_daily) || 0
    const totalSholat = Number(item.total_sholat) || 0
    const skorSholat = Number(item.skor_sholat) || (totalSholat * 5)
    const totalHalamanBuku = Number(item.total_halaman_buku) || 0
    const skorBuku = Number(item.skor_buku) || (totalHalamanBuku * 5)
    const skorBantuOrtu = Number(item.skor_bantu_ortu) || 0
    const itemBantuCount = Math.round(skorBantuOrtu / 10)
    const skorGadget = Number(item.skor_gadget) || 0
    const hariBebasGadget = Number(item.hari_bebas_gadget) || Math.round(skorGadget / 5)

    const skorKonsistensi = Number(item.skor_konsistensi_daily) || (hariAktif * 20 + totalSholat * 5)
    const skorKombinasi = Number(item.skor_kombinasi_daily) || (skorDaily + skorKonsistensi)

    let displayVal = skorDaily
    let displayUnit = 'Poin'
    let displaySub = `${skorSholat} pts sholat • ${skorBantuOrtu} pts pekerjaan • ${skorBuku} pts buku`

    if (filterAspek.value === 'sholat') {
      if (filterRankBy.value === 'konsistensi') {
        displayVal = totalSholat
        displayUnit = 'x Sholat'
      } else {
        displayVal = skorSholat
        displayUnit = 'Poin'
      }
      displaySub = `${totalSholat}x waktu sholat tertunaikan • ${skorSholat} poin`
    } else if (filterAspek.value === 'buku') {
      if (filterRankBy.value === 'konsistensi') {
        displayVal = totalHalamanBuku
        displayUnit = 'Hal.'
      } else {
        displayVal = skorBuku
        displayUnit = 'Poin'
      }
      displaySub = `${totalHalamanBuku} halaman buku dibaca • ${skorBuku} poin literasi`
    } else if (filterAspek.value === 'bantu_ortu') {
      if (filterRankBy.value === 'konsistensi') {
        displayVal = itemBantuCount
        displayUnit = 'Aktivitas'
      } else {
        displayVal = skorBantuOrtu
        displayUnit = 'Poin'
      }
      displaySub = `${itemBantuCount} kegiatan membantu di rumah • ${skorBantuOrtu} poin`
    } else if (filterAspek.value === 'gadget') {
      if (filterRankBy.value === 'konsistensi') {
        displayVal = hariBebasGadget
        displayUnit = 'Hari'
      } else {
        displayVal = skorGadget
        displayUnit = 'Poin'
      }
      displaySub = `${hariBebasGadget} hari bebas HP / gadget • ${skorGadget} poin`
    } else {
      // Semuanya
      if (filterRankBy.value === 'konsistensi') {
        displayVal = hariAktif
        displayUnit = 'Hari Aktif'
        displaySub = `${hariAktif} hari aktif • ${totalSholat}x sholat • ${skorDaily} poin`
      } else if (filterRankBy.value === 'kombinasi') {
        displayVal = skorKombinasi
        displayUnit = 'Skor'
        displaySub = `${skorDaily} poin amalan • ${hariAktif} hari aktif`
      } else {
        displayVal = skorDaily
        displayUnit = 'Poin'
        displaySub = `${skorSholat} pts sholat • ${skorBantuOrtu} pts pekerjaan • ${skorBuku} pts buku`
      }
    }

    return {
      ...item,
      skor_daily: skorDaily,
      hari_aktif_daily: hariAktif,
      total_sholat: totalSholat,
      skor_sholat: skorSholat,
      total_halaman_buku: totalHalamanBuku,
      skor_buku: skorBuku,
      skor_bantu_ortu: skorBantuOrtu,
      item_bantu_count: itemBantuCount,
      skor_gadget: skorGadget,
      hari_bebas_gadget: hariBebasGadget,
      skor_konsistensi_daily: skorKonsistensi,
      skor_kombinasi_daily: skorKombinasi,
      display_val: displayVal,
      display_unit: displayUnit,
      display_sub: displaySub,
    }
  })

  // 3. Sorting pengurutan sesuai aspek & metode
  if (filterAspek.value === 'sholat') {
    if (filterRankBy.value === 'konsistensi') {
      list.sort((a, b) => (b.total_sholat !== a.total_sholat ? b.total_sholat - a.total_sholat : b.skor_sholat - a.skor_sholat))
    } else {
      list.sort((a, b) => (b.skor_sholat !== a.skor_sholat ? b.skor_sholat - a.skor_sholat : b.total_sholat - a.total_sholat))
    }
  } else if (filterAspek.value === 'buku') {
    if (filterRankBy.value === 'konsistensi') {
      list.sort((a, b) => (b.total_halaman_buku !== a.total_halaman_buku ? b.total_halaman_buku - a.total_halaman_buku : b.skor_buku - a.skor_buku))
    } else {
      list.sort((a, b) => (b.skor_buku !== a.skor_buku ? b.skor_buku - a.skor_buku : b.total_halaman_buku - a.total_halaman_buku))
    }
  } else if (filterAspek.value === 'bantu_ortu') {
    list.sort((a, b) => b.skor_bantu_ortu - a.skor_bantu_ortu)
  } else if (filterAspek.value === 'gadget') {
    if (filterRankBy.value === 'konsistensi') {
      list.sort((a, b) => (b.hari_bebas_gadget !== a.hari_bebas_gadget ? b.hari_bebas_gadget - a.hari_bebas_gadget : b.skor_gadget - a.skor_gadget))
    } else {
      list.sort((a, b) => (b.skor_gadget !== a.skor_gadget ? b.skor_gadget - a.skor_gadget : b.hari_bebas_gadget - a.hari_bebas_gadget))
    }
  } else {
    // Semuanya
    if (filterRankBy.value === 'konsistensi') {
      list.sort((a, b) => {
        if (b.hari_aktif_daily !== a.hari_aktif_daily) return b.hari_aktif_daily - a.hari_aktif_daily
        if (b.total_sholat !== a.total_sholat) return b.total_sholat - a.total_sholat
        return b.skor_daily - a.skor_daily
      })
    } else if (filterRankBy.value === 'kombinasi') {
      list.sort((a, b) => (b.skor_kombinasi_daily !== a.skor_kombinasi_daily ? b.skor_kombinasi_daily - a.skor_kombinasi_daily : b.skor_daily - a.skor_daily))
    } else {
      list.sort((a, b) => (b.skor_daily !== a.skor_daily ? b.skor_daily - a.skor_daily : b.hari_aktif_daily - a.hari_aktif_daily))
    }
  }

  return list.map((item, index) => ({
    ...item,
    rank: index + 1
  }))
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

const presetKategoriGadget = [
  { key: 'edukasi', label: 'Belajar / Edukasi', icon: 'bx bx-book-reader' },
  { key: 'game', label: 'Main Game', icon: 'bx bx-game' },
  { key: 'medsos', label: 'Medsos / Video', icon: 'bx bx-video' },
  { key: 'lainnya', label: 'Lainnya', icon: 'bx bx-devices' },
]

const presetDurasiGadget = [
  { key: '<= 30', label: '≤ 30 Menit', sub: '+5 Pts (Terkontrol)' },
  { key: '60', label: '1 Jam (31-60 mnt)', sub: '+2 Pts (Batas Wajar)' },
  { key: '> 60', label: '> 1 Jam', sub: '0 Pts (Lama)' },
  { key: 'tanpa_waktu', label: 'Tidak Disebutkan', sub: 'Aktivitas saja' },
]

const calculatedTotalHalaman = computed(() => {
  let total = 0
  for (const b of (aktivitasForm.value.buku_dibaca || [])) {
    if (b.tipe !== 'aktivitas') {
      if (b.total_halaman && !isNaN(b.total_halaman)) {
        total += Number(b.total_halaman)
      } else if (b.halaman_mulai && b.halaman_selesai) {
        const diff = Number(b.halaman_selesai) - Number(b.halaman_mulai) + 1
        total += Math.max(0, diff)
      }
    }
  }
  return total
})

const calculatedTotalAktivitas = computed(() => {
  return (aktivitasForm.value.buku_dibaca || []).filter(b => b.tipe === 'aktivitas').length
})

const calculatedSkorBukuDanAktivitas = computed(() => {
  const skorHalaman = calculatedTotalHalaman.value * 5
  const skorAktivitas = calculatedTotalAktivitas.value * 10
  return skorHalaman + skorAktivitas
})

const addGadgetItem = (kategori = 'game') => {
  if (!aktivitasForm.value.gadget_items) {
    aktivitasForm.value.gadget_items = []
  }
  aktivitasForm.value.gadget_items.push({
    id: Date.now() + Math.random(),
    kategori: kategori,
    aktivitas: '',
    durasi: '<= 30',
  })
}

const removeGadgetItem = (idx) => {
  if (aktivitasForm.value.gadget_items) {
    aktivitasForm.value.gadget_items.splice(idx, 1)
  }
}

watch(() => aktivitasForm.value.main_gadget, (val) => {
  if (val && (!aktivitasForm.value.gadget_items || aktivitasForm.value.gadget_items.length === 0)) {
    addGadgetItem('game')
  }
})

const calculatedSkorGadget = computed(() => {
  if (!aktivitasForm.value.main_gadget || !aktivitasForm.value.gadget_items || aktivitasForm.value.gadget_items.length === 0) {
    return 10 // Bebas Gadget Penuh = +10 Poin
  }

  const items = aktivitasForm.value.gadget_items
  const sesiEdukasi = items.filter(it => it.kategori === 'edukasi')
  const sesiHiburan = items.filter(it => it.kategori !== 'edukasi')

  // Jika HANYA sesi edukasi (tanpa game/medsos sama sekali)
  if (sesiHiburan.length === 0) {
    return 10 // 100% Edukasi Belajar = +10 Poin
  }

  // Jika ADA sesi hiburan:
  const hasOver60 = sesiHiburan.some(it => it.durasi === '> 60')
  const has60 = sesiHiburan.some(it => it.durasi === '60')
  const has30 = sesiHiburan.some(it => it.durasi === '<= 30')

  let skorHiburan = 0
  if (hasOver60) {
    skorHiburan = 0
  } else if (has60) {
    skorHiburan = 2
  } else if (has30) {
    skorHiburan = 5
  } else {
    skorHiburan = 0 // tanpa_waktu
  }

  // Bonus jika ada sesi edukasi
  const bonusEdukasi = sesiEdukasi.length > 0 ? 3 : 0

  return Math.min(10, skorHiburan + bonusEdukasi)
})

const keteranganStatusGadget = computed(() => {
  if (!aktivitasForm.value.main_gadget || !aktivitasForm.value.gadget_items || aktivitasForm.value.gadget_items.length === 0) {
    return 'Disiplin bebas gadget seharian (+10 Pts)'
  }

  const items = aktivitasForm.value.gadget_items
  const sesiEdukasi = items.filter(it => it.kategori === 'edukasi')
  const sesiHiburan = items.filter(it => it.kategori !== 'edukasi')

  if (sesiHiburan.length === 0) {
    return `Murni pemanfaatan edukatif (${sesiEdukasi.length} sesi belajar) (+10 Pts)`
  }

  const hasOver60 = sesiHiburan.some(it => it.durasi === '> 60')
  const has60 = sesiHiburan.some(it => it.durasi === '60')
  const has30 = sesiHiburan.some(it => it.durasi === '<= 30')

  let teksHiburan = ''
  if (hasOver60) teksHiburan = 'Penggunaan hiburan > 1 jam (0 Pts)'
  else if (has60) teksHiburan = 'Penggunaan hiburan 30-60 menit (+2 Pts)'
  else if (has30) teksHiburan = 'Penggunaan hiburan terkontrol ≤ 30 menit (+5 Pts)'
  else teksHiburan = 'Penggunaan hiburan tanpa batas waktu (0 Pts)'

  if (sesiEdukasi.length > 0) {
    return `${teksHiburan} + Bonus edukasi belajar (+3 Pts)`
  }
  return teksHiburan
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
    loadDailyProgressAndRankings()
  }
}

const switchPeriode = (p) => {
  periode.value = p
  loadDailyProgressAndRankings(p)
}

const switchFilterRank = (filter) => {
  filterRankBy.value = filter
  loadDailyProgressAndRankings()
}

const switchFilterAspek = (aspek) => {
  filterAspek.value = aspek
  loadDailyProgressAndRankings()
}

const handleSelectStudent = (student) => {
  currentStudent.value = student
  showChildModal.value = false
  activeHalaqoh.value = null
  loadSummary()
  loadDailyProgressAndRankings()
}

// Manajemen Item Pekerjaan Rumah
const tambahItemPekerjaan = () => {
  const text = newItemPekerjaan.value.trim()
  if (!text) return
  if (!aktivitasForm.value.bantu_ortu_items.includes(text)) {
    aktivitasForm.value.bantu_ortu_items.push(text)
  }
  newItemPekerjaan.value = ''
}

const togglePresetPekerjaan = (preset) => {
  const idx = aktivitasForm.value.bantu_ortu_items.indexOf(preset)
  if (idx >= 0) {
    aktivitasForm.value.bantu_ortu_items.splice(idx, 1)
  } else {
    aktivitasForm.value.bantu_ortu_items.push(preset)
  }
}

const hapusItemPekerjaan = (index) => {
  aktivitasForm.value.bantu_ortu_items.splice(index, 1)
}

const addBuku = (tipe = 'buku') => {
  aktivitasForm.value.buku_dibaca.push({
    tipe: tipe,
    nama_mapel: '',
    halaman_mulai: 1,
    halaman_selesai: 1,
    deskripsi: '',
    keterangan: '',
  })
}

const removeBuku = (index) => {
  aktivitasForm.value.buku_dibaca.splice(index, 1)
}

// Helper parsing string pekerjaan rumah ke array
const parsePekerjaanStringToArray = (str) => {
  if (!str) return []
  if (Array.isArray(str)) return str
  try {
    const parsed = JSON.parse(str)
    if (Array.isArray(parsed)) return parsed
  } catch (e) {}

  const cleaned = str.replace(/^(hari ini\s*(membantu)?|membantu\s*)/i, '').trim()
  const parts = cleaned.split(/,|\n|;|\s+dan\s+/i)
  return parts.map(p => p.trim()).filter(p => p.length > 2)
}

// Load Summary & Aktivitas Rumah Form
const loadSummary = async () => {
  try {
    loading.value = true
    const res = await api.post('/akademik/summary', {
      student: currentStudent.value?.kode,
      tanggal: selectedTanggal.value,
    })

    if (res.data?.status === 'success') {
      const d = res.data
      if (d.student) {
        currentStudent.value = {
          ...(currentStudent.value || {}),
          ...d.student,
        }
      }

      if (d.aktivitas_rumah) {
        const ar = d.aktivitas_rumah
        const items = parsePekerjaanStringToArray(ar.kegiatan_bantu_ortu)

        let loadedGadgetItems = []
        if (Array.isArray(ar.gadget_items)) {
          loadedGadgetItems = ar.gadget_items.map(it => ({
            id: it.id || (Date.now() + Math.random()),
            kategori: it.kategori || 'game',
            aktivitas: it.aktivitas || '',
            durasi: it.durasi || 'tanpa_waktu',
          }))
        } else if (ar.gadget_keterangan) {
          try {
            const parsed = JSON.parse(ar.gadget_keterangan)
            if (Array.isArray(parsed)) {
              loadedGadgetItems = parsed.map(it => ({
                id: it.id || (Date.now() + Math.random()),
                kategori: it.kategori || 'game',
                aktivitas: it.aktivitas || '',
                durasi: it.durasi || 'tanpa_waktu',
              }))
            } else if (parsed && Array.isArray(parsed.items)) {
              loadedGadgetItems = parsed.items.map(it => ({
                id: it.id || (Date.now() + Math.random()),
                kategori: it.kategori || 'game',
                aktivitas: it.aktivitas || '',
                durasi: it.durasi || 'tanpa_waktu',
              }))
            }
          } catch (e) {}
        }

        if (loadedGadgetItems.length === 0 && ar.main_gadget) {
          let kat = ar.gadget_kategori || ''
          let dur = ar.gadget_durasi || ''
          let akt = ar.gadget_aktivitas || ar.gadget_keterangan || ''
          if (ar.gadget_keterangan && typeof ar.gadget_keterangan === 'string') {
            const lower = ar.gadget_keterangan.toLowerCase()
            if (lower.includes('edukasi') || lower.includes('belajar') || lower.includes('tugas')) kat = 'edukasi'
            else if (lower.includes('game') || lower.includes('main')) kat = 'game'
            else if (lower.includes('medsos') || lower.includes('youtube') || lower.includes('tiktok') || lower.includes('video')) kat = 'medsos'
            else kat = 'lainnya'

            if (lower.includes('30 menit') || lower.includes('setengah jam') || lower.includes('<= 30')) dur = '<= 30'
            else if (lower.includes('1 jam') || lower.includes('60 menit') || lower.includes('31-60')) dur = '60'
            else if (lower.includes('> 1 jam') || lower.includes('2 jam') || lower.includes('lama')) dur = '> 60'
            else dur = 'tanpa_waktu'
          }
          loadedGadgetItems = [{
            id: Date.now(),
            kategori: kat || 'game',
            aktivitas: akt,
            durasi: dur || '<= 30',
          }]
        }

        const parsedBuku = Array.isArray(ar.buku_dibaca) ? ar.buku_dibaca.map(b => ({
          tipe: b.tipe || (b.deskripsi ? 'aktivitas' : 'buku'),
          nama_mapel: b.nama_mapel || '',
          halaman_mulai: b.halaman_mulai || 1,
          halaman_selesai: b.halaman_selesai || 1,
          deskripsi: b.deskripsi || '',
          keterangan: b.keterangan || '',
          total_halaman: b.total_halaman || 0,
        })) : []

        aktivitasForm.value = {
          sholat_subuh: !!ar.sholat_subuh,
          sholat_dzuhur: !!ar.sholat_dzuhur,
          sholat_ashar: !!ar.sholat_ashar,
          sholat_maghrib: !!ar.sholat_maghrib,
          sholat_isya: !!ar.sholat_isya,
          buku_dibaca: parsedBuku,
          bantu_ortu_items: items,
          kegiatan_bantu_ortu: ar.kegiatan_bantu_ortu || '',
          main_gadget: !!ar.main_gadget,
          gadget_items: loadedGadgetItems,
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
          bantu_ortu_items: [],
          kegiatan_bantu_ortu: '',
          main_gadget: false,
          gadget_items: [],
          gadget_keterangan: '',
          nama_wali: '',
          catatan_wali: '',
          paraf_wali_at: null,
        }
      }
    }
  } catch (e) {
    console.error('Failed to load daily summary:', e)
  } finally {
    loading.value = false
  }
}

const handleSelectHalaqoh = (item) => {
  activeHalaqoh.value = item
  showHalaqohModal.value = false
  loadDailyProgressAndRankings(null, null, null, item.id)
}

// Load Progress Capaian Daily & Rankings
const loadDailyProgressAndRankings = async (p = null, f = null, a = null, h = null) => {
  if (p) periode.value = p
  if (f) filterRankBy.value = f
  if (a) filterAspek.value = a
  if (h !== null && h !== undefined) {
    if (h === 'ALL') {
      activeHalaqoh.value = { id: 'ALL', nama: 'Semua Halaqoh', pengampu: 'Semua Santri di Kelas' }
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
      filter_rank_daily: filterRankBy.value,
      filter_aspek: filterAspek.value,
      filter_aspek_daily: filterAspek.value,
    }
    if (activeHalaqoh.value?.id) {
      payload.halaqoh = activeHalaqoh.value.id
    }
    const res = await api.post('/akademik/feed', payload)

    if (res.data?.status === 'success') {
      progressData.value = res.data.progress_capaian_daily || null
      const rDaily = res.data.rankings_daily || []
      rankingsDaily.value = rDaily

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
    console.error('Failed to load daily progress & rankings:', e)
  }
}

// Submit Form Aktivitas Rumah
const submitAktivitasRumah = async () => {
  try {
    savingAktivitas.value = true

    let ketGadget = ''
    if (aktivitasForm.value.main_gadget && aktivitasForm.value.gadget_items?.length > 0) {
      const parts = aktivitasForm.value.gadget_items.map((it, idx) => {
        const foundKat = presetKategoriGadget.find(k => k.key === it.kategori)
        const foundDur = presetDurasiGadget.find(d => d.key === it.durasi)
        const katLabel = foundKat ? foundKat.label : it.kategori
        const durLabel = foundDur && it.durasi !== 'tanpa_waktu' ? ` (${foundDur.label})` : ''
        const akt = it.aktivitas ? `: ${it.aktivitas}` : ''
        return `${idx + 1}. [${katLabel}]${akt}${durLabel}`
      })
      ketGadget = JSON.stringify({
        items: aktivitasForm.value.gadget_items,
        ringkasan: parts.join(' | ')
      })
    }

    const payload = {
      ...aktivitasForm.value,
      gadget_items: aktivitasForm.value.gadget_items,
      gadget_keterangan: ketGadget,
      bantu_ortu_items: aktivitasForm.value.bantu_ortu_items,
      kegiatan_bantu_ortu: aktivitasForm.value.bantu_ortu_items.join(', '),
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

      // Refresh progress
      loadDailyProgressAndRankings()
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

// ==========================================
// VOICE AI ASSISTANT
// ==========================================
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
              if (parts.length > 0 && parts[parts.length - 1].toLowerCase() === part.toLowerCase()) continue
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
          if (silenceTimer) clearTimeout(silenceTimer)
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

  if (!recognition) initSpeechRecognition()

  if (!recognitionSupported.value) {
    Swal.fire({
      icon: 'info',
      title: 'Fitur Suara Belum Didukung',
      text: 'Browser ini tidak mendukung perekaman suara Speech API. Silakan isi form secara manual.',
      confirmButtonColor: '#004337',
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
  if (!promptText || promptText.length < 3) return

  try {
    processingAi.value = true

    const currentFormData = {
      sholat_subuh: !!aktivitasForm.value.sholat_subuh,
      sholat_dzuhur: !!aktivitasForm.value.sholat_dzuhur,
      sholat_ashar: !!aktivitasForm.value.sholat_ashar,
      sholat_maghrib: !!aktivitasForm.value.sholat_maghrib,
      sholat_isya: !!aktivitasForm.value.sholat_isya,
      buku_dibaca: Array.isArray(aktivitasForm.value.buku_dibaca) ? aktivitasForm.value.buku_dibaca : [],
      bantu_ortu_items: Array.isArray(aktivitasForm.value.bantu_ortu_items) ? aktivitasForm.value.bantu_ortu_items : [],
      kegiatan_bantu_ortu: aktivitasForm.value.bantu_ortu_items.join(', '),
      main_gadget: !!aktivitasForm.value.main_gadget,
      gadget_items: Array.isArray(aktivitasForm.value.gadget_items) ? aktivitasForm.value.gadget_items : [],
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
        aktivitasForm.value.buku_dibaca = d.buku_dibaca.map(b => {
          const tipe = b.tipe === 'aktivitas' ? 'aktivitas' : 'buku'
          const mulai = Number(b.halaman_mulai) || 1
          const selesai = Number(b.halaman_selesai) || mulai
          return {
            tipe: tipe,
            nama_mapel: b.nama_mapel || '',
            deskripsi: b.deskripsi || (tipe === 'aktivitas' ? (b.keterangan || b.nama_mapel || '') : ''),
            keterangan: b.keterangan || '',
            halaman_mulai: mulai,
            halaman_selesai: selesai,
            total_halaman: tipe === 'aktivitas' ? 0 : (Number(b.total_halaman) || Math.max(1, selesai - mulai + 1)),
          }
        })
      }

      // Handle item pekerjaan rumah dari AI
      if (Array.isArray(d.bantu_ortu_items) && d.bantu_ortu_items.length > 0) {
        aktivitasForm.value.bantu_ortu_items = d.bantu_ortu_items.map(it => it.trim()).filter(it => it.length > 2)
      } else if (d.kegiatan_bantu_ortu) {
        const parsed = parsePekerjaanStringToArray(d.kegiatan_bantu_ortu)
        if (parsed.length > 0) {
          aktivitasForm.value.bantu_ortu_items = parsed
        }
      }

      // Handle penggunaan gadget & rincian sesi gadget
      aktivitasForm.value.main_gadget = !!d.main_gadget
      if (d.main_gadget) {
        if (Array.isArray(d.gadget_items) && d.gadget_items.length > 0) {
          aktivitasForm.value.gadget_items = d.gadget_items.map(it => ({
            id: Date.now() + Math.random(),
            kategori: it.kategori || 'game',
            aktivitas: it.aktivitas || '',
            durasi: it.durasi || 'tanpa_waktu',
          }))
        } else if (!aktivitasForm.value.gadget_items || aktivitasForm.value.gadget_items.length === 0) {
          aktivitasForm.value.gadget_items = [{
            id: Date.now(),
            kategori: 'game',
            aktivitas: d.gadget_keterangan || '',
            durasi: 'tanpa_waktu',
          }]
        }
        aktivitasForm.value.gadget_keterangan = d.gadget_keterangan || ''
      } else {
        aktivitasForm.value.gadget_items = []
        aktivitasForm.value.gadget_keterangan = ''
      }
      aktivitasForm.value.catatan_wali = d.catatan_wali || ''

      // Swal.fire({
      //   icon: 'success',
      //   title: 'Form Terisi Otomatis!',
      //   text: 'AI Assistant berhasil mengisi data aktivitas dari rekaman suara Anda.',
      //   timer: 2000,
      //   showConfirmButton: false,
      // })
    } else {
      throw new Error(res.data?.message || 'Gagal mengekstrak data dari AI.')
    }
  } catch (err) {
    console.error('Error processing AI voice:', err)
    Swal.fire({
      icon: 'error',
      title: 'Gagal Memproses AI',
      text: err.response?.data?.message || err.message || 'Terjadi gangguan saat memproses suara dengan AI Assistant.',
      confirmButtonColor: '#004337',
    })
  } finally {
    processingAi.value = false
    voiceTranscript.value = ''
    showVoiceModal.value = false
  }
}

onMounted(async () => {
  initSpeechRecognition()
  await fetchStudents()
  await loadSummary()
  await loadDailyProgressAndRankings()
})
</script>
