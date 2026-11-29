import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getCategories, getPosts } from '../../lib/api'
import NewsCard from '../../components/news/NewsCard'
import Loader from '../../components/common/Loader'
import Pagination from '../../components/common/Pagination'
import Footer from '../../components/common/Footer'
import Reveal from '../../components/common/Reveal'
import PhotoStrip from '../../components/news/PhotoStrip'

const PAGE_SIZE = 9

export default function CategoryPage() {
  const { slug } = useParams()
  const [category, setCategory] = useState(null)
  const [posts, setPosts] = useState([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => { setPage(1) }, [slug])

  useEffect(() => {
    let alive = true
    setLoading(true)
    Promise.all([
      getCategories(),
      getPosts({ status: 'published', categorySlug: slug, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
    ])
      .then(([categories, result]) => {
        if (!alive) return
        setCategory(categories.find((item) => item.slug === slug) || { name: 'Kategori', slug })
        setPosts(result.posts)
        setCount(result.count)
      })
      .catch(() => alive && setPosts([]))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [slug, page])

  return (
    <>
      <div className="page-frame inner-hero">
        <div className="inner-hero-layout">
          <div>
            <h1>{category?.name || 'Kategori'}</h1>
            <Reveal as="p" className="inner-hero-note" delay={60}>
              Tulisan terbaru tentang {category?.name?.toLowerCase() || 'kegiatan sekolah'} dari SMA Harapan Bangsa, ditinjau dan diterbitkan oleh redaksi sekolah.
            </Reveal>
          </div>
          <Reveal delay={100}>
            <img
              className="inner-hero-photo"
              src="/images/2012-first-robotics-competition-palmetto-regional-6874516928.jpg"
              alt="Siswa merakit dan menguji robot dalam kompetisi"
              width="800" height="640" decoding="async"
            />
          </Reveal>
        </div>
      </div>
      <div className="page-frame pb-24">
        {loading ? <Loader rows={4} /> : (
          <>
            <Reveal as="p" className="result-meta">{count} tulisan diterbitkan pada kategori ini.</Reveal>
            {posts.length === 0 && <div className="empty-slot">Belum ada berita diterbitkan pada kategori ini.</div>}
            <div className={`card-grid ${posts.length <= 2 ? 'card-grid-few' : ''}`}>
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
