/* Konfigurasi aplikasi. Ubah di sini saja saat pindah lingkungan (dev/staging/produksi). */
window.APP_CONFIG = {
  APP_NAME: 'UMANTIK Warakas',
  VERSION: '1.0.0',
  // Backend = Supabase Edge Function `api` (proyek "jumantik 2027").
  // Path /v1/... dipetakan di dalam fungsi; jangan ubah akhiran '/api/v1'.
  API_BASE: 'https://wkldfxdehvqkxoyvwuzp.supabase.co/functions/v1/api/v1',
  TIMEOUT_MS: 15000,
  ASSET_PATH: 'assets/',

  // Wilayah: Kel. Warakas, Kec. Tanjung Priok. Tabel `rw` di database berisi RW 1-15.
  RW_MAX: 15,

  // Ambang status (ikuti FAQ: Aman bila jentik positif < 10%, target ABJ minimal 95%)
  ABJ_TARGET: 95,
  WASPADA_PCT: 10,

  // Urutan 7 tatanan harus sama dengan urutan array `tatanan` dari API
  TATANAN: [
    'Rumah Tangga', 'Perkantoran', 'Sarana Pendidikan', 'Tempat Umum',
    'Penjualan Makanan', 'Tempat Olahraga', 'Sarana Kesehatan'
  ]
};
