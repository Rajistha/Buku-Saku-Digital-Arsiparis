import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../components/Icon.tsx'
import { salin, useTitle, useToast } from '../components/ui.tsx'
import { cuplikanDari, gabungCatatan, idBaru, judulDari, urutkan, type Catatan as TCatatan } from '../catatan.ts'
import { bacaSemua, mintaPenyimpananTetap, simpanBanyak } from '../catatanDb.ts'
import { ambilKode, buatKode, rapikanKode, simpanKode, tampilKode } from '../kode.ts'
import { buatPenyimpan } from '../penyimpan.ts'
import { tutupSplash } from '../splash.ts'
import { sinkronkan } from '../sinkron.ts'
import CatatanEditor from './CatatanEditor.tsx'

type StatusSinkron = 'belum' | 'berjalan' | 'ok' | 'offline' | 'gagal'

/**
 * Catatan: daftar di kiri, editor di kanan (layar lebar). Di HP hanya satu yang tampil:
 * daftar di /catatan, editor di /catatan/:id. Disimpan di perangkat dan disalin ke server lewat kode pemulihan.
 */
export default function Catatan() {
  useTitle('Catatan')
  useEffect(() => tutupSplash(), [])
  const { id } = useParams()
  const nav = useNavigate()
  const loc = useLocation()
  const toast = useToast()
  const [semua, setSemua] = useState<TCatatan[] | null>(null)
  const [galat, setGalat] = useState('')
  const [status, setStatus] = useState<StatusSinkron>('belum')
  const [alasan, setAlasan] = useState('')
  const [kode, setKode] = useState(() => {
    const k = ambilKode() ?? buatKode()
    simpanKode(k)
    return k
  })
  const [kodeLain, setKodeLain] = useState('')
  // terbuka sampai pengguna menutupnya sekali, supaya kode tidak terlewat saat pertama memakai
  const [kodeTerbuka, setKodeTerbuka] = useState(() => {
    try {
      return localStorage.getItem('bsd.kodeDilihat') !== '1'
    } catch {
      return true
    }
  })
  const aturKodeTerbuka = (buka: boolean) => {
    setKodeTerbuka(buka)
    if (buka) return
    try {
      localStorage.setItem('bsd.kodeDilihat', '1')
    } catch {
      /* abaikan */
    }
  }
  const idBaruRef = useRef(idBaru())
  // halaman asal (dikirim lewat state tautan), supaya Kembali membawa pengguna ke tempat ia datang
  const asal = useRef((loc.state as { dari?: string } | null)?.dari ?? '/')

  const kodeRef = useRef(kode)
  kodeRef.current = kode
  const jalan = useRef(false)
  const ulang = useRef(false)

  const sinkronSekarang = useCallback(async () => {
    if (jalan.current) {
      ulang.current = true
      return
    }
    jalan.current = true
    setStatus('berjalan')
    try {
      do {
        ulang.current = false
        const hasil = await sinkronkan(kodeRef.current, await bacaSemua())
        // baca lagi: pengguna mungkin mengetik selagi menunggu server; yang lebih baru tidak boleh tertimpa
        const kini = await bacaSemua()
        const akhir = gabungCatatan(kini, hasil)
        const baru = akhir.filter((c) => {
          const k = kini.find((x) => x.id === c.id)
          return !k || c.diubah > k.diubah
        })
        if (baru.length) await simpanBanyak(baru)
        setSemua(akhir)
      } while (ulang.current)
      setStatus('ok')
    } catch (e) {
      setAlasan(e instanceof Error ? e.message : '')
      setStatus(navigator.onLine ? 'gagal' : 'offline')
    } finally {
      jalan.current = false
    }
  }, [])

  // sinkronisasi tertunda 3 detik setelah catatan disimpan, agar tidak dikirim per ketukan
  const [penyinkron] = useState(() => buatPenyimpan<true>(() => sinkronSekarang(), 3000))

  useEffect(() => {
    void mintaPenyimpananTetap()
    bacaSemua().then(
      (l) => {
        setSemua((s) => gabungCatatan(s ?? [], l))
        void sinkronSekarang()
      },
      (e: Error) => setGalat(e.message),
    )
    const saatOnline = () => void sinkronSekarang()
    window.addEventListener('online', saatOnline)
    return () => {
      window.removeEventListener('online', saatOnline)
      void penyinkron.flush()
    }
  }, [sinkronSekarang, penyinkron])

  const saatSimpan = useCallback(
    (c: TCatatan) => {
      setSemua((d) => [c, ...(d ?? []).filter((x) => x.id !== c.id)])
      penyinkron.tunda(true)
    },
    [penyinkron],
  )

  const pakaiKodeLain = () => {
    const k = rapikanKode(kodeLain)
    if (!k) return toast('Kode tidak valid')
    if (k === kode) return toast('Itu kode perangkat ini')
    if (!window.confirm('Catatan di perangkat ini akan digabung dengan catatan dari kode tersebut. Lanjutkan?')) return
    simpanKode(k)
    kodeRef.current = k
    setKode(k)
    setKodeLain('')
    void sinkronSekarang()
  }

  const tampil = semua ? urutkan(semua.filter((c) => !c.dihapus)) : []
  // di layar lebar, memilih catatan lain mengganti entri riwayat, bukan menumpuknya
  const ganti = !!id
  // banner hanya untuk masalah; saat berjalan normal tidak ada yang perlu dilaporkan
  const masalah = status === 'gagal' ? `Sinkronisasi gagal. Catatan tetap aman di perangkat ini. ${alasan}` : status === 'offline' ? 'Sedang offline. Catatan tersimpan di perangkat dan disinkronkan nanti.' : ''

  return (
    <main className={'catatan' + (id ? ' ada-id' : '')} id="isi">
      <header className="catatan-bar">
        <button type="button" className="btn ghost sm" onClick={() => nav(asal.current)}>
          <Icon name="chevl" />
          Kembali
        </button>
        <h1>Catatan</h1>
      </header>

      <div className="catatan-badan">
        <section className="catatan-kiri" aria-label="Daftar catatan">
          <Link to={`/catatan/${idBaruRef.current}`} replace={ganti} className="btn primary catatan-baru" onClick={() => (idBaruRef.current = idBaru())}>
            <Icon name="plus" />
            Catatan baru
          </Link>

          {masalah && (
            <p className={'catatan-info' + (status === 'gagal' ? ' gagal' : '')} role="status">
              <Icon name="alert" />
              {masalah}
            </p>
          )}

          <details className="catatan-kode" open={kodeTerbuka} onToggle={(e) => aturKodeTerbuka(e.currentTarget.open)}>
            <summary>Simpan kode pemulihan agar catatan tidak hilang</summary>
            <p>
              Catatan juga disimpan di server, dan kode inilah kuncinya. Jika data browser terhapus atau Anda berganti perangkat, masukkan kode ini untuk mengambil catatan kembali. Jangan bagikan kode ke orang lain: siapa pun yang tahu kodenya bisa membaca catatan Anda.
            </p>
            <div className="catatan-kode-isi">
              <code>{tampilKode(kode)}</code>
              <button type="button" className="btn ghost sm" onClick={async () => toast((await salin(kode)) ? 'Kode disalin' : 'Gagal menyalin')}>
                <Icon name="copy" />
                Salin
              </button>
            </div>
            <label className="catatan-kode-lain">
              <span>Punya kode dari perangkat lain?</span>
              <input value={kodeLain} onChange={(e) => setKodeLain(e.target.value)} placeholder="ABCD-EFGH-…" aria-label="Kode dari perangkat lain" autoCapitalize="characters" spellCheck={false} />
            </label>
            <button type="button" className="btn ghost sm" onClick={pakaiKodeLain} disabled={!kodeLain.trim()}>
              Pakai kode ini
            </button>
          </details>

          {galat && <p className="catatan-galat" role="alert">{galat}</p>}

          <div className="catatan-baris">
            <span>{semua ? `${tampil.length} catatan` : ''}</span>
          </div>

          {semua && !tampil.length && !galat && (
            <div className="catatan-kosong">
              <span>
                <Icon name="note" />
              </span>
              <b>Belum ada catatan</b>
              <small>Ketuk tombol + untuk mulai menulis. Catatan tersimpan otomatis.</small>
            </div>
          )}

          <ul className="catatan-daftar">
            {tampil.map((c) => (
              <li key={c.id}>
                <Link to={`/catatan/${c.id}`} replace={ganti} className={'card catatan-item' + (c.id === id ? ' aktif' : '')}>
                  <b>{judulDari(c.isi)}</b>
                  {cuplikanDari(c.isi) && <span>{cuplikanDari(c.isi)}</span>}
                  <small>{new Date(c.diubah).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</small>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="catatan-kanan" aria-label="Editor catatan">
          {id ? (
            <CatatanEditor key={id} id={id} onSimpan={saatSimpan} />
          ) : (
            <div className="catatan-pilih">
              <span>
                <Icon name="note" />
              </span>
              <b>Pilih catatan untuk dibaca</b>
              <small>Atau mulai menulis catatan baru. Tersimpan otomatis.</small>
            </div>
          )}
        </section>
      </div>

      <Link to={`/catatan/${idBaruRef.current}`} className="catatan-fab" aria-label="Catatan baru" onClick={() => (idBaruRef.current = idBaru())}>
        <Icon name="plus" />
      </Link>
    </main>
  )
}
