/** Penunda simpan: menyimpan nilai terakhir setelah `jeda` ms tanpa perubahan, atau segera lewat flush(). */
export type Penyimpan<T> = {
  tunda(nilai: T): void
  flush(): Promise<void>
  batal(): void
  status(): 'diam' | 'menunggu' | 'menyimpan' | 'gagal'
}

export function buatPenyimpan<T>(simpan: (nilai: T) => Promise<void>, jeda: number): Penyimpan<T> {
  let pewaktu: ReturnType<typeof setTimeout> | undefined
  let tertunda: { nilai: T } | null = null
  let sedang = 0
  let gagal = false

  async function jalankan(): Promise<void> {
    clearTimeout(pewaktu)
    pewaktu = undefined
    if (!tertunda) return
    const { nilai } = tertunda
    tertunda = null
    sedang++
    try {
      await simpan(nilai)
      gagal = false
    } catch {
      gagal = true
    } finally {
      sedang--
    }
  }

  return {
    tunda(nilai) {
      tertunda = { nilai }
      clearTimeout(pewaktu)
      pewaktu = setTimeout(() => void jalankan(), jeda)
    },
    flush: jalankan,
    batal() {
      clearTimeout(pewaktu)
      pewaktu = undefined
      tertunda = null
    },
    status() {
      if (tertunda) return 'menunggu'
      if (sedang > 0) return 'menyimpan'
      return gagal ? 'gagal' : 'diam'
    },
  }
}
