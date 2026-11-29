import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Newspaper, FolderTree, Menu, ExternalLink, Search } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const links = [
  { to: '/admin', label: 'Ringkasan', icon: LayoutDashboard, end: true },
  { to: '/admin/berita', label: 'Berita', icon: Newspaper, end: false },
  { to: '/admin/kategori', label: 'Kategori', icon: FolderTree, end: false },
]

export default function AdminShell() {
  const { user, isAdmin, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [term, setTerm] = useState('')
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  return (
    <div className="app-scope">
      <div className="app-shell">
        <aside className={`app-sidebar ${menuOpen ? 'open' : ''}`}>
          <div className="app-brand">
            <img className="app-mark" src="/mark.svg" alt="" width="34" height="34" />
            <div>
              <strong>SMA Harapan Bangsa</strong>
              <span>Panel redaksi</span>
            </div>
          </div>

          <nav className="app-nav" aria-label="Navigasi panel">
            <span className="app-nav-label">Redaksi</span>
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'active' : ''}>
                <Icon aria-hidden="true" /> {label}
              </NavLink>
            ))}
          </nav>

          <div className="app-sidebar-foot">
            <div>
              <strong>{user?.full_name || user?.email}</strong>
              {isAdmin ? 'Editor · dapat menerbitkan' : 'Penulis · menyimpan draf'}
            </div>
            <button className="text-action" type="button" onClick={() => signOut()}>Keluar dari panel</button>
          </div>
        </aside>

        <header className="app-topbar">
          <button
            type="button"
            className="app-btn app-menu-button"
            aria-label="Buka menu panel"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Menu size={16} aria-hidden="true" />
          </button>
          <form
            className="topbar-search"
            onSubmit={(event) => {
              event.preventDefault()
              navigate(`/admin/berita${term.trim() ? `?q=${encodeURIComponent(term.trim())}` : ''}`)
            }}
          >
            <label className="sr-only" htmlFor="admin-search">Cari berita</label>
            <Search className="search-icon" aria-hidden="true" />
            <input
              id="admin-search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Cari judul berita"
            />
          </form>
          <div className="topbar-right">
            <span className="hide-small">{isAdmin ? 'Editor' : 'Penulis'}</span>
            <Link className="app-btn" to="/" target="_blank" rel="noreferrer">
              Lihat situs <ExternalLink size={13} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="app-sheet">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
