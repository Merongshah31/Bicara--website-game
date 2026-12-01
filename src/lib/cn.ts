import clsx, { type ClassValue } from 'clsx';

/** Gabungan nama kelas Tailwind selamat-jenis. */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
