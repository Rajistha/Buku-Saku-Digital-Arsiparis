/** Kode pemulihan: kunci acak yang menjadi "alamat" catatan di server. Disimpan di perangkat. */
const ABJAD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
const KUNCI = 'bsd.kodeCatatan'

/** 26 karakter base32 = 130 bit acak (256 habis dibagi 32, jadi tidak ada bias) */
export function buatKode(): string {
  const b = crypto.getRandomValues(new Uint8Array(26))
  return Array.from(b, (x) => ABJAD[x % 32]).join('')
}

/** buang spasi dan tanda hubung, huruf besar; null bila bukan kode yang valid */
export function rapikanKode(s: string): string | null {
  const k = s.replace(/[\s-]/g, '').toUpperCase()
  return /^[A-Z2-7]{26}$/.test(k) ? k : null
}

/** dikelompokkan agar mudah dibaca dan disalin: ABCD-EFGH-... */
export function tampilKode(k: string): string {
  return k.match(/.{1,4}/g)?.join('-') ?? k
}

export function ambilKode(): string | null {
  try {
    const v = localStorage.getItem(KUNCI)
    return v ? rapikanKode(v) : null
  } catch {
    return null
  }
}

export function simpanKode(k: string): void {
  try {
    localStorage.setItem(KUNCI, k)
  } catch {
    /* penyimpanan tidak tersedia: kode hanya berlaku selama halaman terbuka */
  }
}
