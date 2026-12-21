/** Klien sinkronisasi: kirim catatan perangkat ke /api/sinkron, terima gabungannya. */
import type { Catatan } from './catatan.ts'

const BATAS_WAKTU = 15_000

export async function sinkronkan(kode: string, lokal: Catatan[]): Promise<Catatan[]> {
  const ac = new AbortController()
  const pewaktu = setTimeout(() => ac.abort(), BATAS_WAKTU)
  try {
    const r = await fetch('/api/sinkron', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kode, catatan: lokal }),
      signal: ac.signal,
    })
    // Vite (npm run dev) membalas alamat yang tidak ada dengan index.html berstatus 200, jadi jenis isinya yang diperiksa
    if (r.status === 404 || !(r.headers.get('content-type') ?? '').includes('application/json')) {
      throw new Error('Fungsi server tidak ditemukan. Buka versi yang sudah dideploy di Vercel, atau jalankan lewat "vercel dev".')
    }
    const data = (await r.json().catch(() => null)) as { catatan?: Catatan[]; galat?: string } | null
    if (!r.ok || !Array.isArray(data?.catatan)) throw new Error(data?.galat ?? 'Sinkronisasi gagal.')
    return data.catatan
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw new Error('Server tidak menjawab (lebih dari 15 detik).')
    throw e
  } finally {
    clearTimeout(pewaktu)
  }
}
