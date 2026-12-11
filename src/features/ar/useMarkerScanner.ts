import { Capacitor, type PluginListenerHandle } from '@capacitor/core'
import {
  BarcodeFormat,
  BarcodeScanner,
  LensFacing,
  type Barcode,
} from '@capacitor-mlkit/barcode-scanning'
import { onBeforeUnmount, ref, shallowRef } from 'vue'

import { parseMarker } from './markers'
import type { MarkerBounds } from './types'

/** Marker dianggap hilang bila tidak terlihat selama ini (ms). */
const LOST_AFTER_MS = 1200
/** Abaikan pergeseran kecil supaya bingkai tidak bergetar (px CSS). */
const MOVE_THRESHOLD = 6
/** Class di <body> saat kamera aktif. Lihat CSS di ArScanView.vue. */
const ACTIVE_CLASS = 'barcode-scanner-active'

export type ScannerState = 'idle' | 'starting' | 'scanning' | 'denied' | 'error'

/** Ubah cornerPoints ML Kit menjadi kotak dalam piksel CSS. */
function toBounds(barcode: Barcode): MarkerBounds | null {
  const pts = barcode.cornerPoints
  // Di browser, titiknya dalam piksel video (bukan layar), jadi bingkai tidak digambar.
  if (!pts || !Capacitor.isNativePlatform()) return null
  // Android mengirim piksel fisik layar; iOS sudah dalam point (= piksel CSS).
  const k = Capacitor.getPlatform() === 'android' ? window.devicePixelRatio || 1 : 1
  const xs = pts.map((p) => p[0] / k)
  const ys = pts.map((p) => p[1] / k)
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  const width = Math.max(...xs) - x
  const height = Math.max(...ys) - y
  return width > 0 && height > 0 ? { x, y, width, height } : null
}

/**
 * Menjalankan kamera ML Kit dan melacak marker alat.
 * - `code`   kode alat yang sedang ditampilkan
 * - `bounds` posisi marker di layar (null bila tidak diketahui / keluar kamera)
 * - `pinned` kartu tetap tampil walau marker sudah tidak terlihat
 *
 * Di Android/iOS kamera tampil DI BELAKANG WebView, jadi halaman harus transparan
 * selama scan (diatur lewat class `barcode-scanner-active`).
 * Di browser (npm run dev) kamera ditampilkan di elemen <video> yang diberikan.
 */
export function useMarkerScanner() {
  const state = ref<ScannerState>('idle')
  const errorMessage = ref('')
  const code = ref<string | null>(null)
  const bounds = shallowRef<MarkerBounds | null>(null)
  const pinned = ref(false)

  let lastSeen = 0
  let lostTimer: ReturnType<typeof setInterval> | undefined
  let listener: PluginListenerHandle | undefined

  function onBarcodes(barcodes: Barcode[]) {
    if (pinned.value) return
    for (const b of barcodes) {
      const parsed = parseMarker(b.rawValue ?? '')
      if (!parsed) continue
      lastSeen = Date.now()
      if (code.value !== parsed) code.value = parsed
      const next = toBounds(b)
      const prev = bounds.value
      if (
        !prev ||
        !next ||
        Math.abs(prev.x - next.x) > MOVE_THRESHOLD ||
        Math.abs(prev.y - next.y) > MOVE_THRESHOLD ||
        Math.abs(prev.width - next.width) > MOVE_THRESHOLD
      ) {
        bounds.value = next
      }
      return
    }
  }

  async function start(videoElement?: HTMLVideoElement) {
    if (state.value === 'scanning' || state.value === 'starting') return
    state.value = 'starting'
    errorMessage.value = ''
    try {
      const { supported } = await BarcodeScanner.isSupported()
      if (!supported) {
        throw new Error(
          Capacitor.isNativePlatform()
            ? 'Perangkat ini tidak mendukung pemindaian kamera.'
            : 'Browser ini tidak bisa memindai QR. Jalankan di HP Android, atau pakai tombol demo.',
        )
      }

      const perm = await BarcodeScanner.requestPermissions()
      if (perm.camera !== 'granted' && perm.camera !== 'limited') {
        state.value = 'denied'
        return
      }

      document.body.classList.add(ACTIVE_CLASS)
      listener = await BarcodeScanner.addListener('barcodesScanned', (e) => onBarcodes(e.barcodes))
      await BarcodeScanner.startScan({
        formats: [BarcodeFormat.QrCode],
        lensFacing: LensFacing.Back,
        videoElement: Capacitor.isNativePlatform() ? undefined : videoElement,
      })

      lostTimer = setInterval(() => {
        if (!pinned.value && code.value && Date.now() - lastSeen > LOST_AFTER_MS) {
          code.value = null
          bounds.value = null
        }
      }, 300)
      state.value = 'scanning'
    } catch (err) {
      await stop()
      state.value = 'error'
      errorMessage.value = err instanceof Error ? err.message : 'Kamera gagal dibuka.'
    }
  }

  async function stop() {
    clearInterval(lostTimer)
    lostTimer = undefined
    document.body.classList.remove(ACTIVE_CLASS)
    await listener?.remove()
    listener = undefined
    try {
      await BarcodeScanner.stopScan()
    } catch {
      /* kamera memang belum jalan */
    }
    if (state.value === 'scanning') state.value = 'idle'
  }

  function togglePin() {
    pinned.value = !pinned.value
    if (!pinned.value) lastSeen = Date.now()
  }

  function reset() {
    pinned.value = false
    code.value = null
    bounds.value = null
  }

  /** Untuk demo tanpa marker cetak: tampilkan alat tertentu dan kunci kartunya. */
  function simulate(markerCode: string) {
    code.value = markerCode
    bounds.value = null
    pinned.value = true
  }

  onBeforeUnmount(() => {
    void stop()
  })

  return { state, errorMessage, code, bounds, pinned, start, stop, togglePin, reset, simulate }
}
