import type { Equipment, Room } from './types'

/**
 * DATA CONTOH. Ganti dengan data asli dari backend nanti.
 * Kode di sini sama dengan marker contoh di ar-markers.pdf.
 */
const rooms = {
  labKom: {
    code: 'LAB-KOM-1',
    name: 'Laboratorium Komputer 1',
    building: 'Gedung A',
    floor: 'Lantai 2',
    capacity: 40,
    pic: 'Laboran Lab Komputer',
  },
  kelas: {
    code: 'A-301',
    name: 'Ruang Kelas A-301',
    building: 'Gedung A',
    floor: 'Lantai 3',
    capacity: 45,
    pic: 'Bagian Sarana Prasarana',
  },
  labElektro: {
    code: 'LAB-ELK',
    name: 'Laboratorium Elektronika',
    building: 'Gedung B',
    floor: 'Lantai 1',
    capacity: 30,
    pic: 'Laboran Lab Elektronika',
  },
} satisfies Record<string, Room>

export const mockEquipment: Equipment[] = [
  {
    markerCode: 'LKOM1-PC-01',
    name: 'PC Praktikum 01',
    category: 'Komputer',
    icon: 'komputer',
    condition: 'baik',
    specs: [
      { label: 'Prosesor', value: 'Intel Core i5-12400' },
      { label: 'RAM', value: '16 GB DDR4' },
      { label: 'Penyimpanan', value: 'SSD NVMe 512 GB' },
      { label: 'Monitor', value: '24" Full HD IPS' },
      { label: 'Sistem operasi', value: 'Windows 11 Pro' },
    ],
    room: rooms.labKom,
    lastMaintenance: '2026-11-14',
  },
  {
    markerCode: 'A301-PRJ-01',
    name: 'Proyektor Kelas',
    category: 'Multimedia',
    icon: 'proyektor',
    condition: 'perawatan',
    specs: [
      { label: 'Resolusi', value: 'WXGA 1280×800' },
      { label: 'Kecerahan', value: '3.600 lumen' },
      { label: 'Input', value: 'HDMI ×2, VGA' },
      { label: 'Umur lampu', value: '±6.000 jam' },
    ],
    room: rooms.kelas,
    lastMaintenance: '2026-10-02',
    notes: 'Lampu mulai redup, dijadwalkan ganti bulan ini.',
  },
  {
    markerCode: 'A301-SCN-01',
    name: 'Pemindai Wajah Methics',
    category: 'Perangkat absensi',
    icon: 'pemindai',
    condition: 'baik',
    specs: [
      { label: 'Kontroler', value: 'ESP32 + ESP32-CAM' },
      { label: 'Kamera', value: 'OV2640 2 MP' },
      { label: 'Koneksi', value: 'Wi-Fi 2.4 GHz' },
      { label: 'Fungsi', value: 'Absensi wajah' },
    ],
    room: rooms.kelas,
    lastMaintenance: '2026-11-28',
  },
  {
    markerCode: 'LELK-OSC-03',
    name: 'Osiloskop Digital 03',
    category: 'Alat ukur',
    icon: 'alat-ukur',
    condition: 'rusak',
    specs: [
      { label: 'Bandwidth', value: '100 MHz' },
      { label: 'Kanal', value: '2 kanal' },
      { label: 'Sample rate', value: '1 GSa/s' },
      { label: 'Layar', value: '7" TFT' },
    ],
    room: rooms.labElektro,
    lastMaintenance: '2026-08-20',
    notes: 'Kanal 2 tidak terbaca. Jangan dipakai praktikum.',
  },
]
