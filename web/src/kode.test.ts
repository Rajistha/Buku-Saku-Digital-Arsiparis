// Uji kode pemulihan. Jalankan: npm test
import assert from 'node:assert/strict'
import { buatKode, rapikanKode, tampilKode } from './kode.ts'

const ok = (nama: string, fn: () => void) => {
  fn()
  console.log('  ✓', nama)
}

ok('buatKode: 26 karakter dari abjad base32, tidak sama tiap kali', () => {
  const a = buatKode()
  assert.match(a, /^[A-Z2-7]{26}$/)
  assert.notEqual(a, buatKode())
})

ok('tampilKode dan rapikanKode bolak-balik', () => {
  const k = buatKode()
  assert.equal(rapikanKode(tampilKode(k)), k)
  assert.equal(rapikanKode(' ' + tampilKode(k).toLowerCase() + ' '), k)
})

ok('rapikanKode menolak kode yang salah', () => {
  assert.equal(rapikanKode(''), null)
  assert.equal(rapikanKode('ABC'), null)
  assert.equal(rapikanKode('1'.repeat(26)), null) // 1 tidak ada di abjad base32
})
