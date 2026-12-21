import { lazy, Suspense, useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import BatasGalat from './components/BatasGalat.tsx'
import Layout from './components/Layout.tsx'
import { PdfSkeleton } from './components/Skeleton.tsx'
import { ToastProvider } from './components/ui.tsx'
import { PERATURAN, PERATURAN_UTAMA } from './peraturan.ts'
import { DataProvider } from './state.tsx'
import { PasalProvider } from './statePasal.tsx'
import About from './pages/About.tsx'
import Catatan from './pages/Catatan.tsx'
import Browse from './pages/Browse.tsx'
import Home from './pages/Home.tsx'
import Pilih from './pages/Pilih.tsx'
import Search from './pages/Search.tsx'
import PasalBab from './pages/pasal/PasalBab.tsx'
import PasalDaftar from './pages/pasal/PasalDaftar.tsx'
import PasalHome from './pages/pasal/PasalHome.tsx'
import PasalIsi from './pages/pasal/PasalIsi.tsx'
import PasalSearch from './pages/pasal/PasalSearch.tsx'

// penampil PDF memuat pustaka besar (pdf.js), jadi hanya dimuat saat dibuka
const PdfViewer = lazy(() => import('./pages/PdfViewer.tsx'))

const PERGUB = PERATURAN_UTAMA
// peraturan yang dibaca per pasal (UU, PP, Perda, Pergub 79/2017): satu set rute untuk masing-masing
const BERPASAL = PERATURAN.filter((p) => p.pasal)

/** pindah halaman selalu mulai dari atas (mis. tombol "Pasal berikutnya" di dasar halaman); mengetik di kotak cari hanya mengubah ?q jadi tidak ikut */
function KeAtas() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function PdfLama() {
  const { hlm } = useParams()
  const { search } = useLocation()
  return <Navigate to={`/pdf/${PERGUB.id}/${hlm}${search}`} replace />
}

export default function App() {
  return (
    <HashRouter>
      <ToastProvider>
        <KeAtas />
        <Routes>
          <Route index element={<Pilih />} />

          {/* Pergub 64/2023: data klasifikasi dimuat hanya di sini */}
          <Route
            element={
              <DataProvider>
                <Layout peraturan={PERGUB} />
              </DataProvider>
            }
          >
            <Route path="beranda" element={<Home />} />
            <Route path="cari" element={<Search />} />
            <Route path="telusur" element={<Browse />} />
            <Route path="telusur/:kode" element={<Browse />} />
            <Route path="tentang" element={<About />} />
          </Route>

          {BERPASAL.map((p) => (
            <Route
              key={p.id}
              path={p.beranda.slice(1)}
              element={
                // key: pindah peraturan harus memulai penyedia data baru, bukan memakai ulang yang lama
                <PasalProvider key={p.id} peraturan={p}>
                  <Layout peraturan={p} />
                </PasalProvider>
              }
            >
              <Route index element={<PasalHome />} />
              <Route path="cari" element={<PasalSearch />} />
              <Route path="daftar" element={<PasalDaftar />} />
              <Route path="bab/:id" element={<PasalBab />} />
              <Route path="pasal/:no" element={<PasalIsi />} />
              <Route path="*" element={<Navigate to={p.beranda} replace />} />
            </Route>
          ))}

          <Route path="catatan/:id?" element={<Catatan />} />

          <Route
            path="pdf/:id/:hlm"
            element={
              <BatasGalat pesan="Penampil PDF gagal dimuat.">
                <Suspense fallback={<PdfSkeleton pesan="Memuat penampil PDF" />}>
                  <PdfViewer />
                </Suspense>
              </BatasGalat>
            }
          />
          {/* alamat lama /pdf/:hlm (sebelum ada banyak peraturan) tetap menuju Pergub 64/2023 */}
          <Route path="pdf/:hlm" element={<PdfLama />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </HashRouter>
  )
}
