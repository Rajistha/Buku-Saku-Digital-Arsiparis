/** Penyimpanan catatan di IndexedDB (hanya di perangkat ini). */
import type { Catatan } from './catatan.ts'

const NAMA_DB = 'bsd.catatan'
const STORE = 'catatan'

let dbSiap: Promise<IDBDatabase> | null = null

function buka(): Promise<IDBDatabase> {
  if (dbSiap) return dbSiap
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('Penyimpanan di perangkat ini tidak tersedia.'))
  }
  dbSiap = new Promise<IDBDatabase>((selesai, gagal) => {
    const req = indexedDB.open(NAMA_DB, 1)
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE, { keyPath: 'id' })
    }
    req.onsuccess = () => selesai(req.result)
    req.onerror = () => gagal(new Error('Penyimpanan di perangkat ini tidak tersedia.'))
    req.onblocked = () => gagal(new Error('Penyimpanan di perangkat ini sedang dipakai tab lain.'))
  })
  // bila gagal, coba lagi pada pemanggilan berikutnya
  dbSiap.catch(() => {
    dbSiap = null
  })
  return dbSiap
}

async function transaksi<T>(mode: IDBTransactionMode, kerja: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await buka()
  return new Promise<T | undefined>((selesai, gagal) => {
    const tx = db.transaction(STORE, mode)
    const req = kerja(tx.objectStore(STORE))
    tx.oncomplete = () => selesai(req ? req.result : undefined)
    tx.onerror = () => gagal(new Error('Gagal menyimpan ke perangkat.'))
    tx.onabort = () => gagal(new Error('Gagal menyimpan ke perangkat.'))
  })
}

export async function bacaSemua(): Promise<Catatan[]> {
  return ((await transaksi<Catatan[]>('readonly', (s) => s.getAll())) ?? []) as Catatan[]
}

export async function bacaSatu(id: string): Promise<Catatan | undefined> {
  return (await transaksi<Catatan | undefined>('readonly', (s) => s.get(id))) as Catatan | undefined
}

export async function simpanCatatan(c: Catatan): Promise<void> {
  await transaksi('readwrite', (s) => s.put(c))
}

export async function simpanBanyak(daftar: Catatan[]): Promise<void> {
  await transaksi('readwrite', (s) => {
    for (const c of daftar) s.put(c)
  })
}

export async function hapusCatatan(id: string): Promise<void> {
  await transaksi('readwrite', (s) => s.delete(id))
}

/** minta browser agar tidak menghapus data ini saat ruang menipis; hasilnya tidak dijamin */
export async function mintaPenyimpananTetap(): Promise<void> {
  try {
    await navigator.storage?.persist?.()
  } catch {
    /* tidak didukung: abaikan */
  }
}
