/** Logika catatan yang murni (tanpa DOM/IndexedDB) agar bisa diuji dengan Node. */
/** `dihapus`: penanda catatan yang sudah dihapus (isi dikosongkan), disimpan agar penghapusan ikut tersinkron */
export type Catatan = { id: string; isi: string; dibuat: number; diubah: number; dihapus?: boolean }

const baris = (isi: string) => isi.split('\n')

/** judul = baris pertama yang tidak kosong, maksimal 80 karakter */
export function judulDari(isi: string): string {
  const b = baris(isi).find((x) => x.trim() !== '')
  return b ? b.trim().slice(0, 80) : 'Tanpa judul'
}

/** cuplikan = isi setelah baris judul, spasi dirapatkan, maksimal 120 karakter */
export function cuplikanDari(isi: string): string {
  const semua = baris(isi)
  const i = semua.findIndex((x) => x.trim() !== '')
  if (i < 0) return ''
  // hanya sebagian awal isi yang dibaca, supaya catatan sangat panjang tidak memperlambat daftar
  return semua
    .slice(i + 1, i + 40)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)
}

export function urutkan(daftar: Catatan[]): Catatan[] {
  return [...daftar].sort((a, b) => b.diubah - a.diubah)
}

/** gabungan per id; `diubah` lebih besar menang, sama besar: yang sudah ada menang */
export function gabungCatatan(ada: Catatan[], masuk: Catatan[]): Catatan[] {
  const peta = new Map(ada.map((c) => [c.id, c]))
  for (const c of masuk) {
    const lama = peta.get(c.id)
    if (!lama || c.diubah > lama.diubah) peta.set(c.id, c)
  }
  return [...peta.values()]
}

export function idBaru(): string {
  return crypto.randomUUID()
}
