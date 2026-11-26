import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon.tsx'
import { useTitle } from '../../components/ui.tsx'
import { usePasal } from '../../statePasal.tsx'

/** Lampiran yang hanya berupa PDF: tiap butir membuka halaman yang bersangkutan. */
export function LampiranDaftar() {
  const { d, per } = usePasal()
  if (!d.lampiran?.length) return null
  return (
    <section className="sec" aria-labelledby="h-lamp">
      <div className="section-h">
        <h2 id="h-lamp">Lampiran (PDF)</h2>
      </div>
      <div className="recent">
        {d.lampiran.map((l) => (
          <Link key={l.h} to={`/pdf/${per.id}/${l.h}`} className="card rcard">
            <div>
              <b>{l.n}</b>
              <small className="rket">PDF hlm {l.h}</small>
            </div>
            <Icon name="file" />
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function PasalHome() {
  const { d, per, cfg } = usePasal()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  useTitle(per.judul)

  const cari = (v: string) => {
    const t = v.trim()
    nav(t ? `${per.beranda}/cari?q=${encodeURIComponent(t)}` : `${per.beranda}/cari`)
  }
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    cari(q)
  }

  return (
    <>
      <section className="hero">
        <h1>Cari pasal: {per.judul}</h1>
        <p>
          {d.pasal.length} pasal dalam {d.bab.length} BAB dari {cfg.nomor}
          {d.halaman.penjelasan ? ', lengkap dengan penjelasan pasalnya.' : '.'}
        </p>
        <form className="bigsearch" onSubmit={onSubmit} role="search">
          <Icon name="search" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ketik nomor pasal atau kata…"
            aria-label="Cari pasal berdasarkan nomor atau kata"
            autoComplete="off"
          />
          <button type="submit" className="btn primary">
            Cari
          </button>
        </form>
        <div className="coba">
          <span>Coba:</span>
          {cfg.contoh.map((c) => (
            <button key={c} type="button" className="chip" onClick={() => cari(c)}>
              {c}
            </button>
          ))}
        </div>
      </section>

      <section className="sec" aria-labelledby="h-pintas">
        <div className="section-h">
          <h2 id="h-pintas">Sering dicari</h2>
        </div>
        <div className="recent">
          {cfg.pintasan.map((p) => (
            <Link key={p.ke} to={`${per.beranda}/${p.ke}`} className="card rcard">
              <div>
                <b>{p.judul}</b>
                <small className="rket">{p.ket}</small>
              </div>
              <Icon name="chev" />
            </Link>
          ))}
        </div>
      </section>

      <section className="sec" aria-labelledby="h-bab">
        <div className="section-h">
          <h2 id="h-bab">Telusuri per BAB</h2>
        </div>
        <div className="bidang">
          {d.bab.map((b) => {
            const ps = d.byBab.get(b.id) ?? []
            return (
              <Link key={b.id} to={`${per.beranda}/bab/${b.id}`} className="card bcard">
                <div className="top">
                  <span className="bi g000">
                    <Icon name="file" />
                  </span>
                  <span className="kd mono">BAB {b.id}</span>
                </div>
                <div>
                  <b>{b.n}</b>
                  <small>{ps.length === 1 ? `Pasal ${ps[0].p}` : `Pasal ${ps[0].p}–${ps[ps.length - 1].p}`}</small>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <LampiranDaftar />
    </>
  )
}
