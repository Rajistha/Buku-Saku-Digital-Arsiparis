import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon.tsx'
import { salin, useTitle, useToast } from '../components/ui.tsx'
import { judulDari, type Catatan } from '../catatan.ts'
import { bacaSatu, simpanCatatan } from '../catatanDb.ts'
import { buatPenyimpan, type Penyimpan } from '../penyimpan.ts'

const JEDA = 1000

/** hapus = simpan penanda (isi kosong) yang lebih baru, supaya penghapusan ikut ke perangkat lain */
async function tandaiHapus(id: string, dibuat?: number): Promise<Catatan> {
  const sekarang = Date.now()
  const t: Catatan = { id, isi: '', dibuat: dibuat ?? sekarang, diubah: sekarang, dihapus: true }
  await simpanCatatan(t)
  return t
}

type Props = { id: string; onSimpan: (c: Catatan) => void }

/** Editor satu catatan: simpan otomatis, bagikan, hapus. Dipasang dengan key=id, jadi satu salinan per catatan. */
export default function CatatanEditor({ id, onSimpan }: Props) {
  const nav = useNavigate()
  const { key } = useLocation()
  const toast = useToast()
  const [isi, setIsi] = useState('')
  const [siap, setSiap] = useState(false)
  const [status, setStatus] = useState<'diam' | 'menunggu' | 'menyimpan' | 'gagal'>('diam')
  const asli = useRef<Catatan | null>(null) // catatan yang sudah ada di penyimpanan (bila ada)
  const penyimpan = useRef<Penyimpan<Catatan> | null>(null)
  const sudahAda = useRef(false)
  const isiTerkini = useRef('')
  const kotak = useRef<HTMLTextAreaElement>(null)
  // panggilan balik disimpan di ref agar efek di bawah tidak dibuat ulang saat induk dirender
  const balik = useRef({ onSimpan })
  balik.current = { onSimpan }
  useTitle(judulDari(isi))

  useEffect(() => {
    const p = buatPenyimpan<Catatan>(async (c) => {
      await simpanCatatan(c)
      sudahAda.current = true
      balik.current.onSimpan(c)
    }, JEDA)
    penyimpan.current = p
    let batal = false
    bacaSatu(id).then(
      (c) => {
        if (batal) return
        const hidup = c && !c.dihapus ? c : undefined // catatan yang sudah dihapus dianggap tidak ada
        asli.current = hidup ?? null
        sudahAda.current = !!hidup
        isiTerkini.current = hidup?.isi ?? ''
        setIsi(isiTerkini.current)
        setSiap(true)
      },
      () => {
        if (batal) return
        setStatus('gagal') // penyimpanan tidak tersedia: tetap bisa mengetik
        setSiap(true)
      },
    )
    const simpanSekarang = () => void p.flush().then(() => setStatus(p.status()))
    const saatSembunyi = () => document.visibilityState === 'hidden' && simpanSekarang()
    document.addEventListener('visibilitychange', saatSembunyi)
    window.addEventListener('pagehide', simpanSekarang)
    return () => {
      batal = true
      document.removeEventListener('visibilitychange', saatSembunyi)
      window.removeEventListener('pagehide', simpanSekarang)
      if (isiTerkini.current.trim() === '') {
        // catatan yang dikosongkan dihapus; catatan baru yang kosong tidak pernah tersimpan
        p.batal()
        if (sudahAda.current) void tandaiHapus(id, asli.current?.dibuat).then((t) => balik.current.onSimpan(t), () => {})
      } else {
        void p.flush()
      }
    }
  }, [id])

  // textarea baru aktif setelah data dimuat, jadi fokus diberikan di sini (autoFocus tidak berlaku pada elemen disabled)
  useEffect(() => {
    if (siap) kotak.current?.focus()
  }, [siap])

  const ubah = (teks: string) => {
    setIsi(teks)
    isiTerkini.current = teks
    const p = penyimpan.current
    if (!p) return
    if (teks.trim() === '') {
      p.batal()
      setStatus('diam')
      return
    }
    const sekarang = Date.now()
    p.tunda({ id, isi: teks, dibuat: asli.current?.dibuat ?? sekarang, diubah: sekarang })
    setStatus('menunggu')
    // perbarui indikator setelah simpan selesai
    window.setTimeout(() => setStatus(p.status()), JEDA + 150)
  }

  // di HP editor berdiri sendiri; Kembali = ke daftar
  const kembali = () => (key !== 'default' ? nav(-1) : nav('/catatan', { replace: true }))

  const bagikan = async () => {
    if (isi.trim() === '') return toast('Catatan masih kosong')
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ text: isi })
        return
      } catch {
        return // dibatalkan pengguna
      }
    }
    toast((await salin(isi)) ? 'Catatan disalin' : 'Gagal menyalin')
  }

  const hapus = async () => {
    if (!window.confirm('Hapus catatan ini?')) return
    penyimpan.current?.batal()
    isiTerkini.current = '' // cegah penyimpanan ulang saat dilepas
    sudahAda.current = false
    try {
      onSimpan(await tandaiHapus(id, asli.current?.dibuat))
    } catch {
      toast('Gagal menghapus')
      return
    }
    nav('/catatan', { replace: true })
  }

  const label = { diam: '', menunggu: 'Menyimpan…', menyimpan: 'Menyimpan…', gagal: 'Tidak tersimpan' }[status]
  const tanda = status === 'diam' && isi.trim() !== '' ? 'Tersimpan' : label

  return (
    <div className="catatan-editor">
      <header className="catatan-ebar">
        <button type="button" className="btn ghost sm catatan-kembali" onClick={kembali}>
          <Icon name="chevl" />
          Kembali
        </button>
        <span className={'catatan-status' + (status === 'gagal' ? ' gagal' : '')} role="status" aria-live="polite">
          {tanda}
        </span>
        <button type="button" className="btn ghost sm" onClick={() => void bagikan()} aria-label="Bagikan catatan">
          <Icon name="share" />
        </button>
        <button type="button" className="btn ghost sm" onClick={() => void hapus()} aria-label="Hapus catatan">
          <Icon name="trash" />
        </button>
      </header>
      <textarea
        ref={kotak}
        className="catatan-teks"
        value={isi}
        onChange={(e) => ubah(e.target.value)}
        placeholder="Tulis catatan…"
        aria-label="Isi catatan"
        disabled={!siap}
      />
    </div>
  )
}
