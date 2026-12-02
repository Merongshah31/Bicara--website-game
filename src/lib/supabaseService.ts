/**
 * supabaseService.ts — Lapisan perkhidmatan Supabase untuk Auth, Profil,
 * Kemajuan Murid (student_progress), dan Rekod Ujian Bertutur + Maklum Balas (speaking_submissions).
 */
import { supabase } from '@/lib/supabase';
import type {
  BicaraStepKey,
  Bintang,
  PecahanMarkah,
  RekodUjianBertutur,
} from '@/types/bicara';

export type PerananPengguna = 'murid' | 'cikgu';

export interface ProfilSupabase {
  id: string;
  peranan: PerananPengguna;
  nama: string;
  kelasAtauSekolah: string;
  emel: string;
}

export interface MuridBerdaftar {
  id: string;
  nama: string;
  kelas: string;
  emel: string;
  jumlahBintang: number;
  bilKuiz: number;
  tarikhDaftar: string;
}

interface BarisRekodDb {
  id: string;
  user_id: string | null;
  nama_murid: string;
  kelas: string;
  emel_murid: string;
  tema_kod: string;
  tajuk_soalan: string;
  soalan_id: string;
  markah_akhir: number;
  bintang: number;
  gelaran: string;
  pecahan: PecahanMarkah;
  markah_kuiz: number | null;
  transkrip_langkah: Partial<Record<BicaraStepKey, string>>;
  ulasan_cikgu: string | null;
  nama_cikgu: string | null;
  tarikh_ulasan: string | null;
  dibaca_murid: boolean;
  created_at: string;
}

function formatMasa(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${h}:${min}`;
}

function petaBarisKeRekod(row: BarisRekodDb): RekodUjianBertutur {
  return {
    id: row.id,
    namaMurid: row.nama_murid,
    kelas: row.kelas,
    emelMurid: row.emel_murid,
    temaKod: row.tema_kod,
    tajukSoalan: row.tajuk_soalan,
    soalanId: row.soalan_id,
    tarikh: formatMasa(row.created_at),
    markahAkhir: row.markah_akhir,
    bintang: Math.min(3, Math.max(0, row.bintang)) as Bintang,
    gelaran: row.gelaran,
    pecahan: row.pecahan ?? { struktur: 0, wacana: 0, isi: 0, kelancaran: 0 },
    markahKuiz: row.markah_kuiz ?? undefined,
    transkripLangkah: row.transkrip_langkah ?? {},
    maklumBalasCikgu: row.ulasan_cikgu
      ? {
        ulasan: row.ulasan_cikgu,
        namaCikgu: row.nama_cikgu ?? 'Cikgu BICARA',
        tarikh: formatMasa(row.tarikh_ulasan),
        dibacaMurid: row.dibaca_murid,
      }
      : undefined,
  };
}

/* ============================================================
   1. Autentikasi & Profil
   ============================================================ */

function terjemahRalatAuth(mesej: string): string {
  const m = mesej.toLowerCase();
  if (m.includes('invalid login credentials') || m.includes('invalid_credentials')) {
    return 'Kata laluan salah atau akaun ini belum didaftarkan. Sila semak kata laluan anda atau klik "Daftar di sini".';
  }
  if (m.includes('user already registered')) {
    return 'ID Pengguna / Emel ini sudah didaftarkan. Sila Log Masuk.';
  }
  if (m.includes('email not confirmed')) {
    return 'Emel belum disahkan. Sila matikan "Confirm email" di Supabase Dashboard -> Authentication -> Sign In / Providers.';
  }
  if (m.includes('email rate limit exceeded')) {
    return 'Had penghantaran emel Supabase penuh. Sila matikan "Confirm email" di Supabase Dashboard supaya pendaftaran terus berjaya tanpa emel.';
  }
  if (m.includes('email signups are disabled')) {
    return 'Pendaftaran emel dimatikan di Supabase. Sila hidupkan "Enable email provider" di Supabase Dashboard.';
  }
  return mesej;
}

export function normalkanEmelPengguna(input: string): string {
  const bersih = input.trim().toLowerCase();
  if (bersih.includes('@')) return bersih;
  const slug = bersih.replace(/[^a-z0-9._-]+/g, '.').replace(/^\.+|\.+$/g, '') || 'pengguna';
  return `${slug}@bicara.app`;
}

export async function daftarAkaunSupabase(input: {
  peranan: PerananPengguna;
  nama: string;
  kelasAtauSekolah: string;
  emel: string;
  kataLaluan: string;
}): Promise<{ profil: ProfilSupabase | null; perlukanPengesahanEmel?: boolean; ralat?: string }> {
  const emelSah = normalkanEmelPengguna(input.emel);
  const { data, error } = await supabase.auth.signUp({
    email: emelSah,
    password: input.kataLaluan,
    options: {
      data: {
        peranan: input.peranan,
        nama: input.nama,
        kelas_atau_sekolah: input.kelasAtauSekolah,
      },
    },
  });

  if (error) return { profil: null, ralat: terjemahRalatAuth(error.message) };
  const user = data.user;
  if (!user) return { profil: null, ralat: 'Gagal mencipta akaun.' };

  // Jika pengesahan emel diaktifkan di Supabase, session akan null buat sementara
  if (!data.session) {
    return { profil: null, perlukanPengesahanEmel: true };
  }

  const profil: ProfilSupabase = {
    id: user.id,
    peranan: input.peranan,
    nama: input.nama,
    kelasAtauSekolah: input.kelasAtauSekolah,
    emel: emelSah,
  };

  await supabase.from('profiles').upsert({
    id: profil.id,
    peranan: profil.peranan,
    nama: profil.nama,
    kelas_atau_sekolah: profil.kelasAtauSekolah,
    emel: profil.emel,
  });

  return { profil };
}

export async function logMasukSupabase(
  emel: string,
  kataLaluan: string,
  perananDipilih: PerananPengguna,
): Promise<{ profil: ProfilSupabase | null; ralat?: string }> {
  const emelSah = normalkanEmelPengguna(emel);
  const { data, error } = await supabase.auth.signInWithPassword({
    email: emelSah,
    password: kataLaluan,
  });
  if (error) return { profil: null, ralat: terjemahRalatAuth(error.message) };
  const user = data.user;
  if (!user) return { profil: null, ralat: 'Pengguna tidak dijumpai.' };

  const profil = await muatProfilPengguna(user.id, {
    peranan: (user.user_metadata?.peranan as PerananPengguna | undefined) ?? perananDipilih,
    nama: (user.user_metadata?.nama as string | undefined) ?? emelSah.split('@')[0] ?? 'Pengguna',
    kelasAtauSekolah:
      (user.user_metadata?.kelas_atau_sekolah as string | undefined) ??
      (perananDipilih === 'cikgu' ? 'Panitia Bahasa Melayu' : '4 Bestari'),
    emel: user.email ?? emelSah,
  });

  return { profil };
}

export async function masukPantasSupabase(peranan: PerananPengguna): Promise<{
  profil: ProfilSupabase | null;
  ralat?: string;
}> {
  const emelDemo = peranan === 'cikgu' ? 'cikgu.demo@bicara.app' : 'murid.demo@bicara.app';
  const kataLaluanDemo = 'bicara123';

  const cubaMasuk = await logMasukSupabase(emelDemo, kataLaluanDemo, peranan);
  if (cubaMasuk.profil) return cubaMasuk;

  return daftarAkaunSupabase({
    peranan,
    nama: peranan === 'cikgu' ? 'Cikgu Demo BICARA' : 'Pelajar Demo BICARA',
    kelasAtauSekolah: peranan === 'cikgu' ? 'Panitia Bahasa Melayu' : '5 Bestari',
    emel: emelDemo,
    kataLaluan: kataLaluanDemo,
  });
}

export async function muatProfilPengguna(
  userId: string,
  fallback: Omit<ProfilSupabase, 'id'>,
): Promise<ProfilSupabase> {
  const { data } = await supabase
    .from('profiles')
    .select('id, peranan, nama, kelas_atau_sekolah, emel')
    .eq('id', userId)
    .maybeSingle();

  if (data) {
    return {
      id: data.id as string,
      peranan: data.peranan as PerananPengguna,
      nama: data.nama as string,
      kelasAtauSekolah: (data.kelas_atau_sekolah as string) ?? '',
      emel: data.emel as string,
    };
  }

  // Cipta baris profil jika belum wujud
  const baru: ProfilSupabase = { id: userId, ...fallback };
  await supabase.from('profiles').upsert({
    id: baru.id,
    peranan: baru.peranan,
    nama: baru.nama,
    kelas_atau_sekolah: baru.kelasAtauSekolah,
    emel: baru.emel,
  });
  return baru;
}

export async function dapatkanSesiSupabase(): Promise<ProfilSupabase | null> {
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user) return null;

  const peranan = (user.user_metadata?.peranan as PerananPengguna | undefined) ?? 'murid';
  return muatProfilPengguna(user.id, {
    peranan,
    nama: (user.user_metadata?.nama as string | undefined) ?? user.email?.split('@')[0] ?? 'Pengguna',
    kelasAtauSekolah:
      (user.user_metadata?.kelas_atau_sekolah as string | undefined) ??
      (peranan === 'cikgu' ? 'Panitia Bahasa Melayu' : '4 Bestari'),
    emel: user.email ?? '',
  });
}

export async function logKeluarSupabase(): Promise<void> {
  await supabase.auth.signOut();
}

/* ============================================================
   2. Kemajuan Murid (student_progress)
   ============================================================ */

export async function muatKemajuanMuridSupabase(userId: string): Promise<{
  bintang: Record<string, Bintang>;
  kuizMarkah: Record<string, number>;
}> {
  const { data, error } = await supabase
    .from('student_progress')
    .select('soalan_id, bintang, markah_kuiz')
    .eq('user_id', userId);

  const bintang: Record<string, Bintang> = {};
  const kuizMarkah: Record<string, number> = {};
  if (error || !data) return { bintang, kuizMarkah };

  for (const row of data) {
    const id = row.soalan_id as string;
    bintang[id] = Math.min(3, Math.max(0, Number(row.bintang ?? 0))) as Bintang;
    if (Number(row.markah_kuiz ?? 0) > 0) {
      kuizMarkah[id] = Number(row.markah_kuiz);
    }
  }
  return { bintang, kuizMarkah };
}

export async function simpanKemajuanSupabase(
  userId: string,
  soalanId: string,
  bintang: Bintang,
  markahKuiz: number,
): Promise<boolean> {
  const baris = {
    user_id: userId,
    soalan_id: soalanId,
    bintang,
    markah_kuiz: markahKuiz,
    updated_at: new Date().toISOString(),
  };

  // Cuba upsert (memerlukan kekangan unik pada user_id + soalan_id)
  const cubaUpsert = await supabase
    .from('student_progress')
    .upsert(baris, { onConflict: 'user_id,soalan_id' });
  if (!cubaUpsert.error) return true;

  // Sandaran: kemas kini baris sedia ada, jika tiada masukkan baris baharu
  const { data: sediaAda } = await supabase
    .from('student_progress')
    .select('user_id')
    .eq('user_id', userId)
    .eq('soalan_id', soalanId)
    .maybeSingle();

  const hasil = sediaAda
    ? await supabase
        .from('student_progress')
        .update(baris)
        .eq('user_id', userId)
        .eq('soalan_id', soalanId)
    : await supabase.from('student_progress').insert(baris);

  if (hasil.error) {
    // Jejak untuk diagnosis pembangun (data tetap selamat di cache setempat)
    console.warn('[BICARA] Gagal simpan kemajuan ke Supabase:', hasil.error.message);
    return false;
  }
  return true;
}

/* ============================================================
   3. Senarai Semua Murid Berdaftar (profiles + student_progress)
   ============================================================ */

export async function muatSenaraiMuridSupabase(): Promise<MuridBerdaftar[]> {
  const [{ data: profilData }, { data: progressData }] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, nama, kelas_atau_sekolah, emel, created_at')
      .eq('peranan', 'murid')
      .order('created_at', { ascending: false }),
    supabase.from('student_progress').select('user_id, bintang, markah_kuiz'),
  ]);

  if (!profilData) return [];

  const statMap = new Map<string, { bintang: number; bilKuiz: number }>();
  for (const p of progressData ?? []) {
    const uid = p.user_id as string;
    const lama = statMap.get(uid) ?? { bintang: 0, bilKuiz: 0 };
    statMap.set(uid, {
      bintang: lama.bintang + Number(p.bintang ?? 0),
      bilKuiz: lama.bilKuiz + (Number(p.markah_kuiz ?? 0) > 0 ? 1 : 0),
    });
  }

  return profilData.map((row) => {
    const st = statMap.get(row.id as string) ?? { bintang: 0, bilKuiz: 0 };
    return {
      id: row.id as string,
      nama: (row.nama as string) || 'Pelajar BICARA',
      kelas: (row.kelas_atau_sekolah as string) || '-',
      emel: (row.emel as string) || '',
      jumlahBintang: st.bintang,
      bilKuiz: st.bilKuiz,
      tarikhDaftar: formatMasa(row.created_at as string),
    };
  });
}

/* ============================================================
   4. Rekod Ujian Bertutur & Maklum Balas (speaking_submissions)
   ============================================================ */

export async function muatSemuaRekodBertuturSupabase(): Promise<RekodUjianBertutur[]> {
  const { data, error } = await supabase
    .from('speaking_submissions')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return (data as BarisRekodDb[]).map(petaBarisKeRekod);
}

export async function simpanRekodBertuturSupabase(
  userId: string | null,
  input: {
    namaMurid: string;
    kelas: string;
    emelMurid: string;
    temaKod: string;
    tajukSoalan: string;
    soalanId: string;
    markahAkhir: number;
    bintang: Bintang;
    gelaran: string;
    pecahan: PecahanMarkah;
    markahKuiz?: number;
    transkripLangkah: Partial<Record<BicaraStepKey, string>>;
  },
): Promise<RekodUjianBertutur | null> {
  // Semak jika rekod untuk (emel_murid, soalan_id) sudah wujud (cth. dari Kuiz Interaktif)
  const { data: sediaAda } = await supabase
    .from('speaking_submissions')
    .select('id, markah_kuiz')
    .eq('emel_murid', input.emelMurid)
    .eq('soalan_id', input.soalanId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const kuizGabung = input.markahKuiz ?? (sediaAda?.markah_kuiz as number | null) ?? null;

  if (sediaAda?.id) {
    const { data, error } = await supabase
      .from('speaking_submissions')
      .update({
        user_id: userId,
        nama_murid: input.namaMurid,
        kelas: input.kelas,
        markah_akhir: input.markahAkhir,
        bintang: input.bintang,
        gelaran: input.gelaran,
        pecahan: input.pecahan,
        markah_kuiz: kuizGabung,
        transkrip_langkah: input.transkripLangkah,
      })
      .eq('id', sediaAda.id)
      .select('*')
      .single();

    if (error || !data) return null;
    return petaBarisKeRekod(data as BarisRekodDb);
  }

  const { data, error } = await supabase
    .from('speaking_submissions')
    .insert({
      user_id: userId,
      nama_murid: input.namaMurid,
      kelas: input.kelas,
      emel_murid: input.emelMurid,
      tema_kod: input.temaKod,
      tajuk_soalan: input.tajukSoalan,
      soalan_id: input.soalanId,
      markah_akhir: input.markahAkhir,
      bintang: input.bintang,
      gelaran: input.gelaran,
      pecahan: input.pecahan,
      markah_kuiz: kuizGabung,
      transkrip_langkah: input.transkripLangkah,
    })
    .select('*')
    .single();

  if (error || !data) return null;
  return petaBarisKeRekod(data as BarisRekodDb);
}

export async function simpanMarkahKuizKeRekodSupabase(
  userId: string | null,
  input: {
    namaMurid: string;
    kelas: string;
    emelMurid: string;
    temaKod: string;
    tajukSoalan: string;
    soalanId: string;
    markahKuiz: number;
  },
): Promise<RekodUjianBertutur | null> {
  const { data: sediaAda } = await supabase
    .from('speaking_submissions')
    .select('id, markah_kuiz')
    .eq('emel_murid', input.emelMurid)
    .eq('soalan_id', input.soalanId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const kuizTertinggi = Math.max(Number(sediaAda?.markah_kuiz ?? 0), input.markahKuiz);

  if (sediaAda?.id) {
    const { data, error } = await supabase
      .from('speaking_submissions')
      .update({ markah_kuiz: kuizTertinggi })
      .eq('id', sediaAda.id)
      .select('*')
      .single();
    if (error || !data) return null;
    return petaBarisKeRekod(data as BarisRekodDb);
  }

  const { data, error } = await supabase
    .from('speaking_submissions')
    .insert({
      user_id: userId,
      nama_murid: input.namaMurid,
      kelas: input.kelas,
      emel_murid: input.emelMurid,
      tema_kod: input.temaKod,
      tajuk_soalan: input.tajukSoalan,
      soalan_id: input.soalanId,
      markah_akhir: 0,
      bintang: 0,
      gelaran: 'Selesai Kuiz Interaktif',
      pecahan: { struktur: 0, wacana: 0, isi: 0, kelancaran: 0 },
      markah_kuiz: kuizTertinggi,
      transkrip_langkah: {},
    })
    .select('*')
    .single();

  if (error || !data) return null;
  return petaBarisKeRekod(data as BarisRekodDb);
}

export async function hantarMaklumBalasSupabase(
  rekodId: string,
  ulasan: string,
  namaCikgu: string,
): Promise<boolean> {
  const { error } = await supabase
    .from('speaking_submissions')
    .update({
      ulasan_cikgu: ulasan.trim(),
      nama_cikgu: namaCikgu,
      tarikh_ulasan: new Date().toISOString(),
      dibaca_murid: false,
    })
    .eq('id', rekodId);

  return !error;
}

export async function tandaSemuaDibacaSupabase(emelMurid: string): Promise<void> {
  if (!emelMurid) return;
  await supabase
    .from('speaking_submissions')
    .update({ dibaca_murid: true })
    .eq('emel_murid', emelMurid)
    .not('ulasan_cikgu', 'is', null);
}
