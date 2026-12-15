# NevuaHub — Angkatan 13 Ma'had Babussalam (NEVUA)

Vue 3 (`<script setup>`) + Vite + Tailwind CSS 4 + Vue Router + Pinia + Firebase (Auth & Firestore).

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
npm run build
```

Tanpa konfigurasi Firebase, aplikasi otomatis berjalan di **mode demo** dengan data contoh
(mulai sebagai tamu; login Google/email di modal akan masuk sebagai anggota demo, `/admin/login`
menerima email & sandi apa saja).

## Menyambungkan Firebase

1. Salin `.env.example` ke `.env.local`, isi nilai `VITE_FIREBASE_*` dari proyek Firebase.
2. Aktifkan **Authentication** (Google + Email/Password) dan **Cloud Firestore**.
3. Deploy aturan keamanan: `firebase deploy --only firestore:rules` (file `firestore.rules`).
4. Jadikan akun admin: di Firestore buka `profiles/{uid}` lalu set `isAdmin: true` (hanya bisa lewat
   Console, aturan menolak klien menjadikan dirinya admin).

### Koleksi Firestore
`profiles`, `members`, `albums`, `polls` (field `votes` + `voters[]` untuk 1 akun = 1 suara),
`wall` (publik, tanpa UID), `wallPrivate` (UID/nama asli penulis, hanya admin), `notes`, `lapak`,
`announcements`, `settings/countdown`, `settings/content`, `settings/soundtrack`.

> Kode akses angkatan `NEVUA13` diperiksa di sisi klien (ringan, sesuai kebutuhan komunitas kecil).
> Untuk keamanan lebih kuat, pindahkan verifikasi ke Cloud Function.

## Deploy ke Vercel
`vercel.json` sudah berisi rewrite SPA sehingga membuka `/admin` langsung berfungsi.
Tambahkan variabel `VITE_FIREBASE_*` di pengaturan proyek Vercel.
