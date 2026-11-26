/** Daftar peraturan yang bisa dipilih di halaman awal. `id` dipakai di alamat (/pdf/:id/:hlm), jadi jangan diubah setelah dipublikasikan. */
export type MenuItem = { to: string; label: string; pendek: string; icon: string; end: boolean }

/** Pintasan topik: `ke` relatif terhadap beranda peraturan, mis. "pasal/44" atau "bab/IX". */
export type Pintasan = { judul: string; ke: string; ket: string }

/** Peraturan yang dibaca per pasal (UU, PP, Perda, Pergub). Pergub 64/2023 tidak memakainya: ia berupa tabel klasifikasi. */
export type PasalCfg = {
  /** berkas di public/data */
  data: string
  /** nama resmi lengkap, untuk teks salinan */
  resmi: string
  /** sebutan di kalimat pembuka beranda, mis. "Undang-Undang Nomor 43 Tahun 2009" */
  nomor: string
  /** contoh kata cari */
  contoh: string[]
  pintasan: Pintasan[]
}

export type Peraturan = {
  id: string
  /** nama pendek untuk kartu dan penampil PDF */
  judul: string
  /** nama paling ringkas untuk bilah atas dan jejak di layar sempit */
  singkat: string
  /** isi singkat untuk kartu */
  tentang: string
  /** teks tombol pada kartu */
  aksi: string
  /** nama ikon di Icon.tsx */
  ikon: string
  /** berkas di folder public */
  berkas: string
  /** alamat beranda peraturan ini */
  beranda: string
  menu: MenuItem[]
  /** keterangan sumber di bilah samping, dan halaman PDF yang dibuka dari situ */
  sumber: { teks: string; halaman: number }
  /** teks yang ditampilkan di penampil PDF untuk rujukan `k` */
  labelRujukan: (k: string) => string
  /** tujuan tombol Kembali di penampil PDF bila tidak ada riwayat */
  kembaliKe: (k: string | null) => string
  /** ada bila peraturan ini dibaca per pasal */
  pasal?: PasalCfg
}

function menuPasal(dasar: string): MenuItem[] {
  return [
    { to: dasar, label: 'Beranda', pendek: 'Beranda', icon: 'home', end: true },
    { to: `${dasar}/cari`, label: 'Cari Pasal', pendek: 'Cari', icon: 'search', end: false },
    { to: `${dasar}/daftar`, label: 'Daftar Isi', pendek: 'Daftar Isi', icon: 'tree', end: false },
  ]
}

export const PERATURAN: Peraturan[] = [
  {
    id: 'pergub-64-2023',
    judul: 'Pergub Bali 64/2023',
    singkat: 'Pergub 64/2023',
    tentang: 'Klasifikasi arsip, keamanan dan akses, serta jadwal retensi. Bisa dicari dan ditelusuri.',
    aksi: 'Cari dan telusuri',
    ikon: 'tree',
    berkas: 'pergub-64-2023.pdf',
    beranda: '/beranda',
    menu: [
      { to: '/beranda', label: 'Beranda', pendek: 'Beranda', icon: 'home', end: true },
      { to: '/cari', label: 'Cari Kode', pendek: 'Cari', icon: 'search', end: false },
      { to: '/telusur', label: 'Telusur Klasifikasi', pendek: 'Telusur', icon: 'tree', end: false },
      { to: '/tentang', label: 'Tentang Data', pendek: 'Tentang', icon: 'info', end: false },
    ],
    sumber: { teks: 'Pergub Bali No. 64 Tahun 2023, Lampiran I–III (hlm 11–893).', halaman: 11 },
    labelRujukan: (k) => k,
    kembaliKe: (k) => (k ? `/telusur/${k}` : '/beranda'),
  },
  {
    id: 'uu-43-2009',
    judul: 'UU 43/2009 Kearsipan',
    singkat: 'UU 43/2009',
    tentang: 'Dasar hukum kearsipan nasional. Cari pasal, telusuri per BAB, baca penjelasannya.',
    aksi: 'Cari pasal dan telusuri',
    ikon: 'law',
    berkas: 'uu-43-2009.pdf',
    beranda: '/uu-43-2009',
    menu: menuPasal('/uu-43-2009'),
    sumber: { teks: 'Undang-Undang Nomor 43 Tahun 2009 tentang Kearsipan, beserta Penjelasan (hlm 1–86).', halaman: 1 },
    labelRujukan: (k) => `Pasal ${k}`,
    kembaliKe: (k) => (k ? `/uu-43-2009/pasal/${k}` : '/uu-43-2009'),
    pasal: {
      data: 'uu-43-2009.json',
      resmi: 'Undang-Undang Nomor 43 Tahun 2009 tentang Kearsipan',
      nomor: 'Undang-Undang Nomor 43 Tahun 2009',
      contoh: ['44', 'retensi', 'pemusnahan', 'akses', 'arsip vital'],
      pintasan: [
        { judul: 'Penutupan akses arsip', ke: 'pasal/44', ket: 'Pasal 44 · alasan arsip boleh ditutup' },
        { judul: 'Syarat pemusnahan arsip', ke: 'pasal/51', ket: 'Pasal 51 · habis retensi, sesuai JRA' },
        { judul: 'Jadwal retensi arsip (JRA)', ke: 'pasal/48', ket: 'Pasal 48 · wajib dimiliki dan ditetapkan' },
        { judul: 'Arsip statis terbuka', ke: 'pasal/66', ket: 'Pasal 66 · dibuka setelah 25 tahun' },
        { judul: 'Program arsip vital', ke: 'pasal/56', ket: 'Pasal 56 · identifikasi hingga pemulihan' },
        { judul: 'Ketentuan pidana', ke: 'bab/IX', ket: 'BAB IX · Pasal 81–88' },
      ],
    },
  },
  {
    id: 'pp-28-2012',
    judul: 'PP 28/2012 Pelaksanaan UU Kearsipan',
    singkat: 'PP 28/2012',
    tentang: 'Aturan pelaksana UU 43/2009: pemberkasan, penyusutan, retensi, alih media. Cari pasal dan baca penjelasannya.',
    aksi: 'Cari pasal dan telusuri',
    ikon: 'law',
    berkas: 'pp-28-2012.pdf',
    beranda: '/pp-28-2012',
    menu: menuPasal('/pp-28-2012'),
    sumber: { teks: 'Peraturan Pemerintah Nomor 28 Tahun 2012, beserta Penjelasan (hlm 1–130).', halaman: 1 },
    labelRujukan: (k) => `Pasal ${k}`,
    kembaliKe: (k) => (k ? `/pp-28-2012/pasal/${k}` : '/pp-28-2012'),
    pasal: {
      data: 'pp-28-2012.json',
      resmi: 'Peraturan Pemerintah Nomor 28 Tahun 2012 tentang Pelaksanaan Undang-Undang Nomor 43 Tahun 2009 tentang Kearsipan',
      nomor: 'Peraturan Pemerintah Nomor 28 Tahun 2012',
      contoh: ['65', 'retensi', 'pemusnahan', 'alih media', 'arsip vital'],
      pintasan: [
        { judul: 'Syarat pemusnahan arsip', ke: 'pasal/65', ket: 'Pasal 65 · prosedurnya di Pasal 66' },
        { judul: 'Pemindahan arsip inaktif', ke: 'pasal/57', ket: 'Pasal 57 · batas 10 tahun di Pasal 60–62' },
        { judul: 'Jadwal retensi arsip (JRA)', ke: 'pasal/53', ket: 'Pasal 53 · wajib dimiliki dan ditetapkan' },
        { judul: 'Alih media arsip', ke: 'pasal/49', ket: 'Pasal 49 · berita acara dan autentikasi' },
        { judul: 'Penyerahan arsip statis', ke: 'pasal/79', ket: 'Pasal 79 · prosedur di Pasal 81' },
        { judul: 'Program arsip vital', ke: 'pasal/50', ket: 'Pasal 50 · identifikasi hingga pemulihan' },
        { judul: 'Unit kearsipan', ke: 'pasal/127', ket: 'Pasal 127 · wajib dibentuk pada pencipta arsip' },
      ],
    },
  },
  {
    id: 'perda-bali-7-2016',
    judul: 'Perda Bali 7/2016 Kearsipan',
    singkat: 'Perda 7/2016',
    tentang: 'Penyelenggaraan kearsipan di Provinsi Bali: pembinaan, pengelolaan arsip, sanksi. Cari pasal dan penjelasannya.',
    aksi: 'Cari pasal dan telusuri',
    ikon: 'law',
    berkas: 'perda-bali-7-2016.pdf',
    beranda: '/perda-bali-7-2016',
    menu: menuPasal('/perda-bali-7-2016'),
    sumber: { teks: 'Peraturan Daerah Provinsi Bali Nomor 7 Tahun 2016, beserta Penjelasan (hlm 1–38).', halaman: 1 },
    labelRujukan: (k) => `Pasal ${k}`,
    kembaliKe: (k) => (k ? `/perda-bali-7-2016/pasal/${k}` : '/perda-bali-7-2016'),
    pasal: {
      data: 'perda-bali-7-2016.json',
      resmi: 'Peraturan Daerah Provinsi Bali Nomor 7 Tahun 2016 tentang Penyelenggaraan Kearsipan',
      nomor: 'Peraturan Daerah Provinsi Bali Nomor 7 Tahun 2016',
      contoh: ['40', 'pemusnahan', 'sanksi', 'arsip statis', 'jasa kearsipan'],
      pintasan: [
        { judul: 'Pemindahan arsip inaktif', ke: 'pasal/17', ket: 'Pasal 17 · batas 10 tahun ke Lembaga Kearsipan' },
        { judul: 'Syarat pemusnahan arsip', ke: 'pasal/18', ket: 'Pasal 18 · persetujuan di Pasal 19–20' },
        { judul: 'Penyusutan dan JRA', ke: 'pasal/40', ket: 'Pasal 40 · JRA substantif dan fasilitatif' },
        { judul: 'Penyerahan arsip statis', ke: 'pasal/41', ket: 'Pasal 41 · wajib ke Lembaga Kearsipan Provinsi' },
        { judul: 'Akses arsip statis', ke: 'pasal/51', ket: 'Pasal 51 · tertutup dan masa 25 tahun' },
        { judul: 'Sanksi administratif', ke: 'bab/IV', ket: 'BAB IV · Pasal 54–55' },
        { judul: 'Ketentuan pidana', ke: 'pasal/57', ket: 'Pasal 57 · kurungan atau denda' },
      ],
    },
  },
  {
    id: 'pergub-79-2017',
    judul: 'Pergub Bali 79/2017 Penyusutan Arsip',
    singkat: 'Pergub 79/2017',
    tentang: 'Mekanisme dan tata cara penyusutan arsip: pemindahan, pemusnahan, penyerahan arsip statis. Lampiran berupa PDF.',
    aksi: 'Cari pasal dan lampiran',
    ikon: 'law',
    berkas: 'pergub-79-2017.pdf',
    beranda: '/pergub-79-2017',
    menu: menuPasal('/pergub-79-2017'),
    sumber: { teks: 'Peraturan Gubernur Bali Nomor 79 Tahun 2017, beserta Lampiran tata cara (hlm 1–17).', halaman: 1 },
    labelRujukan: (k) => `Pasal ${k}`,
    kembaliKe: (k) => (k ? `/pergub-79-2017/pasal/${k}` : '/pergub-79-2017'),
    pasal: {
      data: 'pergub-79-2017.json',
      resmi: 'Peraturan Gubernur Bali Nomor 79 Tahun 2017 tentang Mekanisme dan Tata Cara Penyusutan Arsip',
      nomor: 'Peraturan Gubernur Bali Nomor 79 Tahun 2017',
      contoh: ['pemusnahan', 'panitia penilai', 'berita acara', 'arsip statis', 'JRA'],
      pintasan: [
        { judul: 'Pemindahan arsip inaktif', ke: 'pasal/4', ket: 'Pasal 4–5 · penyeleksian, daftar, penataan' },
        { judul: 'Syarat pemusnahan arsip', ke: 'pasal/6', ket: 'Pasal 6 · tidak bernilai guna, habis retensi' },
        { judul: 'Prosedur pemusnahan', ke: 'pasal/7', ket: 'Pasal 7 · dari panitia penilai sampai pelaksanaan' },
        { judul: 'Penyerahan arsip statis', ke: 'pasal/9', ket: 'Pasal 9–10 · prosedur serah terima' },
      ],
    },
  },
]

export const PERATURAN_UTAMA = PERATURAN[0]

export function cariPeraturan(id: string | undefined): Peraturan | undefined {
  return PERATURAN.find((p) => p.id === id)
}
