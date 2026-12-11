<script setup lang="ts">
import { CircleAlert, LoaderCircle, ScanLine, X } from '@lucide/vue'
import { onMounted, ref, shallowRef, watch } from 'vue'

import { AR_USE_MOCK, fetchEquipmentByMarker, MarkerNotFoundError } from '../api'
import { mockEquipment } from '../mockData'
import type { Equipment } from '../types'
import { useMarkerScanner } from '../useMarkerScanner'
import EquipmentCard from './EquipmentCard.vue'
import MarkerReticle from './MarkerReticle.vue'

/**
 * Layar AR: scan marker alat -> tampilkan spesifikasi alat dan ruangannya di atas kamera.
 * Pakai sebagai halaman penuh. Contoh: <ArScanView :access-token="token" @close="tutup" />
 */
const props = defineProps<{
  /** Token login mahasiswa (dipakai saat VITE_AR_USE_MOCK=false). */
  accessToken?: string
}>()
const emit = defineEmits<{ close: [] }>()

const scanner = useMarkerScanner()
const { state, errorMessage, code, bounds, pinned } = scanner
const video = ref<HTMLVideoElement>()

const item = shallowRef<Equipment | null>(null)
const loading = ref(false)
const loadError = ref('')
let controller: AbortController | undefined

watch(code, async (c) => {
  controller?.abort()
  item.value = null
  loadError.value = ''
  if (!c) return
  controller = new AbortController()
  loading.value = true
  try {
    item.value = await fetchEquipmentByMarker(c, props.accessToken, controller.signal)
  } catch (err) {
    if ((err as Error).name === 'AbortError') return
    loadError.value =
      err instanceof MarkerNotFoundError
        ? `Marker ${c} belum terdaftar di sistem.`
        : 'Gagal memuat info alat. Coba lagi.'
  } finally {
    loading.value = false
  }
})

onMounted(() => scanner.start(video.value))

async function close() {
  await scanner.stop()
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div class="ar-screen barcode-scanner-modal">
      <!-- Hanya dipakai di browser. Di HP, kamera tampil di belakang WebView. -->
      <video ref="video" class="web-video" playsinline muted />

      <MarkerReticle v-if="bounds" :bounds="bounds" :label="item?.name ?? code ?? undefined" />

      <div class="overlay">
        <div class="top">
          <button type="button" class="icon-btn" aria-label="Tutup kamera" @click="close">
            <X :size="22" />
          </button>
          <span class="badge">AR · Info alat</span>
          <span class="icon-btn ghost" />
        </div>

        <EquipmentCard
          v-if="code && item"
          :item="item"
          :pinned="pinned"
          @toggle-pin="scanner.togglePin"
          @close="scanner.reset"
        />

        <div v-else class="hint">
          <div class="row">
            <LoaderCircle v-if="loading || state === 'starting'" :size="20" class="gold spin" />
            <CircleAlert v-else-if="loadError || state === 'denied' || state === 'error'" :size="20" class="gold" />
            <ScanLine v-else :size="20" class="gold" />
            <p>
              <template v-if="state === 'denied'">Izin kamera ditolak. Aktifkan di pengaturan HP.</template>
              <template v-else-if="state === 'error'">{{ errorMessage }}</template>
              <template v-else-if="loading">Marker {{ code }} terdeteksi, memuat info…</template>
              <template v-else-if="loadError">{{ loadError }}</template>
              <template v-else>Arahkan kamera ke marker yang tertempel di alat.</template>
            </p>
          </div>
          <button v-if="state === 'denied' || state === 'error'" type="button" class="btn" @click="scanner.start(video)">
            Coba lagi
          </button>

          <!-- Mode demo: hanya saat data contoh, untuk presentasi tanpa marker cetak -->
          <div v-if="AR_USE_MOCK" class="demo">
            <p class="overline">Demo tanpa marker</p>
            <div class="chips">
              <button
                v-for="e in mockEquipment"
                :key="e.markerCode"
                type="button"
                class="chip"
                @click="scanner.simulate(e.markerCode)"
              >
                {{ e.name }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style>
/*
 * Global: saat kamera native aktif, sembunyikan seluruh halaman dan buat latar transparan
 * supaya kamera di belakang WebView terlihat. Hanya .barcode-scanner-modal yang tampil.
 */
html:has(body.barcode-scanner-active),
body.barcode-scanner-active {
  background: transparent !important;
}
body.barcode-scanner-active {
  visibility: hidden;
}
body.barcode-scanner-active .barcode-scanner-modal {
  visibility: visible;
}
</style>

<style scoped>
.ar-screen {
  /* Mengikuti tema aplikasi (src/style.css: --green, --green-2, --gold). */
  --ar-bg: var(--green, #0b3529);
  --ar-raised: var(--green-2, #104c3a);
  --ar-gold: var(--gold, #d9b866);
  --ar-text: #fbf8f1;
  --ar-muted: rgba(251, 248, 241, 0.64);
  --ar-subtle: rgba(251, 248, 241, 0.42);
  --ar-border: rgba(217, 184, 102, 0.22);
  --ar-overlay: rgba(11, 53, 41, 0.78);

  position: fixed;
  inset: 0;
  z-index: 1000;
  font-family: 'Segoe UI', Arial, sans-serif;
  color: var(--ar-text);
  background: transparent;
}
.web-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: #000;
}
.overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: calc(env(safe-area-inset-top) + 20px) 20px calc(env(safe-area-inset-bottom) + 20px);
  pointer-events: none;
}
.overlay > * { pointer-events: auto; }
.top { display: flex; justify-content: space-between; align-items: center; }
.icon-btn {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  color: var(--ar-text);
  background: var(--ar-overlay);
}
.icon-btn.ghost { background: transparent; }
.badge {
  padding: 6px 16px;
  border-radius: 999px;
  background: var(--ar-overlay);
  font-size: 13px;
  font-weight: 600;
}
.hint {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: 24px;
  background: var(--ar-overlay);
}
.row { display: flex; align-items: center; gap: 8px; }
.row p { margin: 0; flex: 1; font-size: 15px; line-height: 22px; }
.gold { color: var(--ar-gold); flex: none; }
.spin { animation: spin 1s linear infinite; }
.btn {
  min-height: 48px;
  border: 0;
  border-radius: 999px;
  background: var(--ar-gold);
  color: var(--ar-bg);
  font: inherit;
  font-weight: 600;
}
.demo { display: flex; flex-direction: column; gap: 6px; }
.overline {
  margin: 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: var(--ar-subtle);
}
.chips { display: flex; gap: 8px; overflow-x: auto; }
.chip {
  flex: none;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--ar-border);
  background: var(--ar-raised);
  color: var(--ar-text);
  font: inherit;
  font-size: 13px;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
