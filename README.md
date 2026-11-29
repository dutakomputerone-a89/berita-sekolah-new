# Portal Berita Sekolah — React + Vite + Supabase + cPanel

Portal berita sekolah berupa SPA statis: React 18 + Vite + React Router + Tailwind CSS, dengan Supabase sebagai database, autentikasi, dan penyimpanan gambar. Hasil `npm run build` berupa folder `dist/` yang siap di-upload ke cPanel.

## 1. Menjalankan di lokal

```bash
npm install
npm run dev
```

Tanpa file `.env`, aplikasi berjalan dalam **mode demo** dengan data contoh di `src/lib/demoData.js` yang disimpan di `localStorage` browser. Akun contoh:

| Peran | Email | Kata sandi |
| --- | --- | --- |
| Editor / admin | `admin@harapanbangsa.sch.id` | minimal 6 karakter |
| Penulis | `nadia@harapanbangsa.sch.id` | minimal 6 karakter |

Mode demo hanya untuk pratinjau UI dan alur kerja. Untuk produksi, ikuti langkah berikut.

### Project yang sudah terhubung

Project Supabase sudah dibuat dan file `.env` sudah terisi:

- Nama project: `berita-sekolah-harapan-bangsa`
- Project ref: `iswboiaqptnnsstsjzzh`
- Region: Singapore (`ap-southeast-1`)
- URL: `https://iswboiaqptnnsstsjzzh.supabase.co`
- Skema, RLS, bucket Storage, 5 kategori, 9 berita, dan 2 akun sudah di-seed.

Akun Supabase Auth yang aktif:

| Peran | Email | Kata sandi |
| --- | --- | --- |
| Editor / admin | `admin@harapanbangsa.sch.id` | `Harapan2026!` |
| Penulis | `nadia@harapanbangsa.sch.id` | `Harapan2026!` |

Kata sandi di atas hanya untuk mulai development. Ganti sebelum peluncuran. Aktifkan juga *Leaked Password Protection* di Supabase Dashboard → Authentication → Providers → Email.

Satu peringatan advisor Supabase tetap ada untuk `increment_post_views`: fungsi ini sengaja `SECURITY DEFINER` agar pembaca anonim dapat menghitung pembacaan tanpa izin UPDATE langsung pada tabel `posts`.

## 2. Menghubungkan Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, tempel seluruh isi [`supabase/schema.sql`](supabase/schema.sql), lalu jalankan. Skrip ini membuat tabel `profiles`, `categories`, `posts`, RLS, trigger, RPC `increment_post_views`, dan bucket Storage `news-images`.
3. Di **Authentication → Providers → Email**, aktifkan email login. Tambahkan akun melalui **Authentication → Users → Add user**.
4. Jadikan akun pertama sebagai editor dengan menjalankan di SQL Editor:

   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'admin@sekolah.sch.id');
   ```

5. Salin `.env.example` menjadi `.env` dan isi:

   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGci...
   ```

   Keduanya adalah kunci publik dan sengaja dikirim ke browser. Keamanan dijamin oleh RLS di database, bukan oleh kerahasiaan kunci.

6. Di **Authentication → URL Configuration**, tambahkan URL produksi (mis. `https://berita.sekolah.sch.id/**`) pada *Redirect URLs*.

### Yang ditangani RLS

- Publik hanya dapat membaca berita `published`; pengguna login dapat membaca semua status.
- Penulis hanya dapat membuat dan menyunting beritanya sendiri, dan tidak dapat mengubah status menjadi `published`/`archived` (ada trigger pembatas).
- Hanya admin yang dapat menerbitkan, mengarsipkan, menghapus berita, dan mengelola kategori.
- Gambar di bucket `news-images` dapat dibaca publik, tetapi hanya pengguna login yang dapat mengunggah/mengubahnya.
- `views_count` ditambah melalui RPC `increment_post_views`, bukan dengan memberi izin UPDATE ke publik.

## 3. Build dan upload ke cPanel

```bash
npm run build
```

Isi folder `dist/` yang dihasilkan:

```text
dist/
├── index.html
├── .htaccess          <- SPA fallback, disalin dari public/
├── mark.svg
├── images/            <- foto contoh (bisa diganti)
└── assets/            <- JS/CSS hasil build
```

Langkah cPanel:

1. Kompres **isi** folder `dist/` menjadi `build.zip` (bukan folder `dist`-nya).
2. cPanel → **File Manager** → `public_html` (atau folder subdomain, mis. `public_html/berita`).
3. Upload `build.zip`, lalu **Extract**.
4. Aktifkan **Show Hidden Files** dan pastikan `.htaccess` ikut terekstrak.
5. Buka domain. Coba refresh langsung halaman `/berita/juara-nasional-lomba-robotika` — harus tetap menampilkan berita, bukan 404.

Konfigurasi sudah memakai `base: '/'` cocok untuk domain/subdomain root. Jika aplikasi dipasang di subfolder (mis. `/berita/`), ubah:

- `vite.config.js` → `base: '/berita/'`
- `src/App.jsx` → `<BrowserRouter basename="/berita">`
- `public/.htaccess` → `RewriteBase /berita/` dan `RewriteRule . /berita/index.html [L]`
- Semua path aset absolut (`/mark.svg`, `/images/...`) → gunakan `import.meta.env.BASE_URL` sebagai awalan.

## 4. Struktur proyek

```text
public/          .htaccess, mark.svg, images/ (foto contoh)
src/
  components/
    common/      Navbar, Footer, Loader, Pagination, ProtectedRoute, Reveal
    news/        HeroReel, NewsCard, CategoryBadge
    admin/       AdminShell, RichTextEditor, ImageUploader, StatusPill
  contexts/      AuthContext.jsx
  lib/           supabase.js, api.js, demoData.js
  pages/public/  Home, NewsDetail, CategoryPage, SearchPage, AboutPage
  pages/admin/   Login, Dashboard, ManagePosts, PostEditor, ManageCategories
  utils/         formatDate.js, slugify.js
supabase/schema.sql
```

`src/lib/api.js` adalah satu-satunya lapisan data: fungsi yang sama memakai Supabase saat `.env` terisi, dan memakai data contoh lokal saat tidak terisi.

## 5. Sebelum diluncurkan

- Ganti nama sekolah, email Humas, alamat, dan semua berita contoh di `src/lib/demoData.js`, `index.html`, `README.md`, serta teks di halaman Home/About/Footer. Jika mode Supabase aktif, ganti juga baris di tabel `public.posts`, `public.categories`, dan `public.profiles` serta akun Auth terkait.
- Unggah foto sekolah yang sesungguhnya ke Supabase Storage (`news-images`) melalui panel redaksi, lalu hapus folder `public/images/` jika tidak dipakai.
- Periksa kredit foto contoh di footer (juga tercatat di `assets/credits.json`). Foto-foto tersebut menggambarkan dunia sekolah secara umum, **bukan** foto SMA Harapan Bangsa yang sebenarnya.
- SEO untuk WhatsApp/Instagram masih terbatas pada SPA murni. Untuk preview dinamis, tambahkan Prerender.io atau Cloudflare Worker di depan domain sesuai bagian 8 dokumen rancangan.

## 6. Kredit foto contoh

- “The atmosphere of a junior high school classroom in Indonesia” — Fitrah 9131, CC BY 3.0, Wikimedia Commons.
- “Upacara Bendera hari senin” — Dan.aries, CC BY-SA 4.0, Wikimedia Commons.
- “I love reading! (18948829454)” — USAID Indonesia, domain publik, Wikimedia Commons.
- “2012 FIRST Robotics Competition Palmetto Regional” — North Charleston, CC BY-SA 2.0, Wikimedia Commons.

## 7. Catatan desain dan pemeriksaan

- Publik: arah **sentence-as-layout** (seed `1436139920`), palet Bone / hijau sekolah / cokelat, serta Anton untuk judul dan Work Sans untuk teks.
- Admin: arah **framed-sheet** (seed `1986201739`), bingkai abu-hijau, lembar putih, IBM Plex Sans, dan hijau sekolah `#456f3a`. Font admin sengaja berbeda dari publik.
- `npm run build` menghasilkan `dist/` tanpa error. Pemeriksaan ukuran publik pada Home, detail berita, kategori, dan pencarian serta pemeriksaan layar admin pada Login, Ringkasan, Berita, Editor, dan Kategori menunjukkan **0 FAIL**.
- Peringatan yang tersisa bersifat disengaja: jumlah ukuran tipografi pada layout editorial, paragraf lead yang panjang, area editor kosong yang memang kanvas tulis, dan tidak ada video karena tidak ditemukan klip sekolah yang jujur dan sesuai. Lihat juga `.taste-skill/admin-check.mjs` untuk mengulang pemeriksaan admin dengan sesi demo.
