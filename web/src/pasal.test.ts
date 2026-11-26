// Uji data dan pencarian peraturan berpasal terhadap data asli. Jalankan: npm test
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dasarKeamanan, dasarRetensi } from './dasarUu.ts'
import { buildPasal, cariPasal, type BerkasPasal, type PasalData } from './pasal.ts'

const muat = (id: string): PasalData => buildPasal(JSON.parse(readFileSync(new URL(`../public/data/${id}.json`, import.meta.url), 'utf8')) as BerkasPasal)
const uu = muat('uu-43-2009')
const pp = muat('pp-28-2012')
const perda = muat('perda-bali-7-2016')
const pergub = muat('pergub-79-2017')

let n = 0
const ok = (nama: string, fn: () => void) => {
  fn()
  n++
  console.log('  ✓', nama)
}
const urut = (jumlah: number) => Array.from({ length: jumlah }, (_, i) => i + 1)
const nomor = (d: PasalData) => d.pasal.map((p) => Number(p.p))

/** pemeriksaan umum untuk semua peraturan: pasal berurutan, berisi, ber-BAB, dan halamannya di dalam PDF */
function umum(nama: string, d: PasalData, jumlahPasal: number, jumlahBab: number, halamanMaks: number) {
  ok(`${nama}: ${jumlahPasal} pasal berurutan dalam ${jumlahBab} BAB`, () => {
    assert.equal(d.bab.length, jumlahBab)
    assert.deepEqual(nomor(d), urut(jumlahPasal))
  })
  ok(`${nama}: setiap pasal punya isi, BAB yang ada, dan halaman PDF yang masuk akal`, () => {
    for (const p of d.pasal) {
      assert.ok(p.t.length > 0, `Pasal ${p.p} kosong`)
      assert.ok(d.babById.has(p.b), `Pasal ${p.p} BAB ${p.b}`)
      assert.ok(p.h >= 2 && p.h <= p.he && p.he <= halamanMaks, `Pasal ${p.p} hlm ${p.h}-${p.he}`)
    }
  })
  ok(`${nama}: BAB berurutan dan tiap BAB punya pasal`, () => {
    for (const b of d.bab) assert.ok((d.byBab.get(b.id) ?? []).length > 0, `BAB ${b.id} kosong`)
    // nomor pasal tidak turun saat pindah BAB
    const idx = d.pasal.map((p) => d.bab.findIndex((b) => b.id === p.b))
    for (let i = 1; i < idx.length; i++) assert.ok(idx[i] >= idx[i - 1], `Pasal ${d.pasal[i].p} BAB mundur`)
  })
  ok(`${nama}: tidak ada sisa judul, kop, atau sambungan halaman di isi pasal`, () => {
    for (const p of d.pasal)
      for (const t of [...p.t, ...p.pj]) {
        assert.doesNotMatch(t, /^(Paragraf|Bagian) \d|^BAB [IVX]+$|PRESIDEN REPUBLIK|\. \. \.$/, `Pasal ${p.p}: ${t.slice(0, 60)}`)
      }
  })
}

// ---- UU 43/2009
umum('UU 43/2009', uu, 92, 11, 56)
ok('UU: pasal rujukan pintasan cocok dengan isinya', () => {
  assert.match(uu.byNo.get('44')!.t[0], /menutup akses/)
  assert.match(uu.byNo.get('51')!.t[0], /Pemusnahan arsip/)
  assert.match(uu.byNo.get('66')!.t[0], /25 \(dua puluh lima\) tahun/)
  assert.match(uu.byNo.get('56')!.t[0], /program arsip vital/)
  assert.equal(uu.byNo.get('81')!.b, 'IX')
  assert.equal(uu.byNo.get('88')!.b, 'IX')
  assert.match(uu.byNo.get('48')!.t[0], /wajib memiliki JRA/)
})
ok('UU: judul paragraf tidak ikut masuk isi pasal', () => {
  assert.match(uu.byNo.get('41')!.bg, /Paragraf 1: Penciptaan/)
  assert.match(uu.byNo.get('56')!.bg, /Paragraf 4: Arsip Vital/)
})

// ---- PP 28/2012
umum('PP 28/2012', pp, 167, 8, 84)
ok('PP: pasal rujukan pintasan cocok dengan isinya', () => {
  assert.match(pp.byNo.get('65')!.t.join(' '), /Pemusnahan arsip.*dilakukan terhadap arsip yang/)
  assert.match(pp.byNo.get('57')!.t.join(' '), /Pemindahan arsip inaktif/)
  assert.match(pp.byNo.get('60')!.t.join(' '), /di bawah 10 \(sepuluh\) tahun/)
  assert.match(pp.byNo.get('53')!.t[0], /wajib memiliki JRA/)
  assert.match(pp.byNo.get('49')!.t[0], /Alih media arsip/)
  assert.match(pp.byNo.get('79')!.t[0], /Penyerahan arsip statis/)
  assert.match(pp.byNo.get('50')!.t[0], /program arsip vital/)
  assert.match(pp.byNo.get('127')!.t[0], /Unit kearsipan/)
  assert.equal(pp.byNo.get('167')!.b, 'VIII')
  assert.equal(pp.byNo.get('5')!.b, 'I')
  assert.equal(pp.byNo.get('109')!.b, 'V')
})
ok('PP: judul BAB dan penjelasan terbaca benar', () => {
  assert.equal(pp.babById.get('V')!.n, 'SIKN dan JIKN')
  assert.match(pp.byNo.get('59')!.pj.join(' '), /unit depot/)
  assert.match(pp.byNo.get('54')!.pj.join(' '), /akumulasi retensi aktif dan retensi inaktif/)
  assert.ok(pp.pasal.filter((p) => p.pj.length).length > 50)
  assert.match(pp.byNo.get('44')!.bg, /Paragraf 3: Penggunaan|Paragraf 4|Pemeliharaan|Penggunaan/)
})

// ---- Perda Bali 7/2016
umum('Perda Bali 7/2016', perda, 59, 7, 25)
ok('Perda: pasal rujukan pintasan cocok dengan isinya', () => {
  assert.match(perda.byNo.get('17')!.t.join(' '), /retensi/)
  assert.match(perda.byNo.get('18')!.t.join(' '), /tidak memiliki nilai guna/)
  assert.match(perda.byNo.get('20')!.t[0], /paling sedikit 10 \(sepuluh\) tahun/)
  assert.match(perda.byNo.get('40')!.t[0], /Penyusutan Arsip/)
  assert.match(perda.byNo.get('41')!.t[0], /wajib menyerahkan/)
  assert.match(perda.byNo.get('51')!.t.join(' '), /25 \(dua puluh lima\) tahun/)
  assert.equal(perda.byNo.get('54')!.b, 'IV')
  assert.equal(perda.byNo.get('57')!.b, 'VI')
  assert.match(perda.byNo.get('57')!.t[0], /pidana kurungan paling lama 3 \(tiga\) bulan/)
})
ok('Perda: huruf renggang pada teks PDF sudah dirapikan', () => {
  assert.match(perda.byNo.get('57')!.t[0], /melanggar ketentuan sebagaimana dimaksud/)
  assert.match(perda.byNo.get('9')!.pj.join(' '), /tunjangan profesi/)
  for (const p of perda.pasal) for (const t of [...p.t, ...p.pj]) assert.doesNotMatch(t, /\b\w \w \w \w/)
})
ok('Perda: penutup tidak ikut masuk Pasal 59', () => {
  assert.deepEqual(perda.byNo.get('59')!.t, ['Peraturan Daerah ini mulai berlaku pada tanggal diundangkan.'])
  assert.match(perda.byNo.get('16')!.pj.join(' '), /filologi/)
})

// ---- Pergub Bali 79/2017
umum('Pergub Bali 79/2017', pergub, 12, 5, 6)
ok('Pergub 79: tanpa penjelasan, lampiran menunjuk halaman PDF yang ada', () => {
  assert.equal(pergub.halaman.penjelasan, 0)
  assert.ok(pergub.pasal.every((p) => p.pj.length === 0))
  assert.ok((pergub.lampiran ?? []).length >= 6)
  for (const l of pergub.lampiran ?? []) assert.ok(l.h >= 7 && l.h <= pergub.halaman.akhir, l.n)
})
ok('Pergub 79: pasal rujukan pintasan cocok dengan isinya', () => {
  assert.match(pergub.byNo.get('4')!.t[0], /Pemindahan Arsip Inaktif/)
  assert.match(pergub.byNo.get('6')!.t.join(' '), /tidak memiliki nilai guna/)
  assert.match(pergub.byNo.get('7')!.t[0], /Prosedur pemusnahan arsip/)
  assert.match(pergub.byNo.get('9')!.t[0], /Penyerahan Arsip Statis/)
  assert.equal(pergub.byNo.get('12')!.b, 'V')
})

// ---- pencarian
ok('cari nomor: "44" dan "pasal 44" menaruh Pasal 44 paling atas; nomor tiga angka', () => {
  assert.equal(cariPasal(uu, '44').items[0].p, '44')
  assert.equal(cariPasal(uu, 'Pasal 44').items[0].p, '44')
  assert.equal(cariPasal(uu, '4').items[0].p, '4')
  assert.equal(cariPasal(pp, '127').items[0].p, '127')
  assert.equal(cariPasal(pp, 'pasal 167').items[0].p, '167')
  assert.equal(cariPasal(pp, '16').items.slice(0, 2).map((p) => p.p).join(), '16,160')
})
ok('cari kata: isi pasal didahulukan dari penjelasan', () => {
  const r = cariPasal(uu, 'pemusnahan')
  assert.ok(r.items.length > 3)
  assert.ok(r.items.some((p) => p.p === '51'))
  // definisi JRA ada di Pasal 1; Pasal 48 hanya menyebut singkatannya
  assert.equal(cariPasal(uu, 'jadwal retensi').items[0].p, '1')
  assert.equal(cariPasal(uu, 'JRA').items.some((p) => p.p === '48'), true)
})
ok('cari kata di peraturan lain', () => {
  assert.ok(cariPasal(pp, 'pemusnahan').items.some((p) => p.p === '65'))
  assert.ok(cariPasal(perda, 'sanksi administratif').items.some((p) => p.p === '54'))
  assert.ok(cariPasal(pergub, 'panitia penilai').items.some((p) => p.p === '7'))
})
ok('cari kata tanpa hasil dan kueri kosong', () => {
  assert.equal(cariPasal(uu, 'zzzzqq').items.length, 0)
  assert.equal(cariPasal(pp, '  ').items.length, 0)
})

ok('dasar hukum dari Pergub 64/2023 menunjuk pasal UU yang ada dan sesuai', () => {
  const semua = [
    ...dasarKeamanan({ s: 'T', a: 't' }),
    ...dasarKeamanan({ s: 'B', a: 'b' }),
    ...dasarRetensi({ ra: '1 Tahun', ri: '1 Tahun', rk: 'Musnah' }),
    ...dasarRetensi({ ra: '2 Tahun', ri: '3 Tahun', rk: 'Permanen' }),
    ...dasarRetensi({ rk: 'Musnah, Kecuali Notula' }),
  ]
  for (const x of semua) assert.ok(uu.byNo.has(x.pasal), `Pasal ${x.pasal} tidak ada`)
  assert.deepEqual(dasarKeamanan({ s: 'B', a: 'b' }).map((x) => x.pasal), ['40'])
  assert.deepEqual(dasarKeamanan({ s: 'T', a: 't' }).map((x) => x.pasal), ['40', '44'])
  assert.deepEqual(dasarRetensi({ rk: 'Musnah', ra: '1 Tahun' }).map((x) => x.pasal), ['48', '51'])
  assert.deepEqual(dasarRetensi({ rk: 'Permanen', ra: '1 Tahun' }).map((x) => x.pasal), ['48', '53'])
  assert.deepEqual(dasarKeamanan(undefined), [])
  assert.match(uu.byNo.get('53')!.t.join(' '), /dipermanenkan/)
})

console.log(`\n${n} uji peraturan berpasal lulus`)
