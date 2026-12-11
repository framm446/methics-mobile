/** Kondisi alat, ditampilkan sebagai badge di kartu AR. */
export type EquipmentCondition = 'baik' | 'perawatan' | 'rusak'

/** Ikon yang tersedia untuk kategori alat (dipetakan ke ikon Lucide di EquipmentCard.vue). */
export type EquipmentIcon = 'komputer' | 'proyektor' | 'pemindai' | 'alat-ukur' | 'umum'

export interface Room {
  code: string // contoh: "LAB-KOM-1"
  name: string // contoh: "Laboratorium Komputer 1"
  building: string
  floor: string
  capacity?: number
  /** Penanggung jawab ruangan (laboran / dosen). */
  pic?: string
}

export interface EquipmentSpec {
  label: string
  value: string
}

export interface Equipment {
  /** Kode yang tertulis di marker. Satu marker = satu alat. */
  markerCode: string
  name: string
  category: string
  icon: EquipmentIcon
  condition: EquipmentCondition
  specs: EquipmentSpec[]
  room: Room
  lastMaintenance?: string // YYYY-MM-DD
  notes?: string
}

/** Posisi marker di layar dalam piksel CSS. */
export interface MarkerBounds {
  x: number
  y: number
  width: number
  height: number
}
