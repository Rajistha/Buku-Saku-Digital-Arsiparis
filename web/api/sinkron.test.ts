// Uji logika fungsi server. Jalankan: npm test
import assert from 'node:assert/strict'
import { gabungServer, hashKode, periksaMasukan } from './sinkron.ts'

const c = (id: string, isi: string, diubah: number, dihapus?: boolean) => ({ id, isi, dibuat: 1, diubah, ...(dihapus ? { dihapus } : {}) })
const KODE = 'A'.repeat(26)
const ok = async (nama: string, fn: () => void | Promise<void>) => {
  await fn()
  console.log('  ✓', nama)
}

await ok('periksaMasukan menerima bentuk yang benar dan merapikan kode', () => {
  const r = periksaMasukan({ kode: (KODE.match(/.{1,4}/g) ?? []).join('-').toLowerCase(), catatan: [c('x', 'isi', 1)] })
  assert.ok(typeof r === 'object' && r.kode === KODE)
})

await ok('periksaMasukan menolak bentuk salah', () => {
  assert.equal(typeof periksaMasukan(null), 'string')
  assert.equal(typeof periksaMasukan({ kode: 'pendek', catatan: [] }), 'string')
  assert.equal(typeof periksaMasukan({ kode: KODE, catatan: 'x' }), 'string')
  assert.equal(typeof periksaMasukan({ kode: KODE, catatan: [{ id: 1 }] }), 'string')
  assert.equal(typeof periksaMasukan({ kode: KODE, catatan: [c('a b', 'x', 1)] }), 'string', 'id dengan spasi')
  assert.equal(typeof periksaMasukan({ kode: KODE, catatan: [c('a', 'x'.repeat(100001), 1)] }), 'string', 'isi terlalu panjang')
  assert.equal(typeof periksaMasukan({ kode: KODE, catatan: Array.from({ length: 501 }, (_, i) => c('n' + i, 'x', 1)) }), 'string', 'terlalu banyak')
})

await ok('catatan yang dihapus (penanda) dikosongkan isinya', () => {
  const r = periksaMasukan({ kode: KODE, catatan: [c('a', 'rahasia', 5, true)] })
  assert.ok(typeof r === 'object' && r.catatan[0].isi === '')
})

await ok('gabungServer: yang lebih baru menang, penghapusan ikut', () => {
  const ada = [c('a', 'lama', 5), c('b', 'b', 5), c('d', 'hapus-nanti', 5)]
  const masuk = [c('a', 'baru', 9), c('b', 'tua', 2), c('z', 'z', 1), c('d', '', 8, true)]
  const { hasil, ubah } = gabungServer(ada, masuk)
  assert.equal(hasil.find((x) => x.id === 'a')?.isi, 'baru')
  assert.equal(hasil.find((x) => x.id === 'b')?.isi, 'b')
  assert.equal(hasil.find((x) => x.id === 'd')?.dihapus, true)
  assert.equal(hasil.length, 4)
  assert.deepEqual(ubah.map((x) => x.id).sort(), ['a', 'd', 'z'], 'hanya yang berubah ditulis ke server')
})

await ok('hashKode stabil, 64 hex, dan berbeda antar kode', async () => {
  const a = await hashKode(KODE)
  assert.match(a, /^[0-9a-f]{64}$/)
  assert.equal(a, await hashKode(KODE))
  assert.notEqual(a, await hashKode('B'.repeat(26)))
})
