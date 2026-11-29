import { Link } from 'react-router-dom'
import Footer from '../../components/common/Footer'
import Reveal from '../../components/common/Reveal'

export default function AboutPage() {
  return (
    <>
      <div className="page-frame inner-hero">
        <div className="breadcrumb"><Link to="/">Beranda</Link><span>/</span><span>Tentang</span></div>
        <h1>Pedoman redaksi sekolah</h1>
        <p className="text-muted max-w-[62ch]">
          Portal berita SMA Harapan Bangsa dikelola oleh Humas bersama jurnalis siswa.
        </p>
      </div>
      <div className="page-frame dropcap-grid pb-28">
        <Reveal className="dropcap-facts">
          <div><strong className="text-ink block">Pembaca</strong>Siswa &amp; orang tua</div>
          <div><strong className="text-ink block">Penulis</strong>Guru &amp; OSIS</div>
          <div><strong className="text-ink block">Penyunting</strong>Humas sekolah</div>
        </Reveal>
        <Reveal className="dropcap-body" delay={80}>
          <h2 className="section-heading !text-[40px]">Alur penerbitan</h2>
          <div className="article-body">
            <p>Penulis masuk ke panel redaksi, menyusun berita sebagai draf, lalu mengunggah gambar utama ke penyimpanan sekolah.</p>
            <p>Admin memeriksa fakta, bahasa, dan kelengkapan gambar sebelum mengubah status menjadi terbit. Berita yang sudah terbit tampil di beranda dan dapat dibagikan kepada orang tua.</p>
            <p>Berita lama dapat diarsipkan. Arsip tetap tersimpan tetapi tidak muncul pada halaman utama.</p>
          </div>
          <h2 className="section-heading !text-[40px] mt-12">Kategori</h2>
          <div className="article-body">
            <ul>
              <li>Prestasi — penghargaan dan kompetisi siswa.</li>
              <li>Pengumuman — jadwal, kebijakan, dan informasi resmi.</li>
              <li>Kegiatan OSIS — program kesiswaan dan ekstrakurikuler.</li>
              <li>Akademik — informasi pembelajaran dan hasil belajar.</li>
              <li>Artikel — tulisan opini dan cerita sekolah.</li>
            </ul>
          </div>
          <Link className="btn btn-outline mt-8" to="/cari">Jelajahi arsip berita</Link>
        </Reveal>
      </div>
      <Footer compact />
    </>
  )
}
