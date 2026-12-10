export const PHASE = {
  REQUESTING : 'requesting',
  LIVE       : 'live',
  CAPTURED   : 'captured',
  ANALYZING  : 'analyzing',
  RESULT     : 'result',
  DENIED     : 'denied',
};

// Urutan teks status saat analyzing (berganti tiap ~700 ms)
export const SCAN_STATUS_STEPS = [
  'Memisahkan lauk...',
  'Mendeteksi komponen makanan...',
  'Mencocokkan database nutrisi...',
  'Menghitung kalori...',
  'Menyiapkan hasil analisis...',
];

export const SCAN_GUIDE_STEPS = [
  ['Arahkan Kamera ke Piring Makanan', 'Posisikan makanan tepat di tengah bingkai agar jenis hidangan terdeteksi akurat.'],
  ['Klik "Ambil Foto & Hitung Nutrisi"', 'Sistem akan mendeteksi setiap makanan pada foto secara otomatis.'],
  ['Atur Takaran Porsi', 'Gunakan kontrol - / + kelipatan 10g atau ketik langsung untuk menyesuaikan takaran berat dalam gram.'],
  ['Koreksi Label & Tambah Menu', 'Ketuk bounding box atau judul lauk untuk mengganti menu, lalu simpan ke catatan.'],
];
