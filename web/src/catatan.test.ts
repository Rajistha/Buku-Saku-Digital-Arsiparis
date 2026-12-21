// Uji logika catatan. Jalankan: npm test
import assert from 'node:assert/strict'
import { cuplikanDari, gabungCatatan, judulDari, urutkan, type Catatan } from './catatan.ts'

const c = (id: string, isi: string, diubah: number, dibuat = 1): Catatan => ({ id, isi, dibuat, diubah })
const ok = (nama: string, fn: () => void) => {
  fn()
  console.log('  ✓', nama)
}

ok('judulDari memakai baris pertama yang tidak kosong', () => {
  assert.equal(judulDari('\n\n Halo\nisi'), 'Halo')
  assert.equal(judulDari('   '), 'Tanpa judul')
  assert.equal(judulDari('x'.repeat(200)).length, 80)
})

ok('cuplikanDari = isi setelah judul, spasi dirapatkan, maksimal 120', () => {
  assert.equal(cuplikanDari('Judul\nbaris   dua\n\nbaris tiga'), 'baris dua baris tiga')
  assert.equal(cuplikanDari('satu baris saja'), '')
  assert.ok(cuplikanDari('J\n' + 'a'.repeat(300000)).length <= 120)
})

ok('urutkan: terbaru dulu, tidak mengubah masukan', () => {
  const d = [c('a', 'a', 1), c('b', 'b', 3), c('c', 'c', 2)]
  assert.deepEqual(urutkan(d).map((x) => x.id), ['b', 'c', 'a'])
  assert.deepEqual(d.map((x) => x.id), ['a', 'b', 'c'])
})

ok('gabungCatatan: yang lebih baru menang, tanpa ganda', () => {
  const ada = [c('a', 'lama', 5), c('b', 'b', 5)]
  const masuk = [c('a', 'baru', 9), c('b', 'versi lain', 5), c('z', 'z', 1)]
  const h = gabungCatatan(ada, masuk)
  assert.equal(h.length, 3)
  assert.equal(h.find((x) => x.id === 'a')?.isi, 'baru')
  assert.equal(h.find((x) => x.id === 'b')?.isi, 'b', 'sama besar: yang ada menang')
  assert.equal(gabungCatatan(ada, [c('a', 'tua', 2)]).find((x) => x.id === 'a')?.isi, 'lama')
})
