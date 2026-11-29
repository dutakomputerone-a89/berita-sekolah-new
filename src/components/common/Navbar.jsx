import { Link, NavLink } from 'react-router-dom'

export default function Navbar() {
  return (
    <header className="page-frame">
      <nav className="site-nav" aria-label="Navigasi utama">
        <Link to="/" className="wordmark flex items-center gap-2.5" aria-label="Beranda SMA Harapan Bangsa">
          <img className="wordmark-badge" src="/mark.svg" alt="" width="30" height="30" />
          <span>
            SMA Harapan Bangsa
            <span className="long"> · Kabar Sekolah</span>
          </span>
        </Link>
        <div className="nav-links">
          <NavLink className="nav-link" to="/" end>Beranda</NavLink>
          <NavLink className="nav-link" to="/kategori/prestasi">Prestasi</NavLink>
          <NavLink className="nav-link" to="/tentang">Tentang</NavLink>
          <Link className="btn btn-small" to="/admin/login">Panel redaksi</Link>
        </div>
      </nav>
    </header>
  )
}
