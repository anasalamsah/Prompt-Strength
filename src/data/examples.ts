import type { ExamplePrompt } from '../types/prompt';

export const EXAMPLE_PROMPTS: ExamplePrompt[] = [
  {
    id: 'laporan-kabur',
    shortTitle: 'Contoh 1 · Permintaan masih umum',
    text: 'Bantu buat laporan.',
  },
  {
    id: 'shift-tanpa-bahan',
    shortTitle: 'Contoh 2 · Bahan belum ditempel',
    text: 'Ringkas catatan shift berikut menjadi tiga poin untuk briefing pagi.',
  },
  {
    id: 'shift-lengkap',
    shortTitle: 'Contoh 3 · T, C, dan R lengkap',
    text: 'Ringkas catatan shift berikut menjadi dua poin untuk briefing pagi. Catatan: inspeksi pompa selesai pukul 08.00. Hasil inspeksi masih menunggu verifikasi.',
  },
  {
    id: 'judul-tanpa-referensi',
    shortTitle: 'Contoh 4 · Tanpa referensi',
    text: 'Beri tiga ide judul singkat untuk sesi pengenalan AI bagi pegawai baru.',
  },
];
