# AGENT.md — Panduan Induk Pembangunan & Peraturan Ejen AI (Permainan BICARA)

Fail ini ialah sumber kebenaran tunggal (*Single Source of Truth*) untuk mana-mana ejen pengekodan AI atau pembangun yang membina dan menyelenggara **Permainan Interaktif BICARA** di ruang kerja `c:\reactproject\Bicara`. Baca dan patuhi semua peraturan di bawah sebelum menulis atau mengubah kod.

---

## 1. Konteks Produk & Matlamat Teras

- **Nama Projek**: **Permainan Interaktif BICARA** (*"Dari Idea, Lahir Bicara"*)
- **Sasaran**: Pelajar Tingkatan 4 & Tingkatan 5 (Kemahiran Bertutur Bahasa Melayu KSSM / SPM — Individu & Berkumpulan).
- **Tindanan Wajib**:
  1. **React 19 + TypeScript + Vite + Tailwind CSS + Zustand**
  2. **Three.js (`three`, `@react-three/fiber`, `@react-three/drei`)** untuk pentas 2.5D/3D Peta Pulau BICARA dan visualisasi penyama (*equalizer*) 3D serta aura mikrofon yang bertindak balas terhadap suara.
  3. **Animasi 2D Gaya Poster (`framer-motion`)** untuk 6 watak maskot lutsinar **B-I-C-A-R-A** yang terapung di atas reben berkilat dan bergerak secara langsung apabila suara pelajar dikesan.
  4. **Enjin Pengesanan Suara Bahasa Melayu (`Web Audio API` + `SpeechRecognition ms-MY` + `MediaRecorder`)** yang disambungkan terus kepada **Nota Bertema**, **Kuiz Interaktif**, dan **Latihan Bertutur** mengikut bank soalan rasmi permainan.

Rujuk dokumen berkaitan sebelum membina sebarang modul:
- Spesifikasi Produk: `PRD.md`
- Seni Bina Teknikal: `DEVELOPMENT.md`
- Bank Soalan & Skrip Rasmi: `docs/CURRICULUM_SOALAN_BICARA.md` & `data/soalan_bicara.json`

---

## 2. Peraturan Reka Bentuk Visual & Pengasingan Skrin (Selaras FigCraft)

JANGAN campurkan gaya halaman awam dengan papan pemuka permainan:

1. **Halaman Awam & Autentikasi (`/` Laman Utama, `/login`, `/daftar`) — WAJIB BERASINGAN DARIPADA DASHBOARD**:
   - Latar perkamen hangat (`#FBF6EA`, kad `#FFFDF7`, sempadan `#E2D4B7`, teks utama `#3A2412`, teks kedua `#6B4E35`).
   - Butang CTA utama hijau pengembaraan (`#2E8B3C`) dengan garisan emas (`#F5B727`).
   - Laman Utama menggunakan sepanduk rasmi 6 wira sekolah `assets/bicara_homepage_banner.jpg` (nisbah lebar penuh `~2.59:1` supaya kesemua 6 watak `B, I, C, R, A, A` tidak terpotong).
   - Halaman Log Masuk & Daftar Akaun menggunakan reka letak *split-screen* (panel jenama kiri `#0E4B6E → #164234`, kad borang kanan dengan tab penukar `Log Masuk | Daftar Akaun`).

2. **Dashboard Pulau (`/peta` — Peta BICARA & Popup Tema)**:
   - Menggunakan latar peta pulau `assets/peta-pulau.jpg` di dalam kanvas Three.js 2.5D.
   - Pin lokasi di **Town** wajib dinamakan **`▶ Permainan — Mula Cabaran BICARA`**.
   - Pin tema pulau menggunakan nama rasmi kurikulum:
     - `T1`: **Kesihatan & Kebersihan**
     - `T2`: **Jati Diri, Perpaduan & Kewarganegaraan**
     - `T3`: **Budaya, Warisan & Pelancongan**
     - `T4`: **Alam Sekitar & Kelestarian**
     - `T5`: **Ekonomi, Keusahawanan & Pengurusan Kewangan**
     - `T6`: **Pendidikan & Kerjaya**
     - Castle: **Istana Juara**

3. **Studio Permainan Bertutur (`/permainan` — Gaya Poster Rasmi BICARA)**:
   - Latar gradien biru diraja (`#073B8C → #0D47A1 → #073A8B`) dengan aura cahaya emas radial (`#FFD84D`) di tengah.
   - **Tengah**: Mikrofon 3D `assets/bicara_microphone.png` diapit gelombang spektrum emas Three.js dan bar kawalan (`↺ Ulang`, `■ Henti & Semak`, `▶ Dengar`, `Langkah Seterusnya →`).
   - **Kiri & Kanan (6 Unit Avatar Gaya Poster — TANPA Kotak Putih di Sekeliling Watak)**:
     - Kiri: **`B` Beri Pendapat** (`#E63946`), **`I` Idea Utama** (`#F6B91A`), **`C` Contoh** (`#1D84E5`).
     - Kanan: **`A` Alasan** (`#8B3DFF`), **`R` Rumusan** (`#F5931E`), **`A` Ayat Penghubung** (`#23B26D`).
     - Setiap watak menggunakan imej potongan lutsinar (`assets/avatars/cutout_*.png`) yang timbul di atas reben gradien berkilat dan lencana huruf bulat 3D (`54×54px`).
   - **Bawah**: Panel **Skrip Pertuturan** biru tua (`#092154 → #0E347A`) berbingkai emas (`#F7C636`) dengan kotak skrip putih berfokus tinggi dan cip **Frasa Bantu**.

---

## 3. Inventori Aset Rasmi (`assets/`)

Sentiasa gunakan aset sedia ada ini (salin atau pautkan ke `public/assets/` semasa membina aplikasi Vite):

| Laluan Aset | Kegunaan |
| :--- | :--- |
| `assets/bicara_homepage_banner.jpg` | Sepanduk hero Laman Utama (6 watak BICARA di hadapan pagar sekolah). |
| `assets/peta-pulau.jpg` | Tekstur asas Peta Pulau BICARA untuk Dashboard Three.js & pratonton Auth. |
| `assets/bicara_microphone.png` | Aset mikrofon 3D BICARA bertepi lutsinar lembut (*feathered alpha PNG*) untuk Studio Permainan. |
| `assets/bicara_poster_hero.jpg` | Gambar poster penuh untuk rujukan visual / modal maklumat inovasi. |
| `assets/avatars/cutout_B.png` | Watak lutsinar *bust-up* **B — Beri Pendapat** (pembesar suara, mantel merah). |
| `assets/avatars/cutout_I.png` | Watak lutsinar *bust-up* **I — Idea Utama** (bertudung putih, memegang tablet). |
| `assets/avatars/cutout_C.png` | Watak lutsinar *bust-up* **C — Contoh** (bercermin mata, memegang kanta pembesar). |
| `assets/avatars/cutout_A.png` | Watak lutsinar *bust-up* **A — Alasan** & **A — Ayat Penghubung** (berikat rambut, buku nota). |
| `assets/avatars/cutout_R.png` | Watak lutsinar *bust-up* **R — Rumusan** (vest biru, lencana R emas, buku nota). |

---

## 4. Peraturan Kejuruteraan: Three.js + Animasi 2D

1. **Jangan Mutasi State React pada `60fps` di dalam `useFrame`!**
   - Baca nilai `voiceRms` dan `fftBins` terus daripada `MutableRefObject` (`audioDataRef.current`) di dalam gelung `useFrame` Three.js untuk mengemas kini `mesh.scale.y` dan keamatan cahaya mikrofon tanpa mencetuskan *re-render* komponen React.
2. **Prestasi Kanvas Three.js**:
   - Sentiasa tetapkan `dpr={[1, 2]}` dan `gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}`.
   - Bersihkan (`dispose`) geometri/tekstur tersuai apabila komponen dinyahpasang (*unmount*).
3. **Animasi 2D Watak Maskot (`Framer Motion`)**:
   - Setiap watak mesti mempunyai alunan melahu lembut (`y: [0, -5, 0]`, `transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}`).
   - Apabila langkah huruf tersebut aktif **DAN** `isSpeaking === true`, tambahkan tindak balas animasi bercakap (alunan skala menegak lembut `1.0 → 1.05`, denyutan cincin cahaya emas `#FFD426`, dan lencana `● SEDANG BERTUTUR`).
   - Hormati tetapan `prefers-reduced-motion` pengguna untuk kebolehcapaian.

---

## 5. Peraturan Kejuruteraan: Pengesanan Suara (`ms-MY`) & Modul Pembelajaran

1. **Pengendalian Kebenaran & Fallback Mikrofon Wajib**:
   - Tangani keadaan `NotAllowedError` / `NotFoundError` dengan paparan mesej Bahasa Melayu yang mesra pengguna serta butang **"Cuba Semula Kebenaran Mikrofon"** atau **"Teruskan dalam Mod Latihan Teks/Kendiri"**.
   - Gunakan `SpeechRecognition` / `webkitSpeechRecognition` dengan `lang = 'ms-MY'`. Sekiranya pelayar (seperti Firefox/Safari tertentu) tidak menyokong `SpeechRecognition`, **JANGAN biarkan aplikasi gagal** — kekalkan pengesanan aktiviti suara `Web Audio API` (`AnalyserNode` VAD) + rakaman audio `MediaRecorder` + senarai semak kendiri B-I-C-A-R-A.
2. **Kesinambungan Kandungan Antara 3 Modul**:
   - **Nota Bertema**, **Kuiz Interaktif**, dan **Latihan Bertutur** MESTI membaca daripada sumber data yang sama (`data/soalan_bicara.json`) supaya soalan, *Kehendak Soalan*, *5 Isi Calon A–D/E*, dan skrip `B-I-C-A-R-A` sentiasa selaras 100% mengikut bahan kurikulum rasmi permainan.
   - Jangan mereka-reka topik luar kurikulum apabila memaparkan 6 Tema utama; gunakan teks skrip dan soalan sebenar yang telah didokumenkan.

---

## 6. Senarai Semak Kualiti Sebelum Selesai Tugasan (*Definition of Done*)

- [ ] `tsc --noEmit` lulus tanpa sebarang ralat jenis (*zero TypeScript errors*).
- [ ] `npm run build` berjaya membina bundel produksi tanpa ralat.
- [ ] Aliran navigasi lengkap berfungsi: `Homepage` → `Log Masuk / Daftar` → `Peta BICARA` → `Nota Bertema / Kuiz Interaktif / Studio Permainan BICARA` → `Maklum Balas Bintang`.
- [ ] Apabila mikrofon diaktifkan dan pengguna bercakap dalam Bahasa Melayu:
  - Gelombang 3D emas mikrofon bergerak secara langsung.
  - Avatar 2D langkah aktif beranimasi balas terhadap suara.
  - Teks skrip di bahagian bawah menjejak sebutan dan mengira skor rubrik `B-I-C-A-R-A`.
