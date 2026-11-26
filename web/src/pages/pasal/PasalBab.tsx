import { Fragment } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Icon } from '../../components/Icon.tsx'
import { useTitle } from '../../components/ui.tsx'
import { PdfLink } from '../../components/PdfLink.tsx'
import { cuplikPasal, type Pasal } from '../../pasal.ts'
import { usePasal } from '../../statePasal.tsx'

function Baris({ p, dasar }: { p: Pasal; dasar: string }) {
  return (
    <div className="r">
      <Link to={`${dasar}/pasal/${p.p}`} className="r-main">
        <span className="kode mono">Pasal {p.p}</span>
        <div className="r-t">
          <b className="uu-cuplik">{cuplikPasal(p, [])}</b>
        </div>
        <span className="pg">hlm {p.h}</span>
      </Link>
      <Link to={`${dasar}/pasal/${p.p}`} className="act" tabIndex={-1} aria-hidden="true">
        <Icon name="chev" />
      </Link>
    </div>
  )
}

/** Satu BAB: pasal-pasalnya dikelompokkan menurut bagian dan paragraf. */
export default function PasalBab() {
  const { d, per } = usePasal()
  const { id } = useParams()
  const bab = d.babById.get(id ?? '')
  useTitle(bab ? `BAB ${bab.id} ${bab.n} · ${per.judul}` : '')
  if (!bab) return <Navigate to={per.beranda} replace />

  const pasal = d.byBab.get(bab.id) ?? []
  const idx = d.bab.findIndex((b) => b.id === bab.id)
  const sebelum = d.bab[idx - 1]
  const sesudah = d.bab[idx + 1]

  return (
    <>
      <div className="page-head">
        <nav className="crumb" aria-label="Posisi">
          <Link to={per.beranda}>{per.singkat}</Link>
          <Icon name="chev" />
          <span className="cur">BAB {bab.id}</span>
        </nav>
        <h1>
          BAB {bab.id}: {bab.n}
        </h1>
        <p>
          {pasal.length} pasal · hlm {bab.h} di PDF ·{' '}
          <PdfLink peraturan={per.id} halaman={bab.h} className="link">
            Buka PDF
          </PdfLink>
        </p>
      </div>

      <div className="res">
        {pasal.map((p, i) => (
          <Fragment key={p.p}>
            {(i === 0 || p.bg !== pasal[i - 1].bg) && p.bg && <h3 className="uu-bagian">{p.bg}</h3>}
            <Baris p={p} dasar={per.beranda} />
          </Fragment>
        ))}
      </div>

      <div className="uu-sebelah">
        {sebelum ? (
          <Link to={`${per.beranda}/bab/${sebelum.id}`} className="btn ghost">
            <Icon name="chevl" />
            BAB {sebelum.id}
          </Link>
        ) : (
          <span />
        )}
        {sesudah && (
          <Link to={`${per.beranda}/bab/${sesudah.id}`} className="btn ghost">
            BAB {sesudah.id}
            <Icon name="chev" />
          </Link>
        )}
      </div>
    </>
  )
}
