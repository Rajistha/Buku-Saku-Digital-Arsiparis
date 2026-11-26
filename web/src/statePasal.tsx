import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { AppSkeleton } from './components/Skeleton.tsx'
import type { PasalCfg, Peraturan } from './peraturan.ts'
import { buildPasal, type BerkasPasal, type PasalData } from './pasal.ts'
import { tutupSplash } from './splash.ts'

export type PasalCtx = { d: PasalData; per: Peraturan; cfg: PasalCfg }

const Ctx = createContext<PasalCtx | null>(null)
// data disimpan selama aplikasi terbuka, jadi pindah halaman atau peraturan tidak memuat ulang
const simpanan = new Map<string, PasalData>()

export function PasalProvider({ peraturan, children }: { peraturan: Peraturan; children: ReactNode }) {
  const cfg = peraturan.pasal
  if (!cfg) throw new Error(`${peraturan.id} tidak dibaca per pasal`)
  const [data, setData] = useState<PasalData | null>(simpanan.get(peraturan.id) ?? null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    const ada = simpanan.get(peraturan.id)
    if (ada) {
      setData(ada)
      return
    }
    setData(null)
    let batal = false
    fetch(`data/${cfg.data}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json() as Promise<BerkasPasal>
      })
      .then((b) => {
        const d = buildPasal(b)
        simpanan.set(peraturan.id, d)
        if (!batal) setData(d)
      })
      .catch((e: unknown) => {
        if (!batal) setErr(String(e))
      })
    return () => {
      batal = true
    }
  }, [peraturan.id, cfg.data])

  // splash di index.html ditutup begitu data siap, atau bila gagal agar pesan galat terlihat
  useEffect(() => {
    if (data || err) tutupSplash()
  }, [data, err])

  if (err)
    return (
      <div className="boot">
        <b>
          Data {peraturan.judul} gagal dimuat ({err}).
        </b>
        <button className="btn primary" onClick={() => location.reload()}>
          Muat ulang
        </button>
      </div>
    )
  if (!data) return <AppSkeleton />
  return <Ctx.Provider value={{ d: data, per: peraturan, cfg }}>{children}</Ctx.Provider>
}

export function usePasal(): PasalCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('usePasal harus di dalam PasalProvider')
  return c
}
