# Development & Technical Architecture Guide — Permainan BICARA

Dokumen pembangunan ini memperincikan seni bina kejuruteraan, struktur direktori, enjin pengesanan suara Bahasa Melayu (`ms-MY`), integrasi **React + Three.js**, sistem **Animasi 2D Gaya Poster**, serta pelan pelaksanaan berfasa bagi aplikasi **Permainan Interaktif BICARA**.

---

## 1. Tindanan Teknologi (*Tech Stack*)

| Lapisan | Pakej / Teknologi | Tujuan Penggunaan |
| :--- | :--- | :--- |
| **Core Framework** | `react@^19`, `react-dom@^19`, `typescript@^5`, `vite@^6` | SPA pantas dengan sokongan HMR dan keselamatan jenis (*type-safety*) penuh. |
| **Routing** | `react-router-dom@^7` | Pengasingan laluan halaman awam (`/`, `/login`, `/daftar`) daripada laluan permainan (`/peta`, `/tema/:temaId`, `/permainan`). |
| **3D Engine (Three.js)** | `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei` | Persekitaran 2.5D/3D Peta Pulau BICARA (ombak laut, awan terapung, kamera interaktif) & pentas 3D gelombang audio mikrofon yang bertindak balas terhadap suara. |
| **2D Animation** | `framer-motion@^12`, `canvas-confetti` | Animasi watak maskot 2D terapung (*floating bust-up cutouts*), reaksi bercakap mengikut kelantangan suara, transisi reben berkilat, dan kad kuiz *drag-and-drop*. |
| **Styling & UI** | `tailwindcss@^4`, `lucide-react`, `clsx` | Token warna tepat mengikut reka bentuk FigCraft (Perkamen Hangat untuk Homepage/Auth & Biru Diraja-Emas untuk Studio Permainan). |
| **State & Persistence** | `zustand` (dengan `persist` middleware ke `localStorage`) | Menyimpan profil pelajar, bintang setiap tema/aras, skor kuiz, dan kemajuan kunci **Istana Juara**. |
| **Voice & Audio API** | Browser Native `Web Audio API`, `MediaRecorder API`, `Web Speech API (ms-MY)`, `speechSynthesis` | Pengesanan suara masa nyata (VAD + FFT), transkripsi pertuturan Bahasa Melayu, main semula rakaman pelajar, dan suara simulasi Calon B/C/D. |

### Arahan Permulaan Projek (*Bootstrap Commands*)
```bash
npm create vite@latest . -- --template react-ts
npm install three @types/three @react-three/fiber @react-three/drei framer-motion zustand react-router-dom lucide-react clsx canvas-confetti
npm install -D tailwindcss @tailwindcss/vite @types/canvas-confetti
```

---

## 2. Struktur Direktori Projek

```text
c:/reactproject/Bicara/
├── public/
│   └── assets/                        # Salinan/pautan aset rasmi untuk hidangan statik Vite
│       ├── peta-pulau.jpg
│       ├── bicara_homepage_banner.jpg
│       ├── bicara_microphone.png
│       ├── bicara_poster_hero.jpg
│       └── avatars/
│           ├── cutout_B.png           # Lutsinar bust-up (Beri Pendapat)
│           ├── cutout_I.png           # Lutsinar bust-up (Idea Utama)
│           ├── cutout_C.png           # Lutsinar bust-up (Contoh)
│           ├── cutout_A.png           # Lutsinar bust-up (Alasan / Ayat Penghubung)
│           └── cutout_R.png           # Lutsinar bust-up (Rumusan)
├── data/
│   └── soalan_bicara.json             # Bank data berstruktur 6 Tema × 3 Aras (B-I-C-A-R-A)
├── docs/
│   └── CURRICULUM_SOALAN_BICARA.md    # Rujukan penuh skrip & soalan rasmi permainan
├── src/
│   ├── types/
│   │   └── bicara.ts                  # Antara muka TypeScript untuk Tema, Soalan, Kuiz & Skor
│   ├── store/
│   │   └── useGameStore.ts            # Zustand store (Auth, Bintang, Tema Terbuka, Sesi Aktif)
│   ├── engines/
│   │   ├── voice/
│   │   │   ├── useVoiceEngine.ts      # Hook utama Web Audio VAD + FFT + MediaRecorder + STT ms-MY
│   │   │   ├── speechScorer.ts        # Algoritma pemarkahan kata kunci, penanda wacana & kelancaran
│   │   │   └── ttsSimulator.ts        # Suara simulasi rakan kumpulan (Calon B, C, D) dalam ms-MY
│   │   └── quiz/
│   │       └── quizGenerator.ts       # Penjana soalan Kuiz Interaktif dinamik daripada skrip BICARA
│   ├── scenes/                        # Komponen Three.js (@react-three/fiber)
│   │   ├── IslandMapScene3D.tsx       # Peta Pulau 2.5D dengan shader air laut, awan & kamera zoom
│   │   └── MicEqualizerStage3D.tsx    # Gelombang spektrum 3D emas & partikel cahaya mikrofon
│   ├── components/
│   │   ├── layout/
│   │   │   ├── PublicNavbar.tsx       # Bar navigasi Laman Utama
│   │   │   └── GameTopHeader.tsx      # Bar atas Studio Permainan (Gaya Poster)
│   │   ├── avatars/
│   │   │   ├── FloatingAvatarUnit.tsx # Kad avatar terapung 2D + reben berkilat + lencana bulat 3D
│   │   │   └── AvatarIntroGrid.tsx    # Grid pengenalan 5/6 wira BICARA
│   │   ├── microphone/
│   │   │   └── BicaraHeroMic.tsx      # Komponen mikrofon 3D BICARA + 6 butang B-I-C-A-R-A interaktif
│   │   └── script/
│   │       └── ScriptTeleprompter.tsx # Panel skrip bawah + sorotan kata masa nyata + cip Frasa Bantu
│   ├── pages/
│   │   ├── HomePage.tsx               # 01 - Laman Utama (Berasingan daripada Dashboard)
│   │   ├── AuthPage.tsx               # 02A Log Masuk & 02B Daftar Akaun (Split-Screen)
│   │   ├── IslandDashboardPage.tsx    # 03 - Peta BICARA + 04 Modal Pilih Tahap & Modul
│   │   ├── NotaBertemaPage.tsx        # Modul Nota Bertema + Simulasi Perbincangan Berkumpulan
│   │   ├── KuizInteraktifPage.tsx     # Modul Kuiz Interaktif (3 mekanik permainan)
│   │   ├── PermainanBicaraPage.tsx    # 05 - Studio Latihan Bertutur (Voice + Mic + Avatar + Skrip)
│   │   └── IstanaJuaraPage.tsx        # Rumusan Pencapaian & Sijil Digital Juara BICARA
│   ├── App.tsx
│   └── main.tsx
├── AGENT.md
├── PRD.md
└── DEVELOPMENT.md
```

---

## 3. Seni Bina Enjin Pengesanan Suara (`src/engines/voice/`)

Enjin suara direka dengan seni bina **Dwi-Saluran (*Dual-Pipeline*)** supaya tindak balas visual 2D/3D sentiasa berjalan pada `60fps` walaupun pelayar sedang memproses pengecaman teks:

```mermaid
sequenceDiagram
    participant Pelajar
    participant Mic as navigator.mediaDevices
    participant WebAudio as Web Audio API (AnalyserNode)
    participant STT as SpeechRecognition (ms-MY)
    participant UI as Three.js + 2D Avatar + Teleprompter
    participant Scorer as speechScorer.ts

    Pelajar->>Mic: Klik Mula Rakam / Butang B-I-C-A-R-A
    Mic->>WebAudio: MediaStream Audio
    Mic->>STT: Mulakan pengecaman (lang: 'ms-MY', continuous: true)
    loop Setiap Bingkai (requestAnimationFrame ~60fps)
        WebAudio->>UI: Hantar voiceRms (0..1), isSpeaking (bool) & fftBins[32]
        UI->>UI: Gerakkan gelombang emas Three.js & animasi mulut/alunan Avatar 2D
    end
    STT-->>UI: Interim Transcript BM -> Sorot perkataan pada Skrip Teleprompter
    Pelajar->>Mic: Klik "Henti & Semak" atau "Langkah Seterusnya"
    UI->>Scorer: Hantar transkrip penuh + tempoh masa + skrip sasaran B-I-C-A-R-A
    Scorer-->>UI: Markah (0-100), Bintang (1-3), & Maklum Balas Terperinci
```

### 3.1 Kontrak Data TypeScript (`src/types/bicara.ts`)
```ts
export type BicaraStepKey = 'B1' | 'I' | 'C' | 'A1' | 'R' | 'A2';

export interface BicaraScriptSteps {
  B1: string; // B - Beri Pendapat
  I: string;  // I - Idea Utama
  C: string;  // C - Contoh
  A1: string; // A - Alasan
  R: string;  // R - Rumusan
  A2: string; // A - Ayat Penghubung
}

export interface IsiCalon {
  id: string;
  calon: 'Calon A' | 'Calon B' | 'Calon C' | 'Calon D' | 'Calon E';
  tajukIsi: string;
  kataKunci: string[];
  langkah: BicaraScriptSteps;
}

export type ArasKesukaran = 'rendah' | 'sederhana' | 'tinggi';

export interface SoalanPermainan {
  id: string;
  nomborSoalan: 1 | 2 | 3;
  aras: ArasKesukaran;
  labelAras: string;
  tajukRingkas: string;
  soalan: string;
  kehendakSoalan: string;
  kosaKata: string[];
  senaraiIsi: IsiCalon[];
}

export interface TemaPulau {
  id: string;           // 'tema-1' .. 'tema-6'
  kodPin: string;       // 'T1' .. 'T6'
  namaTema: string;
  lokasiPeta: string;   // 'Hutan', 'Pergunungan', 'Perkampungan', 'Tasik', 'Pelabuhan', 'Gurun'
  koordinatPeta: { xPercent: number; yPercent: number };
  soalan: SoalanPermainan[];
}
```

### 3.2 Logik Pengesanan Aktiviti Suara (VAD) & Pengecaman `ms-MY`
Dalam `useVoiceEngine.ts`:
1. **Inisialisasi Stream Mikrofon**:
   ```ts
   const stream = await navigator.mediaDevices.getUserMedia({
     audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
   });
   ```
2. **Pengiraan RMS & Ambang Suara (*Voice Threshold*)**:
   - Gunakan `analyser.fftSize = 256`.
   - Kira `rms = Math.sqrt(sumSquares / bufferLength)` daripada `getByteTimeDomainData`.
   - Normalisasikan ke julat `0.0 – 1.0`. Tetapkan `isSpeaking = normalizedRms > 0.045` dengan *hold-time* `220ms` supaya animasi avatar tidak berkelip-kelip antara suku kata.
3. **Pengecaman Bahasa Melayu (`ms-MY`)**:
   - Tetapkan `recognition.lang = 'ms-MY'`, `recognition.interimResults = true`, `recognition.continuous = true`.
   - Jika `onend` tercetus ketika status permainan masih `recording` (kerana had masa automatik Chrome), mulakan semula `recognition.start()` secara senyap supaya ucapan panjang pelajar tidak terputus.
4. **Algoritma Pemarkahan (`speechScorer.ts`)**:
   - **Normalisasi Teks BM**: Tukar ke huruf kecil, buang tanda baca, dan padankan imbuhan/sinonim asas (contoh: *"contohnya"* / *"sebagai contoh"* / *"misalnya"* diterima setara untuk langkah `C`).
   - **Skor Penanda Wacana (20 markah)**: Semak kehadiran frasa pencetus mengikut langkah (`B1`: *pada pendapat saya / pada pandangan saya / pada hemat saya / bagi saya*; `C`: *contohnya / misalnya / sebagai contoh*; `A1`: *hal ini demikian kerana / hal ini penting kerana / melalui...*; `R`: *jelaslah / tegasnya / tuntasnya / kesimpulannya / jadi*; `A2`: *calon / selain / apakah / bagaimana / sejauh manakah / sebagai penutup*).
   - **Skor Kata Kunci Isi (40 markah)**: Peratusan `kataKunci` isi semasa yang berjaya disebut dalam transkrip.
   - **Skor Kelengkapan 6 Langkah (25 markah)**: Bilangan langkah `B-I-C-A-R-A` yang mempunyai rakaman suara sah (`durasi >= 2.5s`).
   - **Skor Kelancaran & Tempo (15 markah)**: Berdasarkan kadar patah perkataan seminit (`WPM`) dan ketiadaan jeda senyap melebihi `5s`.

---

## 4. Spesifikasi Three.js + Animasi 2D Gaya Poster

### 4.1 Pentas Peta Pulau (`IslandMapScene3D.tsx` — Three.js + HTML Overlay)
- Gunakan `@react-three/fiber` `<Canvas dpr={[1, 2]} camera={{ position: [0, 0, 10], fov: 45 }}>`.
- **Satah Pulau 2.5D**: Tekstur `peta-pulau.jpg` dipetakan pada satah utama dengan kecondongan perspektif lembut (`rotation={[-0.08, 0, 0]}`) dan sedikit gerak balas paralaks mengikut kursor tetikus (`THREE.MathUtils.lerp`).
- **Kesan Lautan & Awan**: Partikel buih/kilauan air biru lembut dan kepulan awan putih separa lutsinar bergerak perlahan merentasi pulau.
- **Pin Interaktif (`@react-three/drei` `<Html>`)**: Pin `▶ Permainan`, `T1–T6`, dan `Istana Juara` dirender dengan ketajaman UI penuh, lengkap dengan animasi denyutan (*pulse*) pada stesen yang **Sedang Aktif**, serta zum kamera lembut apabila pin diklik.

### 4.2 Pentas Mikrofon 3D & Gelombang Emas (`MicEqualizerStage3D.tsx`)
- Di belakang aset ketajaman tinggi `bicara_microphone.png`, satu `<Canvas>` lutsinar (`gl={{ alpha: true }}`) merender:
  - **24 Bar Penyama 3D Emas (*3D Gold Equalizer Bars*)** di kiri dan kanan mikrofon (`<RoundedBox>` dengan `meshStandardMaterial` berwarna `#FFD426` & `emissive="#FFA826"`), yang ketinggiannya (`scale.y`) dipacu secara langsung oleh `fftBins` suara pelajar setiap bingkai (`useFrame`).
  - **Cincin Aura Cahaya & Partikel Bintang**: Berputar perlahan semasa melahu (*idle*), dan memancarkan kilauan bintang emas apabila pelajar menamatkan setiap langkah `B → I → C → A → R → A`.

### 4.3 Sistem Animasi 2D Watak Maskot (`FloatingAvatarUnit.tsx`)
Mengikut tepat gaya poster rasmi yang telah direka di FigCraft:
- **Struktur Lapisan Kad Avatar (Tanpa Kotak Putih Kaku)**:
  1. Bulatan cahaya aura radial (`radial-gradient`) mengikut warna identiti huruf (`B` merah, `I` emas, `C` biru, `A` ungu, `R` jingga, `A` hijau).
  2. Watak PNG lutsinar (`cutout_B.png` dsb.) terapung di bahagian atas reben.
  3. Reben pengepala gradien berkilat (`border-radius: 16px 16px 4px 4px`) + kad penerangan putih di bawahnya.
  4. Lencana huruf bulat 3D (`54×54px`) bertindih di penjuru kiri atas reben.
- **4 Keadaan Animasi 2D (`Framer Motion`)**:
  - `idle`: Alunan terapung lembut (`y: [0, -5, 0]`, kitaran `3.2s` berbeza fasa bagi setiap watak supaya kelihatan hidup).
  - `activeStep`: Kad membesar sedikit (`scale: 1.04`), bingkai emas `#FFD426` bercahaya, dan lencana **`AKTIF`** muncul.
  - `speaking` *(apabila `isSpeaking === true` pada langkah aktif)*: Watak melakukan animasi ekspresif bercakap (`y` dan `scaleY` bergerak mengikut `voiceRms * 10px`, cahaya aura belakang berdenyut terang).
  - `completed`: Lencana tanda semak hijau emas (`✓ Selesai`) muncul dengan animasi *spring*.

---

## 5. Spesifikasi Modul Nota Bertema, Kuiz Interaktif & Latihan Bertutur

### 5.1 Modul Nota Bertema (`NotaBertemaPage.tsx`)
- Memaparkan **Soalan** & **Kehendak Soalan** di bahagian atas.
- **Pemilih Isi (Isi 1 hingga Isi 5 — Calon A, B, C, D, E)**:
  - Setiap isi dipaparkan dalam warna berbeza mengikut pecahan `B · I · C · A · R · A`.
  - Dilengkapi butang **"🔊 Dengar Simulasi Calon"** menggunakan `window.speechSynthesis` (`ms-MY`) dengan talaan pic (`pitch`) berbeza bagi Calon A, B, C, dan D supaya pelajar dapat mendengar aliran perbincangan berkumpulan sebenar!
- **Kotak Kosa Kata & Ungkapan Cemerlang**: Senarai perkataan berimpak tinggi daripada teks soalan yang boleh diklik untuk melihat contoh penggunaannya dalam ayat.

### 5.2 Modul Kuiz Interaktif (`KuizInteraktifPage.tsx`)
Penjana kuiz (`quizGenerator.ts`) mengambil data `SoalanPermainan` semasa dan menghasilkan **10 soalan kuiz gamifikasi** secara automatik:
1. **Pusingan 1 — Camkan Langkah BICARA (4 soalan)**: Pilih sama ada petikan ayat ialah `B`, `I`, `C`, `A (Alasan)`, `R`, atau `A (Ayat Penghubung)`.
2. **Pusingan 2 — Lengkapkan Penanda Wacana & Kata Kunci (3 soalan)**: Isi tempat kosong dalam skrip dengan frasa wacana yang paling tepat.
3. **Pusingan 3 — Susun Kad Hujah BICARA (3 set isi)**: Susun semula 6 kad ayat yang diacak supaya membentuk perenggan pertuturan yang koheren dari `B` hingga `A`.

### 5.3 Modul Latihan Bertutur (`PermainanBicaraPage.tsx`)
Menyokong penukaran lancar antara **3 Mod Sokongan** selaras dengan aras soalan:
- **Mod 1: Aras Rendah (Skrip Penuh)**: Kesemua teks `B-I-C-A-R-A` dipaparkan dalam kotak teleprompter bawah; perkataan disorot semasa pelajar membaca dengan lantang dan jelas.
- **Mod 2: Aras Sederhana (Kata Kunci & Frasa Bantu)**: Kotak skrip memaparkan **Frasa Bantu** + **Kata Kunci Isi** (cth: `B: Pada pendapat saya... → [kempen kesedaran kesihatan berkala]`), melatih pelajar membina ayat penuh sendiri. Butang *"Tunjuk Contoh Ayat"* disediakan sebagai bantuan.
- **Mod 3: Aras Tinggi (Simulasi Berkumpulan Calon A–D)**: Pelajar memilih peranan (cth: `Calon A`). Selepas pelajar merakam hujah `B-I-C-A-R-A` dan melontarkan **Ayat Penghubung** kepada `Calon B`, avatar `Calon B` akan bercakap secara automatik menyampaikan `Isi 2` dan melontarkan soalan penghubung seterusnya!

---

## 6. Pelan Pembangunan Berfasa (*Implementation Roadmap*)

1. **Fasa 1 — Penyediaan Asas & Data Kurikulum**
   - Inisialisasi Vite + React + TypeScript + Tailwind CSS.
   - Susun aset dalam `public/assets/` dan sahkan import `data/soalan_bicara.json` (kesemua 6 Tema × 3 Aras).
   - Bina `useGameStore.ts` (Zustand) untuk pengurusan akaun pelajar tempatan dan penyimpanan bintang.
2. **Fasa 2 — Laman Utama & Autentikasi Berasingan**
   - Bina `HomePage.tsx` (`01 - Laman Utama`) dan `AuthPage.tsx` (`02A Log Masuk` & `02B Daftar Akaun`) mengikut reka bentuk perkamen hangat FigCraft.
3. **Fasa 3 — Peta Pulau BICARA (Three.js + Dashboard)**
   - Bina `IslandDashboardPage.tsx` dengan `IslandMapScene3D.tsx`, pin interaktif (`Permainan`, `T1–T6`, `Istana Juara`), HUD bintang, dan Modal Pemilihan Aras/Modul (`04`).
4. **Fasa 4 — Modul Nota Bertema & Kuiz Interaktif**
   - Bina `NotaBertemaPage.tsx` lengkap dengan TTS Simulasi Berkumpulan Calon A–D.
   - Bina `KuizInteraktifPage.tsx` dengan 3 mekanik kuiz interaktif dan maklum balas segera.
5. **Fasa 5 — Enjin Pengesanan Suara & Studio Permainan BICARA (Gaya Poster)**
   - Bina `useVoiceEngine.ts` + `speechScorer.ts` (`ms-MY` STT + Web Audio VAD/FFT + `MediaRecorder`).
   - Bina `PermainanBicaraPage.tsx` lengkap dengan `MicEqualizerStage3D.tsx`, `BicaraHeroMic.tsx`, 6 unit `FloatingAvatarUnit.tsx` beranimasi 2D responsif suara, dan `ScriptTeleprompter.tsx`.
6. **Fasa 6 — Maklum Balas, Istana Juara & Pengujian Pelayar**
   - Bina skrin keputusan rubrik B-I-C-A-R-A, penjanaan Sijil Digital di `IstanaJuaraPage.tsx`, dan uji fallback mikrofon merentasi Chrome, Edge, dan Safari/Firefox.
