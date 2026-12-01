/**
 * supabase.ts — Klien Supabase tunggal untuk aplikasi BICARA.
 * Menggunakan pemboleh ubah persekitaran Vite (.env).
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://vemvoqfitosqgsudacqe.supabase.co';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_ydad9EAh3iR4o1xaaNeM1g_LWsQlChM';

export const supabase = createClient(supabaseUrl, supabaseKey);
