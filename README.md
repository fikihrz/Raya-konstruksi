# Raya Konstruksi Jaya

Repository website company profile dan panel admin untuk PT Raya Konstruksi Jaya. Proyek ini terdiri dari tiga bagian:

1. `frontend/`: Website utama menggunakan React, TypeScript, Vite, Tailwind CSS, dan Framer Motion.
2. `admin/`: Panel admin untuk mengelola proyek, layanan, klien, ulasan, dan pengaturan website menggunakan React, TypeScript, Vite, Tailwind CSS, dan Chart.js.
3. `backend/`: REST API menggunakan Node.js, Express, MongoDB (Mongoose), dan autentikasi JWT.

## Fitur

- Halaman company profile dwibahasa (Indonesia & Inggris) dengan katalog proyek dan filter kategori.
- Carousel ulasan klien serta formulir pengiriman ulasan.
- Dashboard admin untuk mengelola konten website, foto profil ulasan, hak akses admin, dan grafik kunjungan.

## Prasyarat

- Node.js >= 20.x dan npm
- MongoDB (local atau MongoDB Atlas)

## Struktur Repositori

```
construction-company/
├── admin/              # React + Vite + Tailwind Admin Panel
├── backend/            # Node.js + Express + MongoDB REST API
├── frontend/           # React + Vite + Tailwind Landing Page
└── README.md
```
