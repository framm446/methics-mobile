/**
 * Format isi marker (QR) untuk fitur AR alat:
 *
 *   methics://alat/<KODE>      contoh: methics://alat/LKOM1-PC-01
 *
 * Kode boleh huruf besar, angka, dan "-". Tim cukup mencetak QR berisi teks di atas
 * dan menempelkannya di alat. QR lain (misalnya QR absensi) diabaikan oleh mode AR.
 */
export const MARKER_PREFIX = 'methics://alat/'

const CODE_PATTERN = /^[A-Z0-9-]{2,40}$/

/** Ambil kode alat dari isi QR. Mengembalikan null bila bukan marker alat methics. */
export function parseMarker(data: string): string | null {
  const raw = data.trim()
  if (!raw.toLowerCase().startsWith(MARKER_PREFIX)) return null
  let code: string
  try {
    code = decodeURIComponent(raw.slice(MARKER_PREFIX.length)).toUpperCase()
  } catch {
    return null
  }
  return CODE_PATTERN.test(code) ? code : null
}

export function buildMarker(code: string): string {
  return `${MARKER_PREFIX}${code.toUpperCase()}`
}
