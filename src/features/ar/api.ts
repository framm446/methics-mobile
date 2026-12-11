import { mockEquipment } from './mockData'
import type { Equipment } from './types'

/** true = pakai data contoh (default). Set VITE_AR_USE_MOCK=false di .env.local untuk backend asli. */
export const AR_USE_MOCK = (import.meta.env.VITE_AR_USE_MOCK ?? 'true') === 'true'

const ORIGIN = (import.meta.env.VITE_METHICS_WEB_ORIGIN ?? '').replace(/\/$/, '')

export class MarkerNotFoundError extends Error {
  constructor(code: string) {
    super(`Marker ${code} belum terdaftar.`)
    this.name = 'MarkerNotFoundError'
  }
}

/**
 * Ambil info alat berdasarkan kode marker.
 *
 * TODO(backend): endpoint ini BELUM ada di methics. Usulan:
 *   GET /api/mobile/v1/equipment/by-marker/{code}  (Bearer accessToken)
 *   200 -> Equipment (bentuk: types.ts), 404 -> marker belum terdaftar
 */
export async function fetchEquipmentByMarker(
  code: string,
  accessToken?: string,
  signal?: AbortSignal,
): Promise<Equipment> {
  if (AR_USE_MOCK) {
    await new Promise((r) => setTimeout(r, 400))
    const item = mockEquipment.find((e) => e.markerCode === code)
    if (!item) throw new MarkerNotFoundError(code)
    return item
  }

  const res = await fetch(`${ORIGIN}/api/mobile/v1/equipment/by-marker/${encodeURIComponent(code)}`, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    signal,
  })
  if (res.status === 404) throw new MarkerNotFoundError(code)
  if (!res.ok) throw new Error(`Gagal memuat info alat (HTTP ${res.status}).`)
  return (await res.json()) as Equipment
}
