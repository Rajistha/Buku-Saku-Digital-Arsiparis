/**
 * Fungsi server Vercel: POST /api/sinkron
 * Menggabungkan catatan perangkat dengan salinannya di Upstash Redis dan mengembalikan hasil gabungan.
 * Kunci di Redis = hash dari kode pemulihan, jadi server tidak menyimpan kode aslinya.
 */
export type Catatan = { id: string; isi: string; dibuat: number; diubah: number; dihapus?: boolean }

const BATAS = { catatan: 500, isi: 100_000, badan: 4_000_000 }
const KODE = /^[A-Z2-7]{26}$/
const ID = /^[\w-]{1,64}$/

/** validasi isi permintaan; mengembalikan pesan galat (string) atau data yang sudah bersih */
export function periksaMasukan(v: unknown): { kode: string; catatan: Catatan[] } | string {
  if (typeof v !== 'object' || v === null) return 'Permintaan tidak valid.'
  const o = v as { kode?: unknown; catatan?: unknown }
  const kode = typeof o.kode === 'string' ? o.kode.replace(/[\s-]/g, '').toUpperCase() : ''
  if (!KODE.test(kode)) return 'Kode pemulihan tidak valid.'
  if (!Array.isArray(o.catatan)) return 'Daftar catatan tidak valid.'
  if (o.catatan.length > BATAS.catatan) return `Maksimal ${BATAS.catatan} catatan.`
  const catatan: Catatan[] = []
  for (const x of o.catatan as Partial<Catatan>[]) {
    if (!x || typeof x.id !== 'string' || !ID.test(x.id) || typeof x.isi !== 'string' || x.isi.length > BATAS.isi) return 'Ada catatan yang tidak valid.'
    if (!Number.isFinite(x.dibuat) || !Number.isFinite(x.diubah)) return 'Ada catatan yang tidak valid.'
    const dihapus = x.dihapus === true
    catatan.push({ id: x.id, isi: dihapus ? '' : x.isi, dibuat: x.dibuat as number, diubah: x.diubah as number, ...(dihapus ? { dihapus } : {}) })
  }
  return { kode, catatan }
}

/** `diubah` lebih besar menang; sama besar: yang di server menang. `ubah` = yang perlu ditulis ke server. */
export function gabungServer(ada: Catatan[], masuk: Catatan[]): { hasil: Catatan[]; ubah: Catatan[] } {
  const peta = new Map(ada.map((c) => [c.id, c]))
  const ubah: Catatan[] = []
  for (const c of masuk) {
    const lama = peta.get(c.id)
    if (!lama || c.diubah > lama.diubah) {
      peta.set(c.id, c)
      ubah.push(c)
    }
  }
  return { hasil: [...peta.values()], ubah }
}

export async function hashKode(kode: string): Promise<string> {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(kode))
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('')
}

async function redis(perintah: unknown[][]): Promise<unknown[]> {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new Error('Penyimpanan server belum diatur.')
  const r = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(perintah),
  })
  if (!r.ok) throw new Error('Penyimpanan server gagal dihubungi.')
  const hasil = (await r.json()) as { result?: unknown; error?: string }[]
  return hasil.map((h) => {
    if (h.error) throw new Error('Penyimpanan server menolak perintah.')
    return h.result
  })
}

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

export async function POST(request: Request): Promise<Response> {
  try {
    const teks = await request.text()
    if (teks.length > BATAS.badan) return json({ galat: 'Data terlalu besar.' }, 413)
    let badan: unknown
    try {
      badan = JSON.parse(teks)
    } catch {
      return json({ galat: 'Permintaan tidak valid.' }, 400)
    }
    const m = periksaMasukan(badan)
    if (typeof m === 'string') return json({ galat: m }, 400)

    const kunci = `catatan:${await hashKode(m.kode)}`
    const [semua] = await redis([['HGETALL', kunci]])
    const ada: Catatan[] = []
    if (Array.isArray(semua)) {
      for (let i = 1; i < semua.length; i += 2) {
        try {
          ada.push(JSON.parse(String(semua[i])) as Catatan)
        } catch {
          /* entri rusak: lewati */
        }
      }
    }
    const { hasil, ubah } = gabungServer(ada, m.catatan)
    if (ubah.length) await redis([['HSET', kunci, ...ubah.flatMap((c) => [c.id, JSON.stringify(c)])]])
    return json({ catatan: hasil })
  } catch (e) {
    return json({ galat: e instanceof Error ? e.message : 'Terjadi kesalahan.' }, 500)
  }
}
