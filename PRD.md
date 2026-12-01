# Product Requirements Document (PRD) — Permainan Interaktif BICARA

> **Slogan Rasmi:** *"Dari Idea, Lahir Bicara"*  
> **Sasaran Pengguna:** Pelajar Sekolah Menengah (Tingkatan 4 & Tingkatan 5 — Persediaan Ujian Bertutur Bahasa Melayu KSSM / SPM)  
> **Platform:** Aplikasi Web Interaktif (Desktop-First `1440×900` & Tablet Responsif)  
> **Teknologi Teras:** React + TypeScript + Three.js (`@react-three/fiber`) + Animasi 2D (`Framer Motion`) + Web Speech & Web Audio Voice Detection (`ms-MY`)

---

## 1. Ringkasan Eksekutif & Latar Belakang Inovasi

**BICARA** ialah platform pembelajaran digital berteraskan gamifikasi pengembaraan pulau (*Pulau BICARA*) yang dibangunkan khusus untuk memperkukuh **kemahiran bertutur Bahasa Melayu** dalam kalangan pelajar **Tingkatan 4 dan Tingkatan 5**.

Berdasarkan dapatan inovasi pendidikan pada poster rasmi **BICARA**:

| Dimensi Inovasi | Huraian Teras |
| :--- | :--- |
| **Produk Inovasi** | Inovasi pembelajaran digital interaktif untuk kemahiran bertutur Bahasa Melayu berpandukan **Formula Akronim B-I-C-A-R-A**. |
| **Sasaran Utama** | Pelajar Tingkatan 4 dan Tingkatan 5 (format Ujian Bertutur Individu & Berkumpulan SPM). |
| **Pernyataan Masalah** | 1. Pelajar lemah mengembangkan idea secara tersusun dan sukar bertutur dengan lancar.<br>2. Pelajar gugup dan sukar bertutur secara spontan apabila diberikan topik/rangsangan. |
| **Idea Penyelesaian** | Pembelajaran berperingkat berasaskan akronim **B-I-C-A-R-A** yang menggabungkan **Nota Bertema**, **Video Simulasi**, **Kuiz Interaktif**, dan **Latihan Bertutur Berasaskan Pengesanan Suara (*Voice Detection*)** serta **Maklum Balas Segera**. |
| **Keunikan Produk** | • Mudah diingat (Akronim **BICARA**)<br>• Interaktif, visual gaya anime-edutainment & fleksibel<br>• Selaras sepenuhnya dengan kurikulum DSKP / format SPM terkini<br>• Latihan merentasi pelbagai tema & tiga aras kesukaran<br>• Akses kendiri tanpa had |

---

## 2. Kerangka Pedagogi: Formula Akronim B-I-C-A-R-A

Setiap jawapan lisan dan giliran perbincangan berkumpulan (*Calon A, Calon B, Calon C, Calon D*) distrukturkan mengikut **6 langkah Formula BICARA** dengan identiti warna dan watak maskot tersendiri:

| Kod | Komponen Formula | Warna Identiti | Fungsi Pertuturan | Contoh Penanda Wacana (*Frasa Bantu*) | Watak Maskot |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **B** | **Beri Pendapat** | Merah (`#E63946`) | Menyuarakan pendirian atau respons awal dengan yakin. | *"Pada pendapat saya..."*, *"Terima kasih, calon A. Pada pandangan saya..."*, *"Saya bersetuju..."* | Wira Pembesar Suara (`cutout_B.png`) |
| **I** | **Idea Utama** | Kuning Emas (`#F6B91A`) | Mencetus dan menyatakan isi utama yang menjawab kehendak soalan. | *"Setiap individu perlulah..."*, *"Pihak sekolah hendaklah..."* | Wira Tablet (`cutout_I.png`) |
| **C** | **Contoh** | Biru Cerah (`#1D84E5`) | Memberikan contoh konkrit, situasi sebenar atau bukti relevan. | *"Sebagai contoh..."*, *"Misalnya..."*, *"Contohnya..."* | Wira Kanta Pembesar (`cutout_C.png`) |
| **A** | **Alasan** | Ungu (`#8B3DFF`) | Menghuraikan sebab/kesan yang logik dan meyakinkan (*Mengapa?*). | *"Hal ini demikian kerana..."*, *"Hal ini penting kerana..."*, *"Keadaan ini berlaku kerana..."* | Wira Buku Nota Ungu (`cutout_A.png`) |
| **R** | **Rumusan** | Jingga (`#F5931E`) | Merumuskan isi secara padat dan teratur bagi menutup hujah. | *"Jelaslah bahawa..."*, *"Tegasnya..."*, *"Tuntasnya..."*, *"Kesimpulannya..."* | Wira Buku Nota Jingga (`cutout_R.png`) |
| **A** | **Ayat Penghubung** | Hijau Zamrud (`#23B26D`) | Menghubungkan idea kepada rakan seterusnya dalam perbincangan berkumpulan atau menutup diskusi. | *"Calon B, selain..., apakah...?"*, *"Sebagai penutup perbincangan..."* | Wira Penghubung Hijau (`cutout_A.png` varian hijau) |

---

## 3. Senibina Aliran Pengguna & Reka Bentuk Skrin (Selaras FigCraft)

Reka bentuk UI dibahagikan secara jelas antara **Halaman Awam/Autentikasi** (gaya editorial perkamen hangat yang bersih) dan **Dunia Permainan** (Peta Pulau 3D/2.5D & Studio Poster Biru Diraja-Emas):

```mermaid
flowchart LR
    HP["01 - Laman Utama<br>(Homepage Berasingan)"] --> LOGIN["02A - Log Masuk"]
    HP --> SIGNUP["02B - Daftar Akaun"]
    LOGIN --> MAP["03 - Peta BICARA<br>(Dashboard Pulau 3D/2.5D)"]
    SIGNUP --> MAP
    MAP -->|Klik Pin Tema T1-T6| MODAL["04 - Popup Tema &<br>Pilih Aras + Modul"]
    MAP -->|Klik Bandar Permainan| STUDIO["05 - Studio Permainan BICARA<br>(Voice, 3D Mic, 2D Avatar & Skrip)"]
    MODAL --> NOTA["Modul A: Nota Bertema<br>& Video Simulasi"]
    MODAL --> KUIZ["Modul B: Kuiz Interaktif<br>Formula BICARA"]
    MODAL --> STUDIO
    NOTA --> KUIZ --> STUDIO --> FEEDBACK["Modul D: Maklum Balas,<br>Skor Bintang & Istana Juara"]
    FEEDBACK --> MAP
```

### 3.1 Skrin `01 - Laman Utama (Homepage)` (Berasingan daripada Dashboard)
- **Navigasi Atas**: Logo **BICARA**, pautan pantas (`Laman Utama`, `Tema Pulau`, `Cara Bermain`, `Pencapaian`), butang **Log Masuk** & **Daftar Akaun**.
- **Seksyen Hero 2-Lajur**:
  - Kiri: Lencana merah *"PERMAINAN INTERAKTIF BAHASA MELAYU"*, tajuk utama *"Asah Kemahiran Bertutur di Pulau BICARA"*, CTA utama **Mula Pengembaraan**, dan statistik ringkas.
  - Kanan: Kad pameran sepanduk 6 watak rasmi sekolah (`bicara_homepage_banner.jpg`) dengan animasi terapung lembut 2D.
- **3 Kad Ciri Utama**: Tema Bahasa Melayu KSSM, 3 Tahap Penguasaan (*Aras Rendah, Sederhana, Tinggi*), serta Rekod Suara & Bintang.

### 3.2 Skrin `02A - Log Masuk` & `02B - Daftar Akaun` (Split-Screen Berasingan)
- Panel kiri bergradien biru lautan ke hijau rimba (`#0E4B6E → #164234`) dengan pautan kembali ke Laman Utama dan pratonton Peta BICARA.
- Panel kanan dengan penukar tab **Log Masuk / Daftar Akaun** dan medan pelajar (`Nama Penuh`, `Kelas` cth: *4 Bestari / 5 Bestari*, `Emel Pelajar`, `Kata Laluan`).

### 3.3 Skrin `03 - Peta BICARA (Dashboard Pulau Interaktif Three.js + 2D)`
- Memaparkan Pulau Pengembaraan BICARA dengan kesan lautan hidup Three.js, pencahayaan hangat, awan bergerak, dan pin lokasi interaktif:
  - **Bandar Permainan (*Town*)**: **`▶ Permainan — Mula Cabaran BICARA`** (akses pantas terus ke Studio Latihan Bertutur).
  - **Stesen Tema Pulau**:
    - `T1`: **Kesihatan & Kebersihan**
    - `T2`: **Jati Diri, Perpaduan & Kewarganegaraan**
    - `T3`: **Budaya, Warisan & Pelancongan**
    - `T4`: **Alam Sekitar & Kelestarian**
    - `T5`: **Ekonomi, Keusahawanan & Pengurusan Kewangan** *(stesen pelabuhan/dagang)*
    - `T6`: **Pendidikan & Kerjaya**
  - **Istana Juara (*Castle*)**: Terbuka apabila pelajar mengumpul bintang merentasi kesemua tema untuk menjana **Sijil Penguasaan Bertutur BICARA**.
- **HUD Atas**: Kemajuan tema & jumlah bintang terkumpul serta profil pelajar aktif.

### 3.4 Skrin `04 - Popup Tema, Aras & Pemilihan Modul Pembelajaran`
Apabila pelajar memilih mana-mana tema pada peta, modal memaparkan **3 Tahap Cabaran** (*Aras Rendah / Soalan 1*, *Aras Sederhana / Soalan 2*, *Aras Tinggi / Soalan 3*) dan **4 Tab Aktiviti Teras** bagi setiap soalan:
1. **Nota Bertema** (Nota isi penting, kehendak soalan & kosa kata)
2. **Video / Audio Simulasi** (Simulasi perbincangan berkumpulan Calon A–D menggunakan suara sintesis/rakaman contoh + animasi avatar)
3. **Kuiz Interaktif** (Ujian kefahaman struktur B-I-C-A-R-A sebelum bertutur)
4. **Latihan Bertutur (Permainan Suara)** (Membuka Skrin `05` dengan soalan tersebut)

### 3.5 Skrin `05 - Studio Permainan BICARA (Gaya Poster Rasmi)`
Mengikut reka bentuk poster rasmi **BICARA** (`#073B8C` biru diraja + cahaya aura emas):
- **Tengah**: **Mikrofon 3D BICARA** dengan gelombang penyama (*equalizer*) emas Three.js yang bergerak mengikut kekuatan suara pelajar secara masa nyata, lengkap dengan **6 butang kapsul `B · I · C · A · R · A`** dan bar kawalan (`↺ Ulang`, `■ Henti & Semak`, `▶ Dengar`, `Langkah Seterusnya →`).
- **Kiri & Kanan (6 Kad Avatar Terapung Gaya Poster)**:
  - Kiri: **`B` Beri Pendapat**, **`I` Idea Utama**, **`C` Contoh**.
  - Kanan: **`A` Alasan**, **`R` Rumusan**, **`A` Ayat Penghubung**.
  - Setiap watak *bust-up cutout* PNG lutsinar timbul di atas reben gradien berkilat dan lencana bulat 3D, serta beranimasi 2D (*talking bounce, glowing halo, scale pulse*) apabila suara pelajar dikesan pada langkah tersebut.
- **Bawah**: **Panel Skrip Pertuturan & Teleprompter** berbingkai emas yang memaparkan soalan semasa, baris skrip aktif, pratonton langkah seterusnya, dan cip **Frasa Bantu** boleh klik.

---

## 4. Spesifikasi Fungsi Teras (*Core Features*)

### 4.1 Pengesanan Suara (*Voice Detection*) & Penilaian Kemahiran Bertutur BM
Ini ialah fungsi jantung utama permainan apabila pelajar bercakap ke dalam mikrofon:

1. **Pengesanan Aktiviti Suara Masa Nyata (*Real-Time Voice Activity Detection / VAD*)**:
   - Menggunakan `Web Audio API` (`AudioContext` + `AnalyserNode`) untuk mengira aras tenaga bunyi (RMS dB) dan frekuensi spektrum (64-bin FFT) pada kadar `60fps`.
   - **Tindak Balas Visual Serta-Merta**:
     - Apabila aras suara melebihi ambang aktif (`rms > threshold`), status bertukar kepada **`● SUARA DIKESAN · SEDANG MERAKAM`**.
     - Gelombang emas 3D di kiri/kanan mikrofon BICARA dan cincin cahaya mikrofon berdenyut mengikut kelantangan suara.
     - Avatar langkah semasa (contohnya Avatar `B`) melakukan animasi 2D bercakap (*subtle vertical bounce + glowing ring*).
   - **Pengesanan Henti Senyap (*Silence / Pause Detection*)**:
     - Jika pelajar terhenti lebih daripada `4 saat` semasa bertutur, sistem memaparkan petunjuk lembut (*nudge*) pada cip **Frasa Bantu** untuk membantu pelajar menyambung idea tanpa panik.

2. **Pengecaman Pertuturan Bahasa Melayu (`ms-MY` Speech-to-Text)**:
   - Menggunakan `SpeechRecognition` / `webkitSpeechRecognition` dengan konfigurasi `lang = 'ms-MY'`, `continuous = true`, `interimResults = true` (dengan sokongan mod luar talian / rakaman kendiri `MediaRecorder` jika pelayar tidak menyokong STT).
   - **Sorotan Skrip Pintar (*Live Teleprompter Tracking*)**:
     - Perkataan dalam kotak skrip diwarnakan secara progresif semasa pelajar menyebutnya.
     - Apabila pelajar berjaya menyebut kata kunci utama langkah semasa (contohnya selesai langkah `B`), sistem boleh menanda langkah `B` selesai (`✓`) dan beralih secara lancar ke langkah `I` (atau melalui klik manual `Langkah Seterusnya →`).

3. **Rubrik Pemarkahan Automatik B-I-C-A-R-A (100 Markah → 1 hingga 3 Bintang)**:
   - **Kelengkapan Struktur Formula BICARA (40%)**: Adakah keenam-enam elemen (`B, I, C, A, R, A`) disentuh?
   - **Penggunaan Penanda Wacana / Frasa Bantu (20%)**: Pengesanan frasa kunci BM seperti *"Pada pendapat saya"*, *"Sebagai contoh"*, *"Hal ini demikian kerana"*, *"Jelaslah bahawa"*.
   - **Ketepatan Isi & Kata Kunci Tema (25%)**: Padanan kata kunci isi berdasarkan skema soalan rasmi dalam permainan.
   - **Kelancaran & Tempo Pertuturan (15%)**: Nisbah masa bercakap berbanding jeda panjang serta kelajuan sebutan yang jelas (`90–140 patah perkataan seminit`).
   - **Ganjaran Bintang**:
     - `★★★` (80–100 markah): *Cemerlang — Petah & Tersusun!*
     - `★★☆` (55–79 markah): *Kepujian — Idea Baik, Tingkatkan Kelancaran!*
     - `★☆☆` (30–54 markah): *Memuaskan — Cuba Lengkapkan Semua Langkah BICARA!*

---

### 4.2 Modul Nota Bertema (*Thematic Notes*)
Setiap soalan dalam 6 Tema disertakan **Nota Bertema Interaktif** sebelum pelajar memulakan latihan:
- **Analisis Kehendak Soalan**: Pecahan kata tugas (*Nyatakan / Jelaskan / Bincangkan / Sejauh manakah*) dan fokus jawapan.
- **Peta Isi Penting (5 Isi Calon A–E)**: Kad interaktif boleh balik (*flip cards*) yang memaparkan ringkasan **Isi 1 hingga Isi 5** berserta pecahan penuh `B-I-C-A-R-A`.
- **Bank Kosa Kata & Ungkapan Menarik**: Senarai istilah khusus mengikut tema (contoh: *vektor pembawa penyakit, sistem imun, kebolehpasaran graduan, pelepasan karbon, kelestarian warisan*).
- **Audio Contoh / Simulasi Giliran**: Butang *"Dengar Contoh Sebutan"* menggunakan `speechSynthesis` (`ms-MY`) supaya pelajar dapat mendengar intonasi perbincangan berkumpulan antara Calon A, B, C, dan D.

---

### 4.3 Modul Kuiz Interaktif (*Interactive Quiz*)
Sebelum atau selepas membaca Nota Bertema, pelajar menguji kefahaman melalui **3 jenis kuiz interaktif** yang dijana terus daripada kandungan soalan permainan:
1. **Kenal Pasti Komponen BICARA (*Classify the Step*)**:
   - Pelajar diberikan satu ayat daripada skrip soalan (contoh: *"Misalnya, kita boleh mengambil sayur-sayuran, buah-buahan, ikan dan makanan yang kaya dengan vitamin."*) dan perlu memilih lencana yang betul (**`C — Contoh`**).
2. **Susun Semula Hujah BICARA (*Drag & Drop Sequence*)**:
   - 6 kad ayat (`B, I, C, A, R, A`) bagi sesuatu isi (contoh: *Isi 1: Menjaga kebersihan diri*) diacak; pelajar menyusun semula mengikut urutan logik Formula BICARA.
3. **Lengkapkan Penanda Wacana & Ayat Penghubung (*Fill in the Blank / MCQ*)**:
   - Memilih penanda wacana atau **Ayat Penghubung** yang paling tepat untuk menyerahkan giliran kepada calon seterusnya dalam diskusi berkumpulan.

---

### 4.4 Modul Latihan Bertutur Mengikut 3 Aras Soalan Permainan
Latihan bertutur mengikut struktur sebenar daripada dokumen kandungan rasmi permainan (**6 Tema × 3 Soalan = 18 Soalan Utama, 89 Set Isi Calon**):

| Aras Kesukaran | Mod Sokongan Skrip (*Scaffolding*) | Cara Permainan Berjalan |
| :--- | :--- | :--- |
| **Aras Rendah (Soalan 1)** | **Skrip Penuh Berpandu (*Full Teleprompter*)** | Skrip penuh `B-I-C-A-R-A` dipaparkan baris demi baris. Sesuai untuk membina keyakinan awal, sebutan jelas, dan membiasakan pelajar dengan struktur 6 langkah. |
| **Aras Sederhana (Soalan 2)** | **Rangka Isi & Frasa Bantu (*Guided Prompts*)** | Hanya **Tajuk Isi**, **Frasa Bantu permulaan**, dan **3–4 kata kunci utama** dipaparkan bagi setiap langkah `B-I-C-A-R-A` (butang *"Intai Skrip Penuh"* disediakan jika pelajar memerlukan bantuan). |
| **Aras Tinggi (Soalan 3)** | **Simulasi Diskusi Spontan SPM (*Group Turn-Taking*)** | Pelajar memilih watak (cth: *Calon A*). Selepas pelajar selesai menghuraikan isi dan menyebut **Ayat Penghubung** kepada *Calon B*, rakan simulasi (*Calon B*) membalas secara animasi & audio sebelum menyerahkan semula soalan lanjutan kepada pelajar! |

---

## 5. Kandungan Rasmi Kurikulum Permainan (6 Tema × 3 Aras)

Keseluruhan kandungan permainan berpandukan bank soalan rasmi berikut (rujuk `docs/CURRICULUM_SOALAN_BICARA.md` dan `data/soalan_bicara.json` untuk teks skrip penuh):

1. **TEMA 1: KESIHATAN DAN KEBERSIHAN**
   - *Soalan 1 (Aras Rendah)*: Langkah-langkah individu mengelakkan penyakit berjangkit *(5 Isi: Kebersihan diri, Pemakanan seimbang, Pelitup muka, Kebersihan persekitaran, Pemeriksaan kesihatan)*.
   - *Soalan 2 (Aras Sederhana)*: Langkah pihak sekolah memupuk gaya hidup sihat murid *(5 Isi: Kempen kesedaran, Sukan & rekreasi, Makanan berkhasiat di kantin, Kebersihan sekolah, Pendidikan kesihatan mental)*.
   - *Soalan 3 (Aras Tinggi)*: Faktor masyarakat masih mengabaikan amalan hidup sihat *(5 Isi: Kurang kesedaran, Kekangan masa bekerja, Pengaruh rakan sebaya, Maklumat tidak sahih, Kurang disiplin & motivasi)*.

2. **TEMA 2: JATI DIRI, PERPADUAN DAN KEWARGANEGARAAN**
   - *Soalan 1 (Aras Rendah)*: Faedah amalan rumah terbuka kepada masyarakat berbilang kaum *(5 Isi)*.
   - *Soalan 2 (Aras Sederhana)*: Peranan keluarga membentuk jati diri generasi muda sebagai rakyat Malaysia *(5 Isi)*.
   - *Soalan 3 (Aras Tinggi)*: Sejauh manakah penyertaan sambutan Bulan Kebangsaan mencerminkan semangat cinta akan negara *(5 Isi)*.

3. **TEMA 3: BUDAYA, WARISAN DAN PELANCONGAN**
   - *Soalan 1 (Aras Rendah)*: Keistimewaan budaya tempatan yang menarik kedatangan pelancong *(5 Isi)*.
   - *Soalan 2 (Aras Sederhana)*: Usaha pelbagai pihak menggalakkan remaja bermain permainan tradisional *(5 Isi)*.
   - *Soalan 3 (Aras Tinggi)*: Sejauh manakah pelancongan menjamin kelestarian warisan budaya tempatan *(5 Isi)*.

4. **TEMA 4: ALAM SEKITAR DAN KELESTARIAN**
   - *Soalan 1 (Tahap Rendah)*: Kepentingan amalan kitar semula dalam mewujudkan persekitaran lestari *(5 Isi)*.
   - *Soalan 2 (Tahap Sederhana)*: Langkah mengurangkan penggunaan sumber tenaga tidak boleh diperbaharui *(5 Isi)*.
   - *Soalan 3 (Tahap Tinggi)*: Peranan kerajaan, sektor swasta dan masyarakat menangani perubahan iklim *(5 Isi)*.

5. **TEMA 5: EKONOMI, KEUSAHAWANAN DAN PENGURUSAN KEWANGAN**
   - *Soalan 1 (Aras Rendah)*: Faedah pembelian barangan keluaran tempatan kepada masyarakat *(5 Isi)*.
   - *Soalan 2 (Aras Sederhana)*: Persediaan murid sebelum memulakan jualan Hari Keusahawanan *(5 Isi)*.
   - *Soalan 3 (Aras Tinggi)*: Sejauh manakah dompet elektronik membantu remaja mengurus wang saku secara berhemah *(4–5 Isi)*.

6. **TEMA 6: PENDIDIKAN DAN KERJAYA**
   - *Soalan 1 (Tahap Rendah)*: Ciri-ciri murid untuk menjadi pelajar cemerlang *(5 Isi)*.
   - *Soalan 2 (Tahap Sederhana)*: Kepentingan penguasaan kemahiran digital dalam dunia pekerjaan masa kini *(5 Isi)*.
   - *Soalan 3 (Tahap Tinggi)*: Faktor-faktor pengangguran dalam kalangan graduan *(5 Isi)*.

---

## 6. Keperluan Bukan Fungsian (*Non-Functional Requirements*)

- **Prestasi Animasi Three.js & 2D**: Mengekalkan sasaran `60 FPS` pada komputer riba sekolah / Chromebook dengan mengehadkan `dpr={[1, 2]}` pada kanvas Three.js dan memuatkan tekstur secara malas (*lazy-loading*).
- **Privasi Rakaman Suara**: Pemprosesan audio dan rakaman suara pelajar disimpan dalam memori sesi tempatan pelayar (`Blob URL` / `IndexedDB` pilihan) tanpa memuat naik suara pelajar ke pelayan pihak ketiga tanpa kebenaran.
- **Sokongan Pelayar & Fallback Mikrofon**:
  - Utama: Google Chrome / Microsoft Edge Desktop & Android (sokongan penuh `webkitSpeechRecognition` `ms-MY` + `Web Audio API`).
  - Fallback (Firefox / Safari tanpa STT `ms-MY`): Pengesanan suara masa nyata (`Web Audio VAD` + rakaman `MediaRecorder` + penilaian kendiri berasaskan senarai semak rubrik B-I-C-A-R-A) tetap berfungsi 100% supaya tiada pelajar terhalang daripada bermain.
