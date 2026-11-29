import { useEffect, useState } from 'react'
import { getCategories, getPosts, createCategory, updateCategory, deleteCategory } from '../../lib/api'
import { formatNumber } from '../../utils/formatDate'
import Loader from '../../components/common/Loader'

export default function ManageCategories() {
  const [categories, setCategories] = useState([])
  const [counts, setCounts] = useState({})
  const [name, setName] = useState('')
  const [editing, setEditing] = useState(null)
  const [draftName, setDraftName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([getCategories(), getPosts({})])
      .then(([cats, result]) => {
        setCategories(cats)
        const next = {}
        result.posts.forEach((post) => { next[post.category_id] = (next[post.category_id] || 0) + 1 })
        setCounts(next)
      })
      .catch(() => setError('Kategori belum dapat dimuat.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const add = async (event) => {
    event.preventDefault()
    setError(''); setMessage('')
    try {
      await createCategory(name)
      setName('')
      setMessage('Kategori ditambahkan.')
      load()
    } catch (err) { setError(err.message) }
  }

  const saveEdit = async (id) => {
    setError(''); setMessage('')
    try {
      await updateCategory(id, draftName)
      setEditing(null)
      setMessage('Nama kategori diperbarui.')
      load()
    } catch (err) { setError(err.message) }
  }

  const remove = async (category) => {
    const total = counts[category.id] || 0
    if (!window.confirm(`Hapus kategori “${category.name}”? ${total} berita menggunakan kategori ini.`)) return
    setError(''); setMessage('')
    try {
      await deleteCategory(category.id)
      setMessage('Kategori dihapus.')
      load()
    } catch (err) { setError(err.message) }
  }

  return (
    <>
      <div className="app-title-row">
        <div>
          <h1>Kategori</h1>
          <p>{categories.length} kategori digunakan untuk mengelompokkan berita sekolah.</p>
        </div>
      </div>

      {error && <p className="error-note mb-4">{error}</p>}
      {message && <p className="notice mb-4">{message}</p>}

      {loading ? <Loader rows={4} /> : (
        <>
          <div className="data-table-wrap">
            <table className="data-table" style={{ minWidth: 560 }}>
              <thead>
                <tr><th>Nama kategori</th><th>Slug</th><th className="num">Berita</th><th className="num">Aksi</th></tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td className="identity">
                      {editing === category.id ? (
                        <input
                          className="field-input"
                          value={draftName}
                          onChange={(event) => setDraftName(event.target.value)}
                          aria-label={`Nama kategori ${category.name}`}
                        />
                      ) : <strong>{category.name}</strong>}
                    </td>
                    <td>/{category.slug}</td>
                    <td className="num">{formatNumber(counts[category.id] || 0)}</td>
                    <td>
                      <div className="table-actions">
                        {editing === category.id ? (
                          <>
                            <button className="text-action" type="button" onClick={() => saveEdit(category.id)}>Simpan</button>
                            <button className="text-action" type="button" onClick={() => setEditing(null)}>Batal</button>
                          </>
                        ) : (
                          <>
                            <button className="text-action" type="button" onClick={() => { setEditing(category.id); setDraftName(category.name) }}>Ubah</button>
                            <button className="text-action" type="button" onClick={() => remove(category)}>Hapus</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {categories.length === 0 && <div className="empty-slot mt-4">Belum ada kategori. Tambahkan yang pertama di bawah.</div>}

          <section className="panel mt-6" style={{ maxWidth: 560 }}>
            <h2 className="panel-title">Tambah kategori</h2>
            <p className="panel-caption">Slug dibuat otomatis dari nama kategori.</p>
            <form className="flex items-end gap-3" onSubmit={add}>
              <div className="field flex-1 mb-0">
                <label htmlFor="category-name">Nama</label>
                <input id="category-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Ekstrakurikuler" />
              </div>
              <button className="app-btn app-btn-primary" type="submit">Tambah</button>
            </form>
          </section>
        </>
      )}
    </>
  )
}
