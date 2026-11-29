import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getCategories, getPostById, createPost, updatePost } from '../../lib/api'
import { useAuth } from '../../contexts/AuthContext'
import { slugify } from '../../utils/slugify'
import { formatDate } from '../../utils/formatDate'
import RichTextEditor from '../../components/admin/RichTextEditor'
import ImageUploader from '../../components/admin/ImageUploader'
import StatusPill from '../../components/admin/StatusPill'
import Loader from '../../components/common/Loader'

const emptyForm = {
  title: '', slug: '', excerpt: '', content: '<p></p>',
  thumbnail_url: '', category_id: '', is_featured: false, status: 'draft',
}

export default function PostEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const isNew = !id || id === 'baru'
  const [form, setForm] = useState(emptyForm)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)

  useEffect(() => {
    let alive = true
    getCategories()
      .then((data) => alive && setCategories(data))
      .catch(() => alive && setError('Kategori belum dapat dimuat.'))
    if (!isNew) {
      getPostById(id)
        .then((post) => {
          if (!alive) return
          if (!post) { setError('Berita tidak ditemukan.'); return }
          setForm({
            title: post.title,
            slug: post.slug,
            excerpt: post.excerpt || '',
            content: post.content || '<p></p>',
            thumbnail_url: post.thumbnail_url || '',
            category_id: post.category_id ? String(post.category_id) : '',
            is_featured: Boolean(post.is_featured),
            status: post.status,
          })
          setSlugTouched(true)
        })
        .catch(() => alive && setError('Berita belum dapat dimuat.'))
        .finally(() => alive && setLoading(false))
    }
    return () => { alive = false }
  }, [id, isNew])

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const save = async (nextStatus) => {
    if (!form.title.trim()) { setError('Judul berita wajib diisi.'); return }
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const payload = {
        ...form,
        slug: slugify(form.slug || form.title),
        category_id: form.category_id ? Number(form.category_id) : null,
        thumbnail_url: form.thumbnail_url || null,
        status: isAdmin ? (nextStatus || 'draft') : (isNew ? 'draft' : form.status === 'published' ? 'published' : 'draft'),
      }
      if (isNew) {
        const created = await createPost(payload, user?.id)
        navigate(`/admin/berita/${created.id}`, { replace: true })
        setMessage('Berita baru disimpan sebagai draf.')
      } else {
        await updatePost(id, payload, user?.role)
        setMessage(payload.status === 'published' ? 'Berita berhasil diterbitkan.' : 'Perubahan disimpan.')
        setForm((current) => ({ ...current, status: payload.status }))
      }
    } catch (err) {
      setError(err.message || 'Berita gagal disimpan.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loader rows={4} />

  return (
    <>
      <div className="app-title-row">
        <div>
          <div className="breadcrumb !text-[13px]">
            <Link to="/admin/berita">Berita</Link><span>/</span><span>{isNew ? 'Berita baru' : 'Sunting'}</span>
          </div>
          <h1 className="mt-2">{isNew ? 'Tulis berita baru' : 'Sunting berita'}</h1>
          <p>
            {isNew ? 'Draf disimpan lebih dulu, lalu ditinjau editor.' : (
              <>Status saat ini: <StatusPill status={form.status} /> · diperbarui {formatDate(form.updated_at, 'short')}</>
            )}
          </p>
        </div>
        <div className="app-title-actions">
          <Link className="app-btn" to="/admin/berita">Kembali</Link>
          {isAdmin && !isNew && form.status !== 'published' && (
            <button className="app-btn" type="button" disabled={saving} onClick={() => save('draft')}>Simpan draf</button>
          )}
          {isAdmin ? (
            <button className="app-btn app-btn-primary" type="button" disabled={saving} onClick={() => save('published')}>
              {saving ? 'Menyimpan…' : 'Publikasikan'}
            </button>
          ) : (
            <button className="app-btn app-btn-primary" type="button" disabled={saving} onClick={() => save(form.status)}>
              {saving ? 'Menyimpan…' : 'Simpan perubahan'}
            </button>
          )}
        </div>
      </div>

      {error && <p className="error-note mb-4">{error}</p>}
      {message && <p className="notice mb-4">{message}</p>}
      {!isAdmin && (
        <p className="notice mb-4">Sebagai penulis, perubahan disimpan pada status yang sama. Editor yang menerbitkan berita.</p>
      )}

      <div className="editor-layout">
        <div className="panel">
          <div className="field">
            <label htmlFor="post-title">Judul</label>
            <input
              id="post-title"
              value={form.title}
              onChange={(event) => {
                const title = event.target.value
                setForm((current) => ({ ...current, title, slug: slugTouched ? current.slug : slugify(title) }))
              }}
              placeholder="Judul berita yang jelas dan ringkas"
            />
            <span className="hint">Slug: /berita/{form.slug || 'judul-berita'}</span>
          </div>

          <div className="field">
            <label htmlFor="post-slug">Slug URL</label>
            <input id="post-slug" value={form.slug} onChange={(event) => { setSlugTouched(true); set('slug', event.target.value) }} />
          </div>

          <div className="field">
            <label htmlFor="post-excerpt">Ringkasan</label>
            <textarea
              id="post-excerpt"
              value={form.excerpt}
              onChange={(event) => set('excerpt', event.target.value)}
              placeholder="Satu atau dua kalimat untuk kartu berita"
            />
          </div>

          <div className="field">
            <label>Isi berita</label>
            <RichTextEditor value={form.content} onChange={(html) => set('content', html)} />
          </div>
        </div>

        <aside className="panel space-y-5">
          <div className="field">
            <label htmlFor="post-category">Kategori</label>
            <select id="post-category" value={form.category_id} onChange={(event) => set('category_id', event.target.value)}>
              <option value="">Pilih kategori</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </div>

          <ImageUploader value={form.thumbnail_url} onChange={(url) => set('thumbnail_url', url)} />

          {isAdmin && (
            <label className="flex items-start gap-3 text-[13px]">
              <input
                type="checkbox"
                className="mt-1"
                checked={form.is_featured}
                onChange={(event) => set('is_featured', event.target.checked)}
              />
              <span>Tampilkan sebagai sorotan di beranda <span className="block text-muted">Hanya berita terbit yang ditampilkan.</span></span>
            </label>
          )}

          <div className="pt-4 text-[13px] text-muted">
            Penulis: {user?.full_name || user?.email}<br />
            Status: {form.status}
          </div>
        </aside>
      </div>
    </>
  )
}
