import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getPosts, deletePost, updatePost } from '../../lib/api'
import { formatDate, formatNumber } from '../../utils/formatDate'
import { useAuth } from '../../contexts/AuthContext'
import StatusPill from '../../components/admin/StatusPill'
import Loader from '../../components/common/Loader'

const PAGE_SIZE = 8

export default function ManagePosts() {
  const { isAdmin } = useAuth()
  const [params, setParams] = useSearchParams()
  const search = params.get('q') || ''
  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState({ posts: [], count: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    getPosts({ status: filter === 'all' ? undefined : filter, search: search || undefined, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE })
      .then((data) => { setResult(data); setError('') })
      .catch(() => setError('Daftar berita belum dapat dimuat.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { setPage(1) }, [filter, search])
  useEffect(load, [filter, search, page])

  const publish = async (id) => {
    try { await updatePost(id, { status: 'published' }, 'admin'); load() }
    catch (err) { setError(err.message) }
  }

  const remove = async (post) => {
    if (!window.confirm(`Hapus “${post.title}”? Tindakan ini tidak dapat diurungkan.`)) return
    try { await deletePost(post.id); load() }
    catch (err) { setError(err.message) }
  }

  return (
    <>
      <div className="app-title-row">
        <div>
          <h1>Berita</h1>
          <p>{formatNumber(result.count)} tulisan pada tampilan ini · dikelola oleh redaksi sekolah</p>
        </div>
        <div className="app-title-actions">
          <Link className="app-btn app-btn-primary" to="/admin/berita/baru">Berita baru</Link>
        </div>
      </div>

      {error && <p className="error-note mb-4">{error}</p>}

      <div className="count-cards" role="group" aria-label="Saring berita berdasarkan status">
        {[
          ['all', 'Semua'], ['published', 'Terbit'], ['draft', 'Draf'], ['archived', 'Arsip'],
        ].map(([key, label]) => (
          <button key={key} className="count-card" type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>
            <span>{label}</span>
            <strong><StatusCount status={key === 'all' ? undefined : key} /></strong>
          </button>
        ))}
      </div>

      {loading ? <Loader rows={5} /> : (
        <>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Judul</th>
                  <th>Kategori</th>
                  <th>Status</th>
                  <th className="num">Dibaca</th>
                  <th>Diperbarui</th>
                  <th className="num">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {result.posts.map((post) => (
                  <tr key={post.id}>
                    <td className="identity">
                      <strong>{post.title}</strong>
                      <small>/{post.slug} · {post.profiles?.full_name || 'Redaksi'}</small>
                    </td>
                    <td>{post.categories?.name || '—'}</td>
                    <td><StatusPill status={post.status} /></td>
                    <td className="num">{formatNumber(post.views_count || 0)}</td>
                    <td>{formatDate(post.updated_at, 'short')}</td>
                    <td>
                      <div className="table-actions">
                        <Link className="text-action" to={`/admin/berita/${post.id}`}>Edit</Link>
                        {isAdmin && post.status !== 'published' && (
                          <button className="text-action" type="button" onClick={() => publish(post.id)}>Terbitkan</button>
                        )}
                        {isAdmin && (
                          <button className="text-action" type="button" onClick={() => remove(post)}>Hapus</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {result.posts.length === 0 && <div className="empty-slot mt-4">Tidak ada berita pada tampilan ini.</div>}

          <div className="table-footer">
            <span>
              {result.count === 0 ? '0 berita' : `${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, result.count)} dari ${result.count} berita`}
              {search ? ` untuk “${search}”` : ''}
            </span>
            <div className="flex gap-2">
              <button className="app-btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</button>
              <button className="app-btn" disabled={page * PAGE_SIZE >= result.count} onClick={() => setPage(page + 1)}>Berikutnya</button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

function StatusCount({ status }) {
  const [count, setCount] = useState(null)
  useEffect(() => {
    let alive = true
    getPosts({ status }).then((data) => alive && setCount(data.count)).catch(() => alive && setCount(0))
    return () => { alive = false }
  }, [status])
  return count === null ? '—' : formatNumber(count)
}
