// Uji penunda simpan. Jalankan: npm test
import assert from 'node:assert/strict'
import { buatPenyimpan } from './penyimpan.ts'

const tunggu = (ms: number) => new Promise((r) => setTimeout(r, ms))
const ok = async (nama: string, fn: () => Promise<void>) => {
  await fn()
  console.log('  ✓', nama)
}

await ok('tiga tunda beruntun → simpan sekali dengan nilai terakhir', async () => {
  const dipanggil: number[] = []
  const p = buatPenyimpan(async (n: number) => void dipanggil.push(n), 20)
  p.tunda(1)
  p.tunda(2)
  p.tunda(3)
  assert.equal(p.status(), 'menunggu')
  await tunggu(60)
  assert.deepEqual(dipanggil, [3])
  assert.equal(p.status(), 'diam')
})

await ok('flush menyimpan segera dan tidak menyimpan dua kali', async () => {
  const dipanggil: number[] = []
  const p = buatPenyimpan(async (n: number) => void dipanggil.push(n), 20)
  p.tunda(1)
  await p.flush()
  assert.deepEqual(dipanggil, [1])
  await tunggu(60)
  assert.deepEqual(dipanggil, [1])
})

await ok('batal membuang nilai tertunda', async () => {
  const dipanggil: number[] = []
  const p = buatPenyimpan(async (n: number) => void dipanggil.push(n), 20)
  p.tunda(1)
  p.batal()
  await tunggu(60)
  assert.deepEqual(dipanggil, [])
})

await ok('simpan menolak → status gagal, flush tidak melempar', async () => {
  const p = buatPenyimpan(async (_: number) => {
    throw new Error('x')
  }, 20)
  p.tunda(1)
  await p.flush()
  assert.equal(p.status(), 'gagal')
})

await ok('flush tanpa nilai tertunda tidak memanggil simpan', async () => {
  let n = 0
  const p = buatPenyimpan(async (_: number) => void n++, 20)
  await p.flush()
  assert.equal(n, 0)
})
