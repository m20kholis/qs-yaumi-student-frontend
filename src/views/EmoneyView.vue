<template>
  <div class="relative flex min-h-screen w-full max-w-[430px] mx-auto flex-col bg-[#f8f9fc] overflow-x-hidden pb-28 text-slate-800">
    
    <!-- ========================================================================= -->
    <!-- 1. HEADER PORTAL SISWA (KONSISTEN DENGAN /home, /tahfidz, /daily, /feed)  -->
    <!-- ========================================================================= -->
    <header class="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-[0_1px_8px_rgba(0,0,0,0.03)]">
      <div class="h-16 px-4 flex items-center justify-between gap-2 max-w-[430px] mx-auto">
        <!-- Back Button & Student Info Selector -->
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <button 
            @click="goHome"
            class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition active:scale-95 cursor-pointer flex-shrink-0"
            title="Kembali ke Beranda"
          >
            <i class="bx bx-chevron-left text-2xl"></i>
          </button>

          <div class="flex items-center gap-2 min-w-0 cursor-pointer" @click="showChildModal = true">
            <div class="w-9 h-9 rounded-full bg-emerald-800 text-emerald-100 flex items-center justify-center font-bold text-xs shadow-xs ring-2 ring-emerald-50 shrink-0">
              {{ selectedStudent?.nama ? getInitials(selectedStudent.nama) : 'ST' }}
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1">
                <span class="font-bold text-xs text-slate-900 truncate">
                  {{ selectedStudent?.nama || 'Pilih Siswa' }}
                </span>
                <i class="bx bx-chevron-down text-slate-400 text-sm flex-shrink-0"></i>
              </div>
              <span class="text-[10px] text-slate-500 font-medium truncate block">
                Kelas {{ selectedStudent?.grade?.level || '' }} {{ selectedStudent?.grade?.label || '' }} • E-Money
              </span>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center gap-1 flex-shrink-0">
          <button
            @click="showPanggilanModal = true"
            aria-label="Pengumuman / Pemanggilan"
            class="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/70 transition-colors relative"
            title="Pengumuman / Pemanggilan Siswa"
          >
            <i class="bx bx-megaphone text-[19px]"></i>
            <span class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-white"></span>
          </button>

          <button
            @click="router.push('/notification')"
            aria-label="Notifikasi"
            class="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/70 transition-colors relative"
            title="Notifikasi"
          >
            <i class="bx bx-bell text-[19px]"></i>
          </button>

          <button
            @click="router.push('/profile')"
            class="w-7 h-7 rounded-full bg-emerald-800 text-white flex items-center justify-center hover:opacity-90 transition-opacity ml-0.5 shadow-xs"
            title="Profil Siswa"
          >
            <i class="bx bx-user text-xs"></i>
          </button>
        </div>
      </div>
    </header>

    <!-- ========================================================================= -->
    <!-- MAIN CONTENT AREA                                                         -->
    <!-- ========================================================================= -->
    <main class="flex flex-col relative w-full pt-3 pb-8 px-4 space-y-3.5">

      <!-- ========================================================================= -->
      <!-- 2. HERO CARD E-MONEY SANTRI (KARTU SMART NFC EMERALD #0d5c4d)             -->
      <!-- Sesuai referensi mobile_frontend_new_layout/e_money_santri_mutasi_...     -->
      <!-- ========================================================================= -->
      <section class="bg-gradient-to-br from-[#0d5c4d] via-[#094338] to-[#062c25] rounded-2xl p-4 text-white shadow-md relative overflow-hidden">
        <!-- Dekorasi lingkaran aksen arabik halus -->
        <div class="absolute -right-10 -bottom-10 w-44 h-44 rounded-full border-8 border-white/5 pointer-events-none"></div>
        <div class="absolute right-12 -top-12 w-32 h-32 rounded-full border border-white/10 pointer-events-none"></div>

        <div class="relative z-10 flex flex-col space-y-3.5">
          <!-- Card Header & Status Chip -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="inline-flex items-center justify-center p-1.5 bg-emerald-400/20 rounded-lg text-emerald-200">
                <i class="bx bx-credit-card-front text-base"></i>
              </span>
              <span class="text-xs font-semibold tracking-wider text-emerald-100 uppercase">Kartu Emoney</span>
            </div>
            <span 
              class="text-[10px] px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1.5 transition-colors"
              :class="cardLocked ? 'bg-rose-500/30 border border-rose-400/40 text-rose-200' : 'bg-emerald-500/25 border border-emerald-400/40 text-emerald-200'"
            >
              <span class="w-1.5 h-1.5 rounded-full" :class="cardLocked ? 'bg-rose-400' : 'bg-emerald-400 animate-pulse'"></span>
              {{ cardLocked ? 'Terkunci' : 'Aktif' }}
            </span>
          </div>

          <!-- Informasi Saldo -->
          <div>
            <p class="text-[11px] font-medium text-emerald-100/90">Saldo</p>
            <div class="flex items-baseline gap-1 mt-0.5">
              <template v-if="loadingEmoney">
                <div class="h-8 w-36 bg-white/20 rounded-lg animate-pulse"></div>
              </template>
              <template v-else>
                <span class="text-3xl font-extrabold tracking-tight">Rp {{ formatNumber(emoney.balance) }}</span>
              </template>
            </div>
          </div>

          <!-- Peringatan Jika Kartu Dinonaktifkan/Terkunci -->
          <div v-if="cardLocked" class="bg-rose-500/20 border border-rose-400/40 rounded-xl p-2.5 flex items-start gap-2 text-rose-100 text-[11px] leading-tight">
            <i class="bx bx-shield-x text-base flex-shrink-0 text-rose-300 mt-0.5"></i>
            <div>
              <span class="font-bold">Kartu NFC Dinonaktifkan:</span>
              <p class="text-rose-200/90 text-[10px] mt-0.5">Santri tidak dapat belanja di kasir/kantin sampai kunci kartu dibuka.</p>
            </div>
          </div>

          <!-- Detail Nomor Kartu & Limit Harian -->
          <div class="grid grid-cols-2 pt-2 border-t border-white/15 text-xs text-emerald-100/90">
            <div>
              <p class="text-[10px] text-emerald-200/70">ID Kartu / RFID</p>
              <p class="font-mono font-medium tracking-wider text-slate-100 text-xs mt-0.5">
                {{ selectedStudent?.nis || '8820 •••• ' + (selectedStudent?.id ? String(selectedStudent.id).padStart(4, '0') : '0051') }}
              </p>
            </div>
            <div class="text-right">
              <p class="text-[10px] text-emerald-200/70">Limit Jajan Harian</p>
              <p class="font-semibold text-emerald-300 text-xs mt-0.5">
                {{ Number(dailyLimit) > 0 ? `Rp ${formatNumber(dailyLimit)} / hari` : 'Tanpa Batas' }}
              </p>
            </div>
          </div>

          <!-- Quick Action Buttons -->
          <div class="pt-1 grid grid-cols-3 gap-2">
            <button 
              @click="showTopUpModal = true"
              class="bg-white hover:bg-slate-100 text-[#0d5c4d] font-bold text-xs py-2 px-2 rounded-xl shadow-xs flex items-center justify-center gap-1 active:scale-95 transition cursor-pointer"
            >
              <i class="bx bx-plus-circle text-sm font-bold"></i>
              <span>Top Up</span>
            </button>

            <button 
              @click="showLimitModal = true"
              class="bg-white/15 hover:bg-white/25 text-white font-semibold text-xs py-2 px-2 rounded-xl border border-white/20 flex items-center justify-center gap-1 active:scale-95 transition cursor-pointer"
            >
              <i class="bx bx-slider-alt text-sm"></i>
              <span>Atur Limit</span>
            </button>

            <button 
              @click="toggleLockCard"
              class="font-semibold text-xs py-2 px-2 rounded-xl border flex items-center justify-center gap-1 active:scale-95 transition cursor-pointer"
              :class="cardLocked ? 'bg-emerald-500/30 hover:bg-emerald-500/40 text-emerald-200 border-emerald-400/40' : 'bg-white/15 hover:bg-white/25 text-rose-200 border-white/20'"
            >
              <i :class="cardLocked ? 'bx bx-lock-open text-sm' : 'bx bx-lock-alt text-sm'"></i>
              <span>{{ cardLocked ? 'Buka Kunci' : 'Kunci Kartu' }}</span>
            </button>
          </div>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- 3. SEGMENTED TABS (MUTASI EMONEY vs BELANJA KANTIN & TOKO)                -->
      <!-- ========================================================================= -->
      <section data-purpose="segmented-tabs">
        <div class="grid grid-cols-2 p-1 bg-slate-200/80 rounded-xl text-xs font-semibold">
          <button
            @click="activeTab = 'mutasi'"
            class="py-2.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-98"
            :class="activeTab === 'mutasi' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'"
          >
            <i class="bx bx-receipt text-sm" :class="activeTab === 'mutasi' ? 'text-emerald-800 font-bold' : 'text-slate-500'"></i>
            <span>Mutasi eMoney</span>
          </button>

          <button
            @click="activeTab = 'belanja'"
            class="py-2.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-98"
            :class="activeTab === 'belanja' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'"
          >
            <i class="bx bx-store-alt text-sm" :class="activeTab === 'belanja' ? 'text-emerald-800 font-bold' : 'text-slate-500'"></i>
            <span>Belanja Kantin &amp; Toko</span>
          </button>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- 4. FORM FILTER TANGGAL                                                    -->
      <!-- ========================================================================= -->
      <section class="space-y-3">
        <!-- Form Filter Tanggal -->
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="grid grid-cols-2 gap-3">
            <!-- Tanggal Mulai -->
            <div>
              <label class="block text-[10px] font-bold text-slate-500 tracking-wider mb-1 uppercase">TANGGAL MULAI</label>
              <div class="relative">
                <input 
                  v-model="startDate" 
                  type="date"
                  class="w-full text-xs font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl py-2 px-2.5 focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 outline-none transition cursor-pointer"
                />
              </div>
            </div>
            <!-- Tanggal Selesai -->
            <div>
              <label class="block text-[10px] font-bold text-slate-500 tracking-wider mb-1 uppercase">TANGGAL SELESAI</label>
              <div class="relative">
                <input 
                  v-model="endDate" 
                  type="date"
                  class="w-full text-xs font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl py-2 px-2.5 focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 outline-none transition cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2 pt-0.5">
            <button 
              @click="handleFilter"
              :disabled="loadingEmoney"
              class="flex-1 bg-[#10192d] hover:bg-[#1a253f] active:scale-[0.99] text-white font-bold tracking-wider text-xs py-2.5 rounded-xl transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <i v-if="loadingEmoney" class="bx bx-loader-alt animate-spin text-sm"></i>
              <i v-else class="bx bx-filter-alt text-sm"></i>
              <span>TAMPILKAN</span>
            </button>
            
            <button 
              @click="setQuickPreset"
              class="w-10 h-10 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl flex items-center justify-center transition shadow-xs cursor-pointer"
              title="Pilihan Periode Cepat"
            >
              <i class="bx bx-calendar text-base"></i>
            </button>
          </div>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- 5. TAB 1: KONTEN MUTASI EMONEY (TOPUP DEBIT & KREDIT SALDO)               -->
      <!-- Sesuai referensi mobile_frontend_new_layout/e_money_santri_mutasi_...     -->
      <!-- ========================================================================= -->
      <section v-if="activeTab === 'mutasi'" class="space-y-3">
        <!-- Section Title Bar dengan Badge E-SALDO -->
        <div class="flex items-center justify-between pt-1">
          <div>
            <h2 class="text-sm font-bold text-slate-900 tracking-tight">Mutasi eMoney</h2>
            <p class="text-[11px] text-slate-500 font-medium">Transaksi pengisian top up & debit/kredit saldo</p>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-300">
            E-SALDO
          </span>
        </div>

        <!-- Summary Mini Card (Total Masuk & Keluar) -->
        <div class="grid grid-cols-2 gap-2 text-xs">
          <div class="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Top Up</span>
              <span class="text-xs font-bold text-emerald-600 mt-0.5 block">+Rp {{ formatNumber(totalDebit) }}</span>
            </div>
            <div class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <i class="bx bx-down-arrow-alt text-lg"></i>
            </div>
          </div>

          <div class="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Terpakai</span>
              <span class="text-xs font-bold text-rose-500 mt-0.5 block">-Rp {{ formatNumber(totalKredit) }}</span>
            </div>
            <div class="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <i class="bx bx-up-arrow-alt text-lg"></i>
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loadingEmoney" class="space-y-2.5">
          <div v-for="i in 3" :key="i" class="p-3.5 bg-white border border-slate-200/80 rounded-2xl animate-pulse space-y-2">
            <div class="h-4 w-32 bg-slate-200 rounded"></div>
            <div class="h-3 w-24 bg-slate-100 rounded"></div>
          </div>
        </div>

        <!-- Empty State Box (Persis Referensi IMAGE_2) -->
        <div 
          v-else-if="!emoney.list || emoney.list.length === 0"
          class="bg-white rounded-2xl p-8 border border-slate-200/80 shadow-xs flex flex-col items-center text-center justify-center min-h-[220px]"
        >
          <div class="w-14 h-14 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
            <i class="bx bx-credit-card text-2xl"></i>
          </div>
          <h4 class="font-bold text-slate-800 text-sm mb-1">Tidak Ada Mutasi eMoney</h4>
          <p class="text-xs text-slate-400 max-w-xs leading-relaxed">
            Belum ada transaksi pengisian top up atau mutasi saldo pada rentang tanggal ini.
          </p>
        </div>

        <!-- Daftar Mutasi Riwayat Nyata -->
        <div v-else class="space-y-2.5">
          <div 
            v-for="item in emoney.list" 
            :key="item.id || item.kode"
            class="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between hover:border-slate-300 transition"
          >
            <!-- Sisi Kiri: Ikon & Keterangan -->
            <div class="flex items-center gap-3 min-w-0 flex-1">
              <!-- Ikon Hijau jika Debit (Top Up Masuk), Ikon Merah jika Kredit (Belanja/Keluar) -->
              <div 
                v-if="Number(item.debit) > 0"
                class="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0"
              >
                <i class="bx bx-plus text-xl"></i>
              </div>
              <div 
                v-else
                class="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0"
              >
                <i class="bx bx-shopping-bag text-xl"></i>
              </div>

              <div class="min-w-0 pr-2">
                <p class="text-xs font-bold text-slate-900 truncate">
                  {{ Number(item.debit) > 0 ? (item.keterangan || 'Top Up Saldo Masuk') : (item.keterangan || 'Transaksi Kantin / Toko') }}
                </p>
                <p class="text-[11px] text-slate-400 mt-0.5">
                  {{ item.calender || item.tanggal }}
                </p>
                <span class="text-[10px] text-slate-500 font-medium block mt-0.5">
                  Sisa Saldo: Rp {{ formatNumber(item.saldo) }}
                </span>
              </div>
            </div>

            <!-- Sisi Kanan: Nominal & Status -->
            <div class="text-right flex-shrink-0">
              <p 
                v-if="Number(item.debit) > 0"
                class="text-xs font-extrabold text-emerald-600 whitespace-nowrap"
              >
                +Rp {{ formatNumber(item.debit) }}
              </p>
              <p 
                v-else
                class="text-xs font-extrabold text-slate-900 whitespace-nowrap"
              >
                -Rp {{ formatNumber(item.kredit) }}
              </p>

              <!-- Tombol Nota jika Kredit Belanja / Badge Berhasil jika Debit -->
              <div class="mt-1">
                <button
                  v-if="Number(item.kredit) > 0 && item.keterangan && item.keterangan !== 'null'"
                  @click="openReceiptFromMutasi(item)"
                  class="inline-flex items-center gap-1 text-[10px] font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200/60 px-2 py-0.5 rounded-md cursor-pointer transition active:scale-95"
                >
                  <i class="bx bx-receipt text-xs"></i>
                  <span>Nota</span>
                </button>
                <span 
                  v-else-if="Number(item.debit) > 0"
                  class="inline-block text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-md font-medium"
                >
                  Berhasil
                </span>
                <span 
                  v-else
                  class="inline-block text-[10px] text-slate-400"
                >
                  Lunas NFC
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- 6. TAB 2: KONTEN BELANJA KANTIN & TOKO (RINCIAN BELANJA & GRAND TOTAL)     -->
      <!-- Sesuai referensi mobile_frontend_new_layout/e_money_santri_rincian_...    -->
      <!-- ========================================================================= -->
      <section v-if="activeTab === 'belanja'" class="space-y-3.5">
        <!-- Section Title Header & Kategori Quick Pill -->
        <div class="flex items-center justify-between pt-1">
          <div>
            <h2 class="text-sm font-bold text-slate-900 tracking-tight">Rincian Belanja Siswa</h2>
            <p class="text-[11px] text-slate-500 font-medium">Rekap otomatis transaksi kasir tap NFC</p>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-300">
            {{ totalDaysCount }} HARI TERPILIH
          </span>
        </div>

        <!-- Loading State -->
        <div v-if="loadingEmoney" class="space-y-3">
          <div v-for="i in 2" :key="i" class="p-4 bg-white border border-slate-200/80 rounded-2xl animate-pulse space-y-2">
            <div class="h-4 w-40 bg-slate-200 rounded"></div>
            <div class="h-10 bg-slate-100 rounded-xl"></div>
          </div>
        </div>

        <!-- Empty State Belanja -->
        <div 
          v-else-if="groupedBelanja.length === 0"
          class="bg-white rounded-2xl p-8 border border-slate-200/80 shadow-xs flex flex-col items-center text-center justify-center min-h-[220px]"
        >
          <div class="w-14 h-14 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
            <i class="bx bx-store-alt text-2xl"></i>
          </div>
          <h4 class="font-bold text-slate-800 text-sm mb-1">Belum Ada Transaksi Belanja</h4>
          <p class="text-xs text-slate-400 max-w-xs leading-relaxed">
            Tidak ada riwayat pembelanjaan di kantin atau koperasi pada rentang tanggal yang dipilih.
          </p>
        </div>

        <!-- List Group Hari Transaksi Belanja -->
        <div v-else class="space-y-3.5">
          <div 
            v-for="group in groupedBelanja" 
            :key="group.dateKey"
            class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden"
          >
            <!-- Header Group Tanggal -->
            <div class="bg-slate-50 px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-emerald-600"></span>
                <span class="text-xs font-bold text-slate-800 tracking-wide">{{ group.dateKey }}</span>
              </div>
              <span class="text-[11px] font-semibold text-slate-500">{{ group.transaksi.length }} Transaksi</span>
            </div>

            <!-- Daftar Transaksi pada Tanggal Ini -->
            <div class="divide-y divide-slate-100">
              <div 
                v-for="trx in group.transaksi" 
                :key="trx.id || trx.kode"
                class="p-3.5 space-y-2.5"
              >
                <!-- Baris Info Lokasi Kasir & Total Transaksi -->
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <span class="p-1 bg-rose-50 text-rose-600 rounded-md border border-rose-200 flex items-center justify-center">
                      <i class="bx bx-shopping-bag text-sm"></i>
                    </span>
                    <div>
                      <p class="text-xs font-bold text-slate-900 leading-none">
                        {{ trx.nama_toko || (trx.member ? 'Kantin / Maqsaf Sekolah' : 'Koperasi Siswa') }}
                      </p>
                      <p class="text-[10px] text-slate-400 mt-0.5">
                        {{ formatTime(trx.created) }} • Kasir Tap NFC
                      </p>
                    </div>
                  </div>

                  <div class="text-right">
                    <p class="text-xs font-extrabold text-slate-900">Rp {{ formatNumber(trx.total) }}</p>
                    <span class="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-medium border border-emerald-100">
                      Lunas NFC
                    </span>
                  </div>
                </div>

                <!-- Rincian Item Barang (Jika Tersedia) -->
                <div 
                  v-if="trx.sellings && trx.sellings.length > 0"
                  class="bg-slate-50/90 rounded-xl p-2.5 text-xs text-slate-600 space-y-1.5 border border-slate-100"
                >
                  <div 
                    v-for="(s, sIdx) in trx.sellings" 
                    :key="s.id || sIdx"
                    class="flex items-center justify-between"
                    :class="{ 'pt-1.5 border-t border-slate-200/60': sIdx > 0 }"
                  >
                    <div class="flex-1 pr-2">
                      <span class="font-medium text-slate-800 block text-xs">
                        {{ s.barang?.nama || s.nama_barang || 'Item Barang' }}
                      </span>
                      <span class="text-[10px] text-slate-400 block">
                        {{ s.item }} x Rp {{ formatNumber(s.harga) }}
                      </span>
                    </div>
                    <span class="font-bold text-slate-800 text-xs">
                      Rp {{ formatNumber(s.total) }}
                    </span>
                  </div>
                </div>

                <!-- Fallback Tombol Buka Rincian Nota jika sellings belum ter-load -->
                <div v-else class="flex justify-end">
                  <button 
                    @click="openReceiptFromBelanja(trx)"
                    class="text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 cursor-pointer"
                  >
                    <i class="bx bx-receipt text-xs"></i>
                    <span>Lihat Rincian Item Belanja</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Subtotal Hari Ini -->
            <div class="bg-emerald-50/80 px-4 py-2.5 border-t border-emerald-100 flex items-center justify-between text-xs font-bold">
              <span class="text-emerald-800">Total Pengeluaran ({{ group.shortDate }}):</span>
              <span class="text-[#0d5c4d] text-sm font-extrabold">Rp {{ formatNumber(group.total) }}</span>
            </div>
          </div>

          <!-- CARD GRAND TOTAL & REKAP TRANSAKSI -->
          <div class="bg-gradient-to-br from-[#0d5c4d] via-[#094338] to-[#062c25] rounded-2xl p-4 text-white shadow-md" data-purpose="grand-total-card">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-[11px] font-medium text-emerald-200/90">Grand Total Pembelanjaan (Periode Terpilih)</p>
                <p class="text-[10px] text-emerald-300/80 mt-0.5">
                  {{ totalDaysCount }} Hari Transaksi • {{ totalTrxCount }} Transaksi • {{ totalItemsPurchased }} Item
                </p>
              </div>
              <span class="text-2xl font-extrabold text-white tracking-tight">Rp {{ formatNumber(grandTotalBelanja) }}</span>
            </div>
          </div>
        </div>
      </section>

    </main>

    <!-- ========================================================================= -->
    <!-- MODAL & DRAWERS                                                           -->
    <!-- ========================================================================= -->

    <!-- 1. MODAL TOP UP SALDO -->
    <div 
      v-if="showTopUpModal" 
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center px-4"
    >
      <div class="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl relative space-y-4 animate-in">
        <div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center text-lg">
              <i class="bx bx-wallet"></i>
            </div>
            <h3 class="font-bold text-sm text-slate-900">Isi Saldo (Top Up) eMoney</h3>
          </div>
          <button 
            @click="showTopUpModal = false"
            class="w-7 h-7 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer"
          >
            <i class="bx bx-x text-lg"></i>
          </button>
        </div>

        <div class="space-y-3 text-xs text-slate-600">
          <p class="leading-relaxed">
            Pengisian saldo kartu santri dapat dilakukan melalui Virtual Account bank atau langsung di loket kasir sekolah.
          </p>

          <!-- Kotak Rekening VA -->
          <div class="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
            <div class="flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span>VIRTUAL ACCOUNT RESMI:</span>
              <span class="text-emerald-700">Bank BSI / Mandiri</span>
            </div>
            <div class="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200/80">
              <span class="font-mono text-sm font-bold text-slate-900">
                8820 00{{ selectedStudent?.nis || '260015' }}
              </span>
              <button 
                @click="salinVA"
                class="px-2.5 py-1 bg-emerald-800 text-white rounded-lg text-[10px] font-bold cursor-pointer active:scale-95 transition"
              >
                Salin
              </button>
            </div>
            <p class="text-[10px] text-slate-400">
              Atas nama: <strong>{{ selectedStudent?.nama || 'Siswa' }} (QS Yaumi)</strong>
            </p>
          </div>

          <div class="bg-amber-50 p-2.5 rounded-xl border border-amber-200/80 text-amber-800 text-[11px] flex gap-2">
            <i class="bx bx-info-circle text-base shrink-0 mt-0.5"></i>
            <span>Saldo akan otomatis masuk dan sinkron ke kartu smart NFC santri dalam waktu 1-3 menit.</span>
          </div>
        </div>

        <button 
          @click="showTopUpModal = false"
          class="w-full py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold transition hover:bg-black cursor-pointer"
        >
          Tutup
        </button>
      </div>
    </div>

    <!-- 2. MODAL ATUR LIMIT HARIAN -->
    <div 
      v-if="showLimitModal" 
      class="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center px-4"
    >
      <div class="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl relative space-y-4 animate-in">
        <div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center text-lg">
              <i class="bx bx-slider-alt"></i>
            </div>
            <h3 class="font-bold text-sm text-slate-900">Atur Batas Limit Jajan</h3>
          </div>
          <button 
            @click="showLimitModal = false"
            class="w-7 h-7 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer"
          >
            <i class="bx bx-x text-lg"></i>
          </button>
        </div>

        <div class="space-y-3 text-xs text-slate-600">
          <p class="leading-relaxed">
            Tentukan batas maksimal uang yang dapat dibelanjakan ananda per hari di kantin & koperasi sekolah.
          </p>

          <!-- Preset Chips -->
          <div class="grid grid-cols-3 gap-1.5 pt-1">
            <button 
              v-for="preset in [0, 10000, 15000, 20000, 25000, 50000]"
              :key="preset"
              type="button"
              @click="dailyLimit = preset"
              class="py-2 px-1 rounded-xl text-xs font-bold border transition active:scale-95 cursor-pointer text-center"
              :class="dailyLimit === preset ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'"
            >
              {{ preset === 0 ? 'Tanpa Limit' : 'Rp ' + formatNumber(preset) }}
            </button>
          </div>

          <div class="space-y-1 pt-1">
            <div class="flex items-center justify-between">
              <label class="text-[10px] font-bold text-slate-500 uppercase">Atau Ketik Nominal Sendiri:</label>
              <span class="text-[10px] text-slate-400">0 = Tanpa Batas</span>
            </div>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">Rp</span>
              <input 
                type="number" 
                v-model.number="dailyLimit" 
                min="0"
                step="1000"
                class="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs font-bold text-slate-900 focus:outline-emerald-800"
              />
            </div>
            <p class="text-[10px] text-slate-400">Plafon maksimal pembelanjaan harian yang tercatat di sistem kasir kantin.</p>
          </div>
        </div>

        <button 
          @click="simpanLimitHarian"
          class="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
        >
          Simpan Limit Harian
        </button>
      </div>
    </div>

    <!-- 3. CHILD SELECTOR DRAWER -->
    <StudentSelector
      :show="showChildModal"
      :students="student"
      :selected="selectedStudent"
      @close="showChildModal = false"
      @select="handleSelectStudent"
    />

    <!-- 4. PANGGILAN MODAL (PEMANGGILAN / PENGUMUMAN PERSIS SEPERTI DI /home) -->
    <PanggilanModal 
      :show="showPanggilanModal" 
      @close="showPanggilanModal = false" 
    />

    <!-- 5. DETAIL JAJANE MODAL -->
    <Jajane 
      :show="showJajaneModal"
      :transaksi="selectedTransaksi"
      :studentKode="selectedStudent?.kode"
      @close="showJajaneModal = false" 
    />

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api/axios'
import { useAuthStore } from '../stores/auth'
import Swal from 'sweetalert2'
import StudentSelector from '../components/StudentSelector.vue'
import PanggilanModal from '../components/PanggilanModal.vue'
import Jajane from '../components/Jajane.vue'

const router = useRouter()
const auth = useAuthStore()

// State Tanggal (Default 7 hari terakhir)
const today = new Date().toISOString().split('T')[0]
const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

const startDate = ref(sevenDaysAgo)
const endDate = ref(today)

// State Navigasi Tab
const activeTab = ref('mutasi') // 'mutasi' | 'belanja'

// Loading & Data
const loading = ref(true)
const loadingEmoney = ref(false)
const student = ref([])
const selectedStudent = ref(null)

const emoney = ref({ balance: 0, list: [] })
const belanjaList = ref([])

// Settings & Modals
const dailyLimit = ref(25000)
const cardLocked = ref(false)
const showTopUpModal = ref(false)
const showLimitModal = ref(false)
const showChildModal = ref(false)
const showPanggilanModal = ref(false)
const showJajaneModal = ref(false)
const selectedTransaksi = ref(null)

if (!auth.token) {
  router.push('/login')
}

// Helpers
const getInitials = (nama) => {
  if (!nama) return 'ST'
  const parts = nama.trim().split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return nama.substring(0, 2).toUpperCase()
}

const formatNumber = (value) => {
  return new Intl.NumberFormat('id-ID').format(Number(value) || 0)
}

const formatTime = (dateStr) => {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'
  } catch (e) {
    return dateStr
  }
}

// Grouping Transaksi Belanja Kantin & Toko Berdasarkan Hari
const groupedBelanja = computed(() => {
  const groups = {}

  if (belanjaList.value && belanjaList.value.length > 0) {
    belanjaList.value.forEach(item => {
      const d = item.created ? new Date(item.created) : new Date()
      const dateKey = d.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' })
      const shortDate = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })

      if (!groups[dateKey]) {
        groups[dateKey] = {
          dateKey,
          shortDate,
          rawDate: d,
          transaksi: [],
          total: 0
        }
      }
      groups[dateKey].transaksi.push(item)
      groups[dateKey].total += Number(item.total) || 0
    })
  } else {
    // Fallback sintetis dari emoney.list jika transaksi belanja belum di-eager load terpisah
    const kreditItems = (emoney.value.list || []).filter(item => Number(item.kredit) > 0)
    kreditItems.forEach(item => {
      let d = new Date()
      if (item.calender) {
        d = new Date(item.calender)
      } else if (item.tanggal) {
        const parts = item.tanggal.split('-')
        if (parts.length === 3) d = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`)
      }

      const dateKey = d.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' })
      const shortDate = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })

      if (!groups[dateKey]) {
        groups[dateKey] = {
          dateKey,
          shortDate,
          rawDate: d,
          transaksi: [],
          total: 0
        }
      }

      groups[dateKey].transaksi.push({
        id: item.id || item.kode,
        kode: item.kode || item.id,
        nama_toko: item.keterangan || 'Kantin / Maqsaf Sekolah',
        total: Number(item.kredit) || 0,
        created: item.calender || item.tanggal,
        sellings: []
      })
      groups[dateKey].total += Number(item.kredit) || 0
    })
  }

  return Object.values(groups).sort((a, b) => b.rawDate - a.rawDate)
})

// Metrics
const grandTotalBelanja = computed(() => {
  return groupedBelanja.value.reduce((acc, g) => acc + g.total, 0)
})

const totalDaysCount = computed(() => {
  return groupedBelanja.value.length
})

const totalTrxCount = computed(() => {
  return groupedBelanja.value.reduce((acc, g) => acc + g.transaksi.length, 0)
})

const totalItemsPurchased = computed(() => {
  let count = 0
  groupedBelanja.value.forEach(g => {
    g.transaksi.forEach(t => {
      if (t.sellings && t.sellings.length > 0) {
        t.sellings.forEach(s => count += Number(s.item) || 1)
      } else {
        count += 1
      }
    })
  })
  return count
})

const totalDebit = computed(() => {
  return (emoney.value.list || []).reduce((acc, item) => acc + (Number(item.debit) || 0), 0)
})

const totalKredit = computed(() => {
  return (emoney.value.list || []).reduce((acc, item) => acc + (Number(item.kredit) || 0), 0)
})

// Methods
const applyStudentSettings = (st) => {
  if (!st) return
  dailyLimit.value = (st.limite !== undefined && st.limite !== null) ? Number(st.limite) : 0
  cardLocked.value = (st.kartu === 'disabled')
}

const fetchStudent = async () => {
  loading.value = true
  try {
    // Ambil data fresh dari server (force=true) agar limit & status kartu selalu akurat dari DB
    student.value = await auth.getStudents(true)

    if (student.value.length > 0) {
      selectedStudent.value = student.value.find(s => s.kode === auth.student) || student.value[0]
      const remember = !!localStorage.getItem('token')
      auth.setStudent(selectedStudent.value.kode, remember)
      applyStudentSettings(selectedStudent.value)
      await getTransaksi()
    }
  } catch (err) {
    console.error('Failed to fetch students:', err)
  } finally {
    loading.value = false
  }
}

const getTransaksi = async () => {
  if (!selectedStudent.value) return
  loadingEmoney.value = true
  emoney.value = { balance: 0, list: [] }
  belanjaList.value = []

  try {
    const form = new FormData()
    form.append("student", selectedStudent.value.kode)
    form.append("mulai", startDate.value)
    form.append("selesai", endDate.value)

    const [emoneyRes, transaksiRes] = await Promise.allSettled([
      api.post('eMaqsaf/emoney', form, { headers: { Authorization: auth.token } }),
      api.post('eMaqsaf/transaksi', form, { headers: { Authorization: auth.token } })
    ])

    if (emoneyRes.status === 'fulfilled' && emoneyRes.value.data) {
      emoney.value = emoneyRes.value.data
    }

    if (transaksiRes.status === 'fulfilled' && Array.isArray(transaksiRes.value.data)) {
      belanjaList.value = transaksiRes.value.data
    }
  } catch (err) {
    console.error("Gagal mengambil data emoney/transaksi:", err)
  } finally {
    loadingEmoney.value = false
  }
}

const handleSelectStudent = async (item) => {
  selectedStudent.value = item
  showChildModal.value = false
  const remember = !!localStorage.getItem('token')
  auth.setStudent(item.kode, remember)
  applyStudentSettings(item)
  await getTransaksi()
}

const handleFilter = async () => {
  await getTransaksi()
}

const setQuickPreset = () => {
  Swal.fire({
    title: 'Pilih Rentang Waktu',
    showCancelButton: true,
    confirmButtonText: 'Bulan Ini',
    cancelButtonText: '7 Hari Terakhir',
    showDenyButton: true,
    denyButtonText: 'Hari Ini',
    confirmButtonColor: '#0d5c4d',
    denyButtonColor: '#1e293b',
  }).then((result) => {
    const now = new Date()
    if (result.isConfirmed) {
      // Bulan ini
      const firstDay = new Date(now.getFullYear(), now.month || now.getMonth(), 1).toISOString().split('T')[0]
      startDate.value = firstDay
      endDate.value = today
    } else if (result.isDenied) {
      // Hari ini
      startDate.value = today
      endDate.value = today
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      // 7 Hari terakhir
      startDate.value = sevenDaysAgo
      endDate.value = today
    }
    getTransaksi()
  })
}

const salinVA = () => {
  const va = `882000${selectedStudent.value?.nis || '260015'}`
  navigator.clipboard?.writeText(va)
  Swal.fire({
    icon: 'success',
    title: 'Berhasil Disalin!',
    text: `Nomor Virtual Account ${va} telah disalin ke clipboard.`,
    timer: 1800,
    showConfirmButton: false,
  })
}

const simpanLimitHarian = async () => {
  if (!selectedStudent.value) return
  const targetLimit = Number(dailyLimit.value) || 0

  try {
    Swal.fire({
      title: 'Menyimpan Limit...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    })

    const payload = {
      student: selectedStudent.value.kode,
      limite: targetLimit
    }
    if (selectedStudent.value.unit) {
      payload.unit = selectedStudent.value.unit
    }

    await api.post('/profile/limit', payload, {
      headers: { Authorization: auth.token }
    })

    // Update state reaktif
    selectedStudent.value.limite = targetLimit
    const found = (student.value || []).find(s => s.kode === selectedStudent.value.kode)
    if (found) found.limite = targetLimit
    // Update auth store & local storage cache agar tidak rollback saat direfresh
    auth.updateStudentData(selectedStudent.value.kode, { limite: targetLimit })

    showLimitModal.value = false

    Swal.fire({
      icon: 'success',
      title: 'Limit Berhasil Disimpan',
      text: targetLimit > 0
        ? `Batas belanja harian santri diatur sebesar Rp ${formatNumber(targetLimit)}/hari.`
        : 'Batas belanja harian dinonaktifkan (santri dapat berbelanja tanpa batasan plafon harian).',
      confirmButtonColor: '#0d5c4d',
    })
  } catch (err) {
    console.error('Gagal menyimpan limit:', err)
    Swal.fire({
      icon: 'error',
      title: 'Gagal Menyimpan Limit',
      text: err?.response?.data?.message || 'Terjadi kesalahan sistem saat menyimpan limit jajan.',
      confirmButtonColor: '#0d5c4d'
    })
  }
}

const toggleLockCard = async () => {
  if (!selectedStudent.value) return
  const targetStatus = cardLocked.value ? 'active' : 'disabled'
  const isLocking = targetStatus === 'disabled'

  const result = await Swal.fire({
    title: isLocking ? 'Kunci Kartu NFC?' : 'Buka Kunci Kartu NFC?',
    text: isLocking 
      ? 'Kartu santri akan dinonaktifkan sementara di kasir. Santri tidak akan bisa melakukan transaksi jajan di kantin & koperasi.'
      : 'Kartu santri akan diaktifkan kembali dan dapat langsung digunakan untuk berbelanja.',
    icon: isLocking ? 'warning' : 'question',
    showCancelButton: true,
    confirmButtonText: isLocking ? 'Ya, Kunci Kartu' : 'Ya, Aktifkan Kembali',
    cancelButtonText: 'Batal',
    confirmButtonColor: isLocking ? '#e11d48' : '#0d5c4d',
    cancelButtonColor: '#64748b',
  })

  if (!result.isConfirmed) return

  try {
    Swal.fire({
      title: isLocking ? 'Mengunci Kartu...' : 'Mengaktifkan Kartu...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    })

    const payload = {
      student: selectedStudent.value.kode,
      kartu: targetStatus
    }
    if (selectedStudent.value.unit) {
      payload.unit = selectedStudent.value.unit
    }

    await api.post('/profile/kartu', payload, {
      headers: { Authorization: auth.token }
    })

    // Update state reaktif
    selectedStudent.value.kartu = targetStatus
    cardLocked.value = isLocking
    const found = (student.value || []).find(s => s.kode === selectedStudent.value.kode)
    if (found) found.kartu = targetStatus
    // Update auth store & local storage cache agar tidak rollback saat direfresh
    auth.updateStudentData(selectedStudent.value.kode, { kartu: targetStatus })

    Swal.fire({
      icon: isLocking ? 'warning' : 'success',
      title: isLocking ? 'Kartu NFC Dinonaktifkan' : 'Kartu NFC Aktif Kembali',
      text: isLocking 
        ? 'Kartu eMoney santri berhasil dikunci demi keamanan.' 
        : 'Kartu eMoney santri siap digunakan kembali untuk berbelanja.',
      confirmButtonColor: '#0d5c4d',
    })
  } catch (err) {
    console.error('Gagal memperbarui status kartu:', err)
    Swal.fire({
      icon: 'error',
      title: 'Gagal Memproses Kartu',
      text: err?.response?.data?.message || 'Terjadi kesalahan sistem saat mengubah status kartu.',
      confirmButtonColor: '#0d5c4d'
    })
  }
}

const openReceiptFromMutasi = (item) => {
  selectedTransaksi.value = item
  showJajaneModal.value = true
}

const openReceiptFromBelanja = (trx) => {
  selectedTransaksi.value = trx
  showJajaneModal.value = true
}



const goHome = () => {
  router.push('/home')
}

onMounted(() => {
  fetchStudent()
})
</script>
