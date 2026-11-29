import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getPosts } from '../../lib/api'
import NewsCard from '../../components/news/NewsCard'
import Loader from '../../components/common/Loader'
import Pagination from '../../components/common/Pagination'
import Footer from '../../components/common/Footer'
import Reveal from '../../components/common/Reveal'
import PhotoStrip from '../../components/news/PhotoStrip'

const PAGE_SIZE = 9

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const [term, setTerm] = useState(query)
  const [posts, setPosts] = useState([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)

  useEffect(() => { setTerm(query); setPage(1) }, [query])

  useEffect(() => {
    let alive = true
    setLoading(true)
    getPosts({ status: 'published', search: query || undefined, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE })
      .then((result) => {
        if (!alive) return
        setPosts(result.posts)
        setCount(result.count)
      })
      .catch(() => alive && setPosts([]))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [query, page])

  const submit = (event) => {
    event.preventDefault()
    setParams(term.trim() ? { q: term.trim() } : {})
  }

  return (
    <>
      <div className="page-frame inner-hero">
        <div className="inner-hero-layout">
          <div>
            <h1>Cari berita</h1>
            <p className="inner-hero-note">Telusuri judul, topik, atau nama kegiatan dalam arsip berita sekolah.</p>
            <form onSubmit={submit} className="flex flex-wrap gap-3 mt-6">
              <label className="sr-only" htmlFor="search-term">Kata kunci</label>
              <input
                id="search-term"
                className="search-field"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Judul, topik, atau nama kegiatan"
              />
              <button className="btn" type="submit">Cari</button>
            </form>
          </div>
          <Reveal delay={100}>
            <img
              className="inner-hero-photo"
              src="/images/i-love-reading-18948829454.jpg"
              alt="Dua siswa membaca buku di sudut baca kelas"
              width="800" height="640" decoding="async"
            />
          </Reveal>
        </div>
      </div>
      <div className="page-frame pb-24">
        {loading ? <Loader rows={3} /> : (
          <>
            <Reveal as="p" className="result-meta">
              {query ? `${count} hasil untuk “${query}”` : 'Masukkan kata kunci untuk mencari arsip berita.'}
            </Reveal>
            {posts.length === 0 && query && <div className="empty-slot">Tidak ada berita yang cocok. Coba kata kunci lain.</div>}
            <div className="card-grid mt-6">
              {posts.map((post, index) => (
                <Reveal key={post.id} delay={(index % 3) * 80}><NewsCard post={post} /></Reveal>
              ))}
            </div>
            <Reveal delay={120}><Pagination page={page} pageSize={PAGE_SIZE} total={count} onChange={setPage} /></Reveal>
          </>
        )}
      </div>
      <PhotoStrip />
      <Footer compact />
    </>
  )
}
