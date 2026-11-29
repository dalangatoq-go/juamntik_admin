# UMANTIK Warakas — PWA Admin Pusat (terhubung ke Supabase)

Struktur:
```
index.html
assets/css/app.css
assets/js/config.js   ← base URL API, ambang status, daftar 7 tatanan
assets/js/api.js      ← satu-satunya tempat fetch ke server
assets/js/app.js      ← UI (render + aksi)
assets/js/icons.js
assets/img/*          ← gambar (sebelumnya base64 di dalam HTML)
```
## Integrasi Supabase
Backend = proyek Supabase **jumantik 2027** (`wkldfxdehvqkxoyvwuzp`, ap-southeast-1):

```
PWA ──fetch──▶ Edge Function `api` ──service_role──▶ fungsi SQL adm_*  ──▶ tabel (RLS aktif)
                    │
                    └── Supabase Auth (login, refresh, undang pengguna)
```
- `API_BASE` di `config.js` sudah menunjuk ke `https://wkldfxdehvqkxoyvwuzp.supabase.co/functions/v1/api/v1`. Tidak ada kunci rahasia di frontend (anon key tidak dipakai; fungsi `api` yang memegang service role).
- Hanya akun ber-role **admin** atau **operator** (tabel `profiles`) yang bisa masuk; akun kader/koordinator ditolak (403).
- **Administrator**: akses penuh. **Operator**: hanya baca; tombol tambah/ubah/hapus koordinator, kelola pengguna, dan toggle pengaturan dinonaktifkan di UI (server juga menolak dengan 403).
- Sesi: login mengembalikan `token` + `refresh_token`. `api.js` memperbarui token otomatis lewat `POST /auth/refresh` saat kedaluwarsa dan mengulang permintaan sekali; bila refresh gagal, pengguna dikembalikan ke layar login.
- Wilayah: tabel `rw` berisi RW 1–15, jadi `RW_MAX = 15`.

Semua endpoint di bawah relatif terhadap `API_BASE`.
Auth: header `Authorization: Bearer <token>`; respons 401 yang tidak bisa dipulihkan mengembalikan ke layar login.
Respons boleh JSON polos atau `{ "data": ... }`. Error: JSON `{ "message": "..." }` dengan status HTTP yang sesuai.

## Kontrak API yang dipakai UI

| Method & path | Body / query | Respons |
|---|---|---|
| POST `/auth/login` | `{email,password}` | `{token, refresh_token, expires_in, user:{id,nama,email,jabatan}}` |
| POST `/auth/refresh` | `{refresh_token}` | `{token, refresh_token, expires_in}` |
| POST `/auth/logout` | – | 204 |
| GET `/me` · PATCH `/me` | `{nama,email}` | `{id,nama,email,jabatan}` |
| POST `/me/password` | `{password_lama,password_baru}` | 204 |
| GET `/dashboard` | – | `{total_kader,total_rw,laporan_hari_ini,notifikasi_belum_dibaca,diperbarui}` |
| GET `/badge` | – | `{pesan_belum_dibaca}` |
| GET `/koordinator` | `q,status` | `[{id,nama,rw_dari,rw_sampai,status,telepon,jumlah_kader}]` |
| GET `/koordinator/:id` | – | item di atas + `kader:[{id,nama,rw}]` |
| POST `/koordinator` · PATCH/DELETE `/koordinator/:id` | `{nama,rw_dari,rw_sampai,telepon,status}` | item |
| GET `/laporan` | `tanggal(YYYY-MM-DD),rw,koordinator_id,q` | `{total_kader,laporan_masuk,diperbarui,items:[{kader_id,kader_nama,rw,jam,tatanan:[{dikunjungi,ada_jentik}×7] \| null}]}` |
| GET `/laporan/rekap-rw` | `tanggal` | `{total_kader,laporan_masuk,diperbarui,items:[{rw,diperiksa,positif}]}` |
| GET `/kinerja` | – | `{ringkasan:{kunjungan,laporan,rata_tepat_waktu}, kader:[{id,nama,kunjungan,tepat_waktu,kelengkapan}], wilayah:[{rw_dari,rw_sampai,koordinator,abj}]}` |
| GET `/notifikasi` | – | `[{id,judul,isi,waktu,dibaca}]` |
| POST `/notifikasi/:id/baca` · POST `/notifikasi/baca-semua` | – | 204 |
| GET `/pesan` | – | `[{id,nama,peran,pesan_terakhir,belum_dibaca}]` |
| GET `/pesan/:id` | – | `{id,nama,pesan:[{dari_saya,teks,waktu}]}` (tandai terbaca di server) |
| POST `/pesan/:id` | `{teks}` | `{teks,waktu}` |
| GET `/rekap` | `kelompok=mingguan\|bulanan\|rw\|koordinator\|kelurahan`, `periode=hari_ini\|minggu_ini\|bulan_ini\|tahun_ini` | `{items:[{kelompok,diperiksa,positif}]}` |
| GET `/pengaturan` · PATCH `/pengaturan` | `{notifikasi,dua_langkah,koordinator_ubah_wilayah,kader_lihat_rekap,operator_unduh_laporan}` (parsial) | objek yang sama |
| GET `/pengguna` · POST `/pengguna` · DELETE `/pengguna/:id` | `{nama,email,peran}` | `[{id,nama,peran}]` |

Urutan `tatanan` = urutan `APP_CONFIG.TATANAN`. ABJ dihitung di klien dari `tatanan` dengan rumus (diperiksa − positif) ÷ diperiksa × 100.

## Yang dibuang dari file asli
- Seluruh `Mock*`/`Store` (localStorage), data dummy, `MockAuth` dan kredensial demo (`admin@umantik.id / admin123`) beserta teksnya di layar login, tombol "Reset data demo", balasan chat otomatis "simulasi".
- Aset base64 → `assets/img`; CSS → `app.css`; handler `onclick=` inline → event delegation (`data-act`).
- Kode anti-zoom yang tertempel di dalam atribut `onchange` pilihan ukuran huruf → dipindah ke `blockZoom()` (jalan sekali saat start).

## Catatan sebelum produksi
- **CORS**: Edge Function memakai secret `ALLOWED_ORIGIN` (default `*`). Isi dengan alamat tempat PWA di-host (Dashboard Supabase → Edge Functions → Secrets).
- **Undang pengguna** (Pengaturan → Tambah pengguna) memakai `inviteUserByEmail`: perlu SMTP yang berfungsi dan *Site URL / Redirect URL* Auth diisi alamat PWA.
- **Leaked password protection** (Auth → Passwords) masih nonaktif; sebaiknya diaktifkan.
- Token disimpan di `sessionStorage` (hilang saat tab/aplikasi ditutup). Untuk keamanan lebih baik pakai cookie `HttpOnly; Secure; SameSite` lewat sisi server.
- Ekspor masih CSV dari data di layar. Format resmi Excel 7 tatanan (satu sheet per bulan) sebaiknya endpoint server.
- Form koordinator masih memakai rentang RW dan field nama/telepon; sesuaikan bila alur final = pendaftaran via NIK.
- Toggle "Verifikasi dua langkah" hanya menyimpan pengaturan; fitur 2FA-nya belum ada di backend.
- Belum ada `manifest.json`/service worker, jadi belum bisa di-install sebagai PWA.
