import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import StatusPill from '../../components/admin/StatusPill'

export default function Login() {
  const { signIn, isDemo, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) {
    return (
      <div className="app-scope login-page">
        <div className="login-card">
          <img className="app-mark" src="/mark.svg" alt="" width="34" height="34" />
          <h1>Anda sudah masuk</h1>
          <p>Sesi redaksi masih aktif pada perangkat ini.</p>
          <Link className="app-btn app-btn-primary" to="/admin">Buka panel redaksi</Link>
        </div>
      </div>
    )
  }

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await signIn(email, password)
      navigate(location.state?.from?.pathname || '/admin', { replace: true })
    } catch (err) {
      setError(err.message || 'Login gagal. Periksa email dan kata sandi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="app-scope login-page">
      <div className="login-card">
        <img className="app-mark" src="/mark.svg" alt="" width="34" height="34" />
        <h1>Panel redaksi</h1>
        <p>Masuk untuk menulis, meninjau, dan menerbitkan berita sekolah.</p>

        {isDemo && (
          <div className="notice mb-5">
            Mode demo aktif: kredensial Supabase belum diisi. Gunakan
            <strong> admin@harapanbangsa.sch.id</strong> atau
            <strong> nadia@harapanbangsa.sch.id</strong> dengan kata sandi minimal 6 karakter.
          </div>
        )}

        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="password">Kata sandi</label>
            <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="error-note mb-4">{error}</p>}
          <button className="app-btn app-btn-primary" type="submit" disabled={busy}>
            {busy ? 'Memeriksa…' : 'Masuk'}
          </button>
        </form>

        <div className="flex items-center gap-2 mt-6 text-[13px] text-muted">
          <StatusPill status="draft" /> Penulis menyimpan draf
        </div>
        <div className="flex items-center gap-2 mt-2 text-[13px] text-muted">
          <StatusPill status="published" /> Editor menerbitkan berita
        </div>
        <Link className="text-action inline-block mt-6" to="/">Kembali ke situs publik</Link>
      </div>
    </div>
  )
}
