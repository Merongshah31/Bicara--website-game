/**
 * ttsSimulator.ts — Suara simulasi rakan kumpulan (Calon A, B, C, D) dalam ms-MY
 * menggunakan window.speechSynthesis. Talaan pic berbeza memberi identiti suara
 * kepada setiap calon (selaras PRD.md §4.2 & DEVELOPMENT.md §5.1).
 */
import type { CalonKey } from '@/types/bicara';

export interface VoiceProfile {
  pitch: number;
  rate: number;
}

export const calonVoiceProfile: Record<string, VoiceProfile> = {
  'Calon A': { pitch: 1.0, rate: 0.98 },
  'Calon B': { pitch: 0.82, rate: 1.0 },
  'Calon C': { pitch: 1.18, rate: 0.96 },
  'Calon D': { pitch: 0.92, rate: 1.04 },
  'Calon E': { pitch: 1.1, rate: 0.99 },
};

export function ttsDisokong(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/** Pilih suara Bahasa Melayu jika tersedia. */
function pilihSuaraBM(): SpeechSynthesisVoice | undefined {
  if (!ttsDisokong()) return undefined;
  const suara = window.speechSynthesis.getVoices();
  return (
    suara.find((v) => v.lang?.toLowerCase().startsWith('ms')) ??
    suara.find((v) => v.lang?.toLowerCase().startsWith('id')) ??
    undefined
  );
}

export interface SpeakOptions {
  pitch?: number;
  rate?: number;
  volume?: number;
  onEnd?: () => void;
}

/** Sebut teks Bahasa Melayu. Memulangkan Promise yang selesai apabila tamat. */
export function speakText(teks: string, options: SpeakOptions = {}): Promise<void> {
  return new Promise((resolve) => {
    if (!ttsDisokong() || !teks.trim()) {
      options.onEnd?.();
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(teks);
    utterance.lang = 'ms-MY';
    utterance.pitch = options.pitch ?? 1;
    utterance.rate = options.rate ?? 1;
    utterance.volume = options.volume ?? 1;
    const suara = pilihSuaraBM();
    if (suara) utterance.voice = suara;
    utterance.onend = () => {
      options.onEnd?.();
      resolve();
    };
    utterance.onerror = () => {
      options.onEnd?.();
      resolve();
    };
    window.speechSynthesis.speak(utterance);
  });
}

/** Sebut teks dengan identiti suara calon tertentu. */
export function speakCalon(calon: CalonKey | string, teks: string): Promise<void> {
  const profil = calonVoiceProfile[calon] ?? { pitch: 1, rate: 1 };
  return speakText(teks, profil);
}

export function cancelSpeech(): void {
  if (ttsDisokong()) window.speechSynthesis.cancel();
}
