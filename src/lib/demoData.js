// Data contoh untuk mode demo (tanpa kredensial Supabase).
// Semua nama sekolah, penulis, tanggal, dan angka di sini bersifat contoh.

export const DEMO_CATEGORIES = [
  { id: 1, name: 'Prestasi', slug: 'prestasi', created_at: '2026-01-10T07:00:00Z' },
  { id: 2, name: 'Pengumuman', slug: 'pengumuman', created_at: '2026-01-10T07:05:00Z' },
  { id: 3, name: 'Kegiatan OSIS', slug: 'kegiatan-osis', created_at: '2026-01-10T07:10:00Z' },
  { id: 4, name: 'Akademik', slug: 'akademik', created_at: '2026-01-10T07:15:00Z' },
  { id: 5, name: 'Artikel', slug: 'artikel', created_at: '2026-01-10T07:20:00Z' },
]

export const DEMO_USERS = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    email: 'admin@harapanbangsa.sch.id',
    full_name: 'Arif Wibowo',
    role: 'admin',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    email: 'nadia@harapanbangsa.sch.id',
    full_name: 'Nadia Putri',
    role: 'writer',
  },
]

const IMG = {
  robotika: '/images/2012-first-robotics-competition-palmetto-regional-6874516928.jpg',
  kelas: '/images/the-atmosphere-of-a-junior-high-school.jpg',
  upacara: '/images/upacara-bendera-hari-senin.jpg',
  literasi: '/images/i-love-reading-18948829454.jpg',
}

const artikel = (intro, paragraf, tambahan = '') =>
  `<p>${intro}</p><p>${paragraf}</p>${tambahan ? `<p>${tambahan}</p>` : ''}`

export const DEMO_POSTS = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    title: 'Siswa Harapan Bangsa Juara Robotika Nasional',
    slug: 'juara-nasional-lomba-robotika',
    excerpt:
      'Tim Robotika SMA Harapan Bangsa membawa pulang trofi juara pertama setelah kompetisi nasional di Bandung.',
    content: artikel(
      'Tim Robotika SMA Harapan Bangsa berhasil meraih juara pertama dalam Kompetisi Robotika Nasional yang digelar di Bandung, Minggu (22/11).',
      'Empat siswa kelas XI dan XII bersaing dengan 42 tim dari sebelas provinsi. Mereka merancang robot pemilah sampah otomatis yang mampu mengenali enam jenis material dalam waktu kurang dari tiga detik.',
      '“Kami berlatih setiap Rabu dan Sabtu selama empat bulan. Kunci keberhasilan bukan hanya pada rangkaian, tetapi pada cara tim membaca masalah di lapangan,” kata ketua tim, Sean Aditya.',
    ),
    thumbnail_url: IMG.robotika,
    category_id: 1,
    author_id: DEMO_USERS[1].id,
    status: 'published',
    is_featured: true,
    views_count: 312,
    published_at: '2026-11-24T02:30:00Z',
    created_at: '2026-11-23T09:10:00Z',
    updated_at: '2026-11-24T02:30:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    title: 'Jadwal UTS Ganjil 2026/2027',
    slug: 'jadwal-uts-ganjil-2026-2027',
    excerpt:
      'UTS berlangsung 1–12 Desember. Berikut jadwal per jenjang, ketentuan absensi, dan lokasi pengumuman hasil.',
    content: artikel(
      'Ujian Tengah Semester Ganjil tahun ajaran 2026/2027 dilaksanakan pada 1–12 Desember 2026 di Gedung Utama dan Gedung B.',
      'Siswa wajib hadir 15 menit sebelum ujian dimulai dengan membawa kartu pelajar alat tulis sendiri. Ujian dimulai pukul 07.30 untuk sesi pagi dan 13.00 untuk sesi siang.',
      'Jadwal lengkap per kelas dapat dilihat di papan pengumuman sekolah dan melalui panel redaksi yang akan diperbarui apabila ada perubahan.',
    ),
    thumbnail_url: IMG.kelas,
    category_id: 2,
    author_id: DEMO_USERS[0].id,
    status: 'published',
    is_featured: true,
    views_count: 864,
    published_at: '2026-11-20T01:00:00Z',
    created_at: '2026-11-19T04:20:00Z',
    updated_at: '2026-11-20T01:00:00Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    title: 'Upacara Bendera Peringatan Hari Pahlawan',
    slug: 'upacara-bendera-hari-pahlawan',
    excerpt:
      'Seluruh warga sekolah mengikuti upacara bendera dengan pembacaan teks P4 dan renovasi taman sekolah.',
    content: artikel(
      'Peringatan Hari Pahlawan di SMA Harapan Bangsa diawali upacara bendera di lapangan sekolah, Senin (10/11) pukul 07.00 WIB.',
      'Upacara dipimpin oleh ketua OSIS dengan inspektur upacara guru BK sekolah. Setelah pembacaan teks P4, dilaksanakan doa bersama dan penghormatan kepada pahlawan nasional.',
      'Kegiatan dilanjutkan dengan kerja bakti merawat taman dan pemasangan nama pahlawan pada dinding koridor kelas X.',
    ),
    thumbnail_url: IMG.upacara,
    category_id: 3,
    author_id: DEMO_USERS[1].id,
    status: 'published',
    is_featured: true,
    views_count: 187,
    published_at: '2026-11-10T00:30:00Z',
    created_at: '2026-11-09T06:45:00Z',
    updated_at: '2026-11-10T00:30:00Z',
  },
  {
    id: '44444444-4444-4444-8444-444444444444',
    title: 'Satu Buku Setiap Minggu',
    slug: 'gerakan-literasi-satu-buku-setiap-minggu',
    excerpt:
      'Klub membaca kelas VIII menambah koleksi sudut baca dan menggelar sesi bertukar buku setiap Jumat.',
    content: artikel(
      'Sudut baca di lantai dua perpustakaan kini memiliki 180 judul baru hasil donasi siswa dan orang tua.',
      'Setiap Jumat, klub membaca kelas VIII berkumpul selama 40 menit untuk mendiskusikan satu buku pilihan. Catatan refleksi ditulis di kartu kecil yang ditempel pada papan literasi.',
      '“Membaca bersama membuat saya lebih berani berpendapat,” ujar salah satu anggota klub, Kesya Ramadhani.',
    ),
    thumbnail_url: IMG.literasi,
    category_id: 5,
    author_id: DEMO_USERS[1].id,
    status: 'published',
    is_featured: false,
    views_count: 143,
    published_at: '2026-11-18T03:15:00Z',
    created_at: '2026-11-17T02:00:00Z',
    updated_at: '2026-11-18T03:15:00Z',
  },
  {
    id: '55555555-5555-4555-8555-555555555555',
    title: 'Diskusi Ilmiah Fisika Terapan',
    slug: 'diskusi-ilmiah-fisika-terapan',
    excerpt:
      'Siswa mempresentasikan hasil percobaan energi surya dan karya pembangkit listrik mini di laboratorium.',
    content: artikel(
      'Diskusi Ilmiah Fisika Terapan digelar di laboratorium fisika dengan menampilkan sembilan poster penelitian siswa kelas XII.',
      'Salah satu kelompok mempresentasikan prototipe pembangkit listrik tenaga surya berdaya 12 watt untuk menyalai lampu perpustakaan saat mati listrik.',
      'Penguji terdiri dari tiga guru fisika dan satu praktisi dari komunitas energi terbarukan kota.',
    ),
    thumbnail_url: IMG.kelas,
    category_id: 4,
    author_id: DEMO_USERS[0].id,
    status: 'published',
    is_featured: false,
    views_count: 98,
    published_at: '2026-11-15T06:00:00Z',
    created_at: '2026-11-14T05:30:00Z',
    updated_at: '2026-11-15T06:00:00Z',
  },
  {
    id: '66666666-6666-4666-8666-666666666666',
    title: 'Laporan Ekstrakurikuler November',
    slug: 'laporan-ekstrakurikuler-november',
    excerpt:
      'Rekap kehadiran dan capaian sebelas ekstrakurikuler untuk dilaporkan kepada orang tua.',
    content: artikel(
      'Rekap kegiatan ekstrakurikuler bulan November telah disusun oleh Bidang Kesiswaan.',
      'Lima ekstrakurikuler mengadakan latihan mingguan penuh, sementara enam kegiatan lainnya terjadwal ulang karena agenda sekolah.',
    ),
    thumbnail_url: null,
    category_id: 3,
    author_id: DEMO_USERS[1].id,
    status: 'draft',
    is_featured: false,
    views_count: 0,
    published_at: null,
    created_at: '2026-11-26T03:00:00Z',
    updated_at: '2026-11-26T03:00:00Z',
  },
  {
    id: '77777777-7777-4777-8777-777777777777',
    title: 'Penerimaan Peserta Didik Baru: Informasi Umum',
    slug: 'informasi-ppdb-2027',
    excerpt:
      'Draf pengumuman PPDB tahun ajaran berikutnya, menunggu verifikasi jadwal dari sekolah.',
    content: artikel(
      'Informasi umum PPDB tahun ajaran 2027/2028 tengah disusun oleh panitia.',
      'Jalur pendaftaran, kuota, dan persyaratan akan diumumkan setelah rapat panitia tanggal 5 Desember.',
    ),
    thumbnail_url: null,
    category_id: 2,
    author_id: DEMO_USERS[0].id,
    status: 'draft',
    is_featured: false,
    views_count: 0,
    published_at: null,
    created_at: '2026-11-25T08:10:00Z',
    updated_at: '2026-11-27T01:45:00Z',
  },
  {
    id: '88888888-8888-4888-8888-888888888888',
    title: 'Tim Debat Lolos ke Babak Final',
    slug: 'tim-debat-lolos-final',
    excerpt:
      'Draf berita kemenangan tim debat sebelum dikoreksi pembina dan dieditori.',
    content: artikel(
      'Tim debat Bahasa Inggris SMA Harapan Bangsa lolos ke babak final setelah mengalahkan tiga tim di babak penyisihan.',
      'Konfirmasi jadwal final dan nama lengkap anggota tim masih menunggu surat resmi panitia.',
    ),
    thumbnail_url: IMG.robotika,
    category_id: 1,
    author_id: DEMO_USERS[1].id,
    status: 'draft',
    is_featured: false,
    views_count: 0,
    published_at: null,
    created_at: '2026-11-27T02:20:00Z',
    updated_at: '2026-11-28T04:10:00Z',
  },
  {
    id: '99999999-9999-4999-8999-999999999999',
    title: 'Kenangan Kelas IX',
    slug: 'edisi-khusus-kenangan-kelas-ix',
    excerpt: 'Arsip tulisan siswa tentang masa sekolah yang telah diarsipkan.',
    content: artikel(
      'Tulisan ini merupakan arsip edisi khusus yang diterbitkan pada tahun ajaran sebelumnya.',
      'Arsip disimpan untuk keperluan dokumentasi dan tidak ditampilkan pada halaman utama.',
    ),
    thumbnail_url: IMG.literasi,
    category_id: 5,
    author_id: DEMO_USERS[0].id,
    status: 'archived',
    is_featured: false,
    views_count: 52,
    published_at: '2026-09-12T00:00:00Z',
    created_at: '2026-09-10T00:00:00Z',
    updated_at: '2026-09-12T00:00:00Z',
  },
]

export function createDemoState() {
  return {
    categories: structuredClone(DEMO_CATEGORIES),
    posts: structuredClone(DEMO_POSTS),
  }
}
