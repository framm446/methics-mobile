# Fitur AR: scan marker alat (Vue 3 + Capacitor)

Saat kamera diarahkan ke marker di sebuah alat, aplikasi menampilkan bingkai emas di
sekitar marker, label nama alat, dan kartu berisi **spesifikasi alat** serta **ruangan
tempat alat berada** (gedung, lantai, kapasitas, penanggung jawab, kondisi, catatan).

Memakai plugin `@capacitor-mlkit/barcode-scanning` yang **sudah ada** di repo, jadi
tidak perlu menambah dependency.

## Isi

```
src/features/ar/          # SEMUA kode AR ada di sini
├─ components/
│  ├─ ArScanView.vue      # layar kamera AR (halaman penuh)
│  ├─ EquipmentCard.vue   # kartu spesifikasi + ruangan
│  └─ MarkerReticle.vue   # bingkai emas yang mengikuti marker
├─ useMarkerScanner.ts    # kamera ML Kit + pelacakan marker
├─ api.ts                 # ambil data alat (mock / backend)
├─ mockData.ts            # DATA CONTOH 4 alat, ubah di sini
├─ markers.ts             # format isi marker
├─ types.ts
└─ index.ts
docs/ar-markers.pdf       # 4 marker contoh siap cetak
```

## Di mana fiturnya

Buka **Kamera** → pilih mode **AR** → tekan **Scan marker alat**. Layar AR info alat
terbuka penuh; tombol X untuk kembali. Mode AR verifikasi wajah yang sudah ada tidak diubah.

Perubahan di luar `src/features/ar`:
- `src/App.vue`: import `ArScanView`, state `equipmentArOpen`, tombol "Scan marker alat"
  di mode AR, dan `<ArScanView>` (memakai `session.accessToken`).
- `src/style.css`: satu kelas `.ar-equipment-action` untuk tombol tersebut.
- `src/vite-env.d.ts`: tambah `VITE_AR_USE_MOCK`.

Warna mengikuti tema aplikasi (`--green`, `--green-2`, `--gold` di `style.css`).

## Menjalankan

```powershell
npm.cmd install
npm.cmd run dev          # cek di browser (pakai tombol demo)
npm.cmd run cap:sync     # build + salin ke Android
npm.cmd run android      # buka Android Studio, lalu Run ke HP
```

## Marker

- Isi QR: `methics://alat/<KODE>`, contoh `methics://alat/LKOM1-PC-01`.
- Contoh siap cetak: `docs/ar-markers.pdf`. Bisa juga ditampilkan di layar laptop.
- Untuk marker baru, buat QR dengan isi format di atas (generator QR apa saja),
  lalu tambahkan alatnya di `mockData.ts` (atau di backend).
- QR lain, seperti QR absensi, diabaikan oleh mode AR.

## Data contoh vs backend

- Default memakai data contoh (`VITE_AR_USE_MOCK` tidak diisi = `true`).
  Saat memakai data contoh ada tombol **Demo tanpa marker** untuk presentasi.
- Untuk backend asli, isi `.env.local` dengan `VITE_AR_USE_MOCK=false`. Aplikasi akan
  memanggil `GET {VITE_METHICS_WEB_ORIGIN}/api/mobile/v1/equipment/by-marker/{KODE}`
  dengan `Authorization: Bearer <accessToken>`.
  **Endpoint ini belum ada di backend methics** dan perlu dibuat. Bentuk JSON-nya
  mengikuti `types.ts` (`Equipment`); 404 berarti marker belum terdaftar.

## Catatan teknis

- Di Android/iOS, kamera ML Kit tampil **di belakang WebView**. Selama scan,
  `<body>` diberi class `barcode-scanner-active` sehingga halaman lain disembunyikan
  dan latar menjadi transparan (CSS ada di `ArScanView.vue`). Jika kamera tidak
  terlihat (layar hitam), periksa elemen lain yang masih punya `background` tidak
  transparan, misalnya `#app` atau layout utama.
- Posisi bingkai diambil dari `cornerPoints` ML Kit (Android dibagi
  `devicePixelRatio`). Fitur ini masih *experimental* di plugin, jadi bingkai bisa
  sedikit bergeser di sebagian HP. Kartu info tetap muncul.
- Di browser (`npm run dev`), scan hanya jalan bila browser punya `BarcodeDetector`
  (Chrome Android). Di laptop, pakai tombol demo.
- Ikon kunci: kartu tetap tampil walau kamera sudah tidak melihat marker.
