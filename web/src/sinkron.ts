/** Klien sinkronisasi: kirim catatan perangkat ke /api/sinkron, terima gabungannya. */
import type { Catatan } from './catatan.ts'

export async function sinkronkan(kode: string, lokal: Catatan[]): Promise<Catatan[]> {
  const r = await fetch('/api/sinkron', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kode, catatan: lokal }),
  })
  const data = (await r.json().catch(() => null)) as { catatan?: Catatan[]; galat?: string } | null
  if (!r.ok || !Array.isArray(data?.catatan)) throw new Error(data?.galat ?? 'Sinkronisasi gagal.')
  return data.catatan
}
