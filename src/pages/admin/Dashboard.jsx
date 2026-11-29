import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPosts, updatePost } from '../../lib/api'
import { formatDate, formatNumber as num } from '../../utils/formatDate'
import StatusPill from '../../components/admin/StatusPill'
import Loader from '../../components/common/Loader'

export default function Dashboard() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    getPosts({})
      .then((result) => { setPosts(result.posts); setError('') })
      .catch(() => setError('Ringkasan belum dapat dimuat.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const drafts = posts.filter((post) => post.status === 'draft')
  const published = posts.filter((post) => post.status === 'published')
  const archived = posts.filter((post) => post.status === 'archived')
  const totalViews = posts.reduce((sum, post) => sum + (post.views_count || 0), 0)
  const perCategory = {}
  posts.forEach((post) => {
    const key = post.categories?.name || 'Tanpa kategori'
    perCategory[key] = (perCategory[key] || 0) + 1
  })
  const ranked = Object.entries(perCategory).sort((a, b) => b[1] - a[1])
  const maxCount = Math.max(1, ...ranked.map(([, count]) => count))
  const recent = posts.slice().sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 4)

  const approve = async (id) => {
    try {
      await updatePost(id, { status: 'published' }, 'admin')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <div className="app-title-row">
        <div>
          <h1>Ringkasan redaksi</h1>
          <p>
            {drafts.length} draf menunggu tinjauan · pembaruan terakhir {formatDate(recent[0]?.updated_at, 'short')}
          </p>
        </div>
        <div className="app-title-actions">
          <Link className="app-btn app-btn-primary" to="/admin/berita/baru">Tulis berita</Link>
        </div>
      </div>

      {error && <p className="error-note mb-4">{error}</p>}

      {loading ? <Loader rows={4} /> : (
        <>
          <div className="kpi-strip">
            <div className="kpi-cell"><span className="kpi-label">Berita terbit</span><span className="kpi-value">{published.length}</span><span className="kpi-caption">dari {posts.length} tulisan</span></div>
            <div className="kpi-cell"><span className="kpi-label">Draf</span><span className="kpi-value">{drafts.length}</span><span className="kpi-caption">menunggu tinjauan</span></div>
            <div className="kpi-cell"><span className="kpi-label">Dibaca</span><span className="kpi-value">{num(totalViews)}</span><span className="kpi-caption">total pembacaan</span></div>
            <div className="kpi-cell"><span className="kpi-label">Arsip</span><span className="kpi-value">{archived.length}</span><span className="kpi-caption">disimpan, tidak ditampilkan</span></div>
          </div>

          <div className="admin-columns">
            <div className="admin-stack">
              <section className="panel">
                <h2 className="panel-title">Berita per kategori</h2>
                <p className="panel-caption">Jumlah seluruh tulisan, termasuk draf dan arsip.</p>
                {ranked.length === 0 && <div className="empty-slot">Belum ada berita.</div>}
                {ranked.map(([name, count], index) => (
                  <div className="bar-row" key={name}>
                    <span>{name}</span>
                    <span className="bar-track"><span className="bar-fill" style={{ width: `${(count / maxCount) * 100}%` }} /></span>
                    <span className="bar-value">{num(count)}</span>
                  </div>
                ))}
              </section>

              <section className="panel">
                <h2 className="panel-title">Terakhir disunting</h2>
                <p className="panel-caption">Empat perubahan terbaru pada berita.</p>
                {recent.map((post) => (
                  <Link className="rail-row" to={`/admin/berita/${post.id}`} key={post.id}>
                    <span>
                      <strong>{post.title}</strong>
                      <small>{post.categories?.name || 'Tanpa kategori'} · {post.profiles?.full_name || 'Redaksi'}</small>
                    </span>
                    <span className="flex items-center gap-3"><StatusPill status={post.status} /><small className="text-muted">{formatDate(post.updated_at, 'short')}</small></span>
                  </Link>
                ))}
              </section>
            </div>

            <aside>
              <h2 className="rail-heading">Menunggu tinjauan</h2>
              <div className="rail-list">
                {drafts.length === 0 && <div className="empty-slot m-3">Semua draf sudah ditinjau.</div>}
                {drafts.slice(0, 4).map((post) => (
                  <div className="rail-row" key={post.id}>
                    <span>
                      <strong>{post.title}</strong>
                      <small>{post.profiles?.full_name || 'Penulis'} · {formatDate(post.updated_at, 'short')}</small>
                    </span>
                    <button className="app-btn app-btn-accent btn-small" type="button" onClick={() => approve(post.id)}>
                      Terbitkan
                    </button>
                  </div>
                ))}
              </div>
              <Link className="app-btn mt-3 w-full" to="/admin/berita">Lihat semua berita</Link>
            </aside>
          </div>
        </>
      )}
    </>
  )
}
