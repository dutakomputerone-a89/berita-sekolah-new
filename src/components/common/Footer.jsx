import { Link } from 'react-router-dom'

const credits = [
  '"The atmosphere of a junior high school classroom in Indonesia" — Fitrah 9131, CC BY 3.0, Wikimedia Commons',
  '"Upacara Bendera hari senin" — Dan.aries, CC BY-SA 4.0, Wikimedia Commons',
  '"I love reading! (18948829454)" — USAID Indonesia, domain publik, Wikimedia Commons',
  '"2012 FIRST Robotics Competition Palmetto Regional" — North Charleston, CC BY-SA 2.0, Wikimedia Commons',
]

export default function Footer({ compact = false }) {
  return (
    <footer className={`site-footer ${compact ? 'min-h-[620px]' : ''}`}>
      <div className="footer-top">
        <div className="footer-invite-block">
          <h2 className="footer-invite">Jadi bagian kabar sekolah.</h2>
          <a className="btn btn-accent" href="mailto:humas@harapanbangsa.sch.id?subject=Kabar%20untuk%20portal%20sekolah">
            Kirim kabar
          </a>
        </div>
        <div className="footer-links">
          <Link to="/">Beranda</Link>
          <Link to="/kategori/pengumuman">Pengumuman</Link>
          <Link to="/cari">Cari berita</Link>
          <Link to="/admin/login">Panel redaksi</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-legal">
          <span>© 2026 SMA Harapan Bangsa · Konten contoh untuk rancangan sistem.</span>
          <details>
            <summary>Kredit foto</summary>
            <ul className="mt-2 space-y-1">
              {credits.map((credit) => <li key={credit}>{credit}</li>)}
            </ul>
          </details>
        </div>
        <span className="footer-wordmark" aria-hidden="true">HARAPAN BANGSA</span>
      </div>
    </footer>
  )
}
