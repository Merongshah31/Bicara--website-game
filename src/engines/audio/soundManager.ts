/**
 * soundManager.ts — Enjin Muzik Latar Instrumental & Kesan Bunyi (SFX) Web Audio API.
 * Menghasilkan melodi instrumental pulau yang tenang & ceria (Marimba/Harp + Pad)
 * serta kesan bunyi permainan (klik, buka, mikrofon, betul, salah, fanfare)
 * tanpa bergantung kepada fail MP3 luar, dengan kawalan kelantangan berasingan.
 */

export type SfxJenis =
  | 'click'
  | 'open'
  | 'micStart'
  | 'micStop'
  | 'correct'
  | 'wrong'
  | 'fanfare';

export type MoodMuzik = 'ceria' | 'tenang';

export interface AudioSettings {
  bgmEnabled: boolean;
  bgmVolume: number; // 0..1
  sfxEnabled: boolean;
  sfxVolume: number; // 0..1
  mood: MoodMuzik;
}

const STORAGE_KEY = 'bicara_audio_settings_v1';

const DEFAULT_SETTINGS: AudioSettings = {
  bgmEnabled: true,
  bgmVolume: 0.35,
  sfxEnabled: true,
  sfxVolume: 0.65,
  mood: 'ceria',
};

// Melodi pentatonik C-major yang ceria & mesra pendidikan (Hz)
const MELODI_CERIA = [
  523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
  523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
];

const MELODI_TENANG = [
  392.0, 0, 440.0, 523.25, 0, 659.25, 587.33, 0,
  523.25, 0, 440.0, 392.0, 0, 329.63, 392.0, 0,
];

const KORD_PAD: number[][] = [
  [261.63, 329.63, 392.0], // C major
  [220.0, 261.63, 329.63], // A minor
  [174.61, 220.0, 261.63], // F major
  [196.0, 246.94, 293.66], // G major
];

function muatTetapan(): AudioSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AudioSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

class BicaraSoundManager {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private settings: AudioSettings = muatTetapan();
  private timerId: number | null = null;
  private stepIdx = 0;
  private isPlaying = false;
  private ducked = false;
  private pageMuted = false;
  private listeners = new Set<() => void>();

  private pastikanCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.bgmGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.kemasKiniGain();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private kemasKiniGain() {
    if (!this.ctx || !this.bgmGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const bgmTarget =
      this.settings.bgmEnabled && !this.pageMuted
        ? this.settings.bgmVolume * (this.ducked ? 0.15 : 0.45)
        : 0;
    const sfxTarget =
      this.settings.sfxEnabled && !this.pageMuted ? this.settings.sfxVolume * 0.6 : 0;
    this.bgmGain.gain.setTargetAtTime(bgmTarget, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(sfxTarget, now, 0.04);
  }

  private simpan() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      /* abaikan ralat kuota */
    }
    this.listeners.forEach((fn) => fn());
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  updateSettings(patch: Partial<AudioSettings>) {
    this.settings = { ...this.settings, ...patch };
    this.simpan();
    if (this.settings.bgmEnabled && !this.pageMuted) {
      this.startBgm();
    } else {
      this.stopBgm();
    }
    this.kemasKiniGain();
  }

  /** Semak sama ada audio sedang dimatikan automatik oleh halaman (cth. Ujian Bertutur). */
  isPageMuted(): boolean {
    return this.pageMuted;
  }

  /** Matikan/sambung semula audio secara automatik mengikut halaman tanpa mengubah tetapan pengguna. */
  setPageMuted(muted: boolean) {
    if (this.pageMuted === muted) return;
    this.pageMuted = muted;
    if (muted) {
      this.stopBgm();
    } else {
      this.kemasKiniGain();
      if (this.settings.bgmEnabled) {
        this.startBgm();
      }
    }
    this.listeners.forEach((fn) => fn());
  }

  /** Rendahkan muzik latar sementara semasa pelajar merakam mikrofon. */
  setDucked(duck: boolean) {
    this.ducked = duck;
    this.kemasKiniGain();
  }

  startBgm() {
    if (!this.settings.bgmEnabled || this.pageMuted) return;
    const ctx = this.pastikanCtx();
    if (!ctx || this.isPlaying) return;
    this.isPlaying = true;
    this.kemasKiniGain();

    const mainkanLangkah = () => {
      if (!this.isPlaying || !this.ctx || !this.bgmGain) return;
      const now = this.ctx.currentTime;
      const melodi = this.settings.mood === 'ceria' ? MELODI_CERIA : MELODI_TENANG;
      const freq = melodi[this.stepIdx % melodi.length];

      // Not melodi (marimba / harp lembut)
      if (freq > 0) {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = this.settings.mood === 'ceria' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        env.gain.setValueAtTime(0.001, now);
        env.gain.linearRampToValueAtTime(0.28, now + 0.02);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(env);
        env.connect(this.bgmGain);
        osc.start(now);
        osc.stop(now + 0.48);
      }

      // Kord pad lembut setiap 4 ketukan
      if (this.stepIdx % 4 === 0) {
        const kord = KORD_PAD[Math.floor(this.stepIdx / 4) % KORD_PAD.length];
        kord.forEach((f) => {
          if (!this.ctx || !this.bgmGain) return;
          const padOsc = this.ctx.createOscillator();
          const padEnv = this.ctx.createGain();
          padOsc.type = 'sine';
          padOsc.frequency.setValueAtTime(f, now);
          padEnv.gain.setValueAtTime(0.001, now);
          padEnv.gain.linearRampToValueAtTime(0.08, now + 0.25);
          padEnv.gain.exponentialRampToValueAtTime(0.001, now + 1.55);
          padOsc.connect(padEnv);
          padEnv.connect(this.bgmGain);
          padOsc.start(now);
          padOsc.stop(now + 1.6);
        });
      }

      this.stepIdx = (this.stepIdx + 1) % 16;
    };

    mainkanLangkah();
    const intervalMs = this.settings.mood === 'ceria' ? 380 : 520;
    this.timerId = window.setInterval(mainkanLangkah, intervalMs);
  }

  stopBgm() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.kemasKiniGain();
  }

  /** Mulakan semula gelung apabila mood muzik ditukar. */
  restartBgmIfPlaying() {
    if (this.isPlaying) {
      this.stopBgm();
      this.startBgm();
    }
  }

  /** Mainkan kesan bunyi permainan (SFX). */
  playSfx(jenis: SfxJenis) {
    if (!this.settings.sfxEnabled || this.settings.sfxVolume <= 0 || this.pageMuted) return;
    const ctx = this.pastikanCtx();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const bunyiNot = (
      freq: number,
      mula: number,
      durasi: number,
      type: OscillatorType = 'triangle',
      vol = 0.4,
    ) => {
      if (!this.sfxGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + mula);
      gain.gain.setValueAtTime(0.001, now + mula);
      gain.gain.linearRampToValueAtTime(vol, now + mula + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + mula + durasi);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + mula);
      osc.stop(now + mula + durasi + 0.02);
    };

    switch (jenis) {
      case 'click':
        bunyiNot(660, 0, 0.07, 'triangle', 0.3);
        break;
      case 'open':
        bunyiNot(523.25, 0, 0.1, 'triangle', 0.32);
        bunyiNot(783.99, 0.06, 0.14, 'triangle', 0.32);
        break;
      case 'micStart':
        bunyiNot(587.33, 0, 0.09, 'sine', 0.35);
        bunyiNot(880.0, 0.07, 0.16, 'sine', 0.38);
        break;
      case 'micStop':
        bunyiNot(659.25, 0, 0.09, 'sine', 0.32);
        bunyiNot(440.0, 0.07, 0.14, 'sine', 0.3);
        break;
      case 'correct':
        bunyiNot(523.25, 0, 0.11, 'triangle', 0.36);
        bunyiNot(659.25, 0.08, 0.12, 'triangle', 0.36);
        bunyiNot(783.99, 0.16, 0.22, 'triangle', 0.4);
        break;
      case 'wrong':
        bunyiNot(246.94, 0, 0.14, 'sawtooth', 0.18);
        bunyiNot(196.0, 0.12, 0.22, 'sawtooth', 0.18);
        break;
      case 'fanfare':
        bunyiNot(523.25, 0, 0.12, 'triangle', 0.38);
        bunyiNot(659.25, 0.1, 0.12, 'triangle', 0.38);
        bunyiNot(783.99, 0.2, 0.14, 'triangle', 0.4);
        bunyiNot(1046.5, 0.32, 0.42, 'triangle', 0.45);
        break;
    }
  }
}

export const soundManager = new BicaraSoundManager();
