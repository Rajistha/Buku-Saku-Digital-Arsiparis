import { Link } from 'react-router-dom'
import { useTitle } from '../../components/ui.tsx'
import { PdfLink } from '../../components/PdfLink.tsx'
import { usePasal } from '../../statePasal.tsx'
import { LampiranDaftar } from './PasalHome.tsx'

/** Daftar isi: semua BAB dan pasalnya dalam satu halaman. */
export default function PasalDaftar() {
  const { d, per, cfg } = usePasal()
  useTitle(`Daftar Isi · ${per.judul}`)

  return (
    <>
      <div className="page-head">
        <h1>Daftar Isi</h1>
        <p>
          {cfg.resmi}. Ketuk nomor pasal untuk membaca isinya.
          {d.halaman.penjelasan > 0 && (
            <>
              {' '}
              <PdfLink peraturan={per.id} halaman={d.halaman.penjelasan} className="link">
                Penjelasan umum (PDF hlm {d.halaman.penjelasan})
              </PdfLink>
            </>
          )}
        </p>
      </div>

      <div className="uu-daftar">
        {d.bab.map((b) => (
          <section key={b.id} className="card uu-bab" aria-labelledby={`bab-${b.id}`}>
            <h2 id={`bab-${b.id}`}>
              <Link to={`${per.beranda}/bab/${b.id}`}>
                <span className="mono">BAB {b.id}</span> {b.n}
              </Link>
            </h2>
            <div className="uu-chips">
              {(d.byBab.get(b.id) ?? []).map((p) => (
                <Link key={p.p} to={`${per.beranda}/pasal/${p.p}`} className="chip">
                  {p.p}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      <LampiranDaftar />
    </>
  )
}
