import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { getPostBySlug, getPosts, incrementViews } from '../../lib/api'
import { formatDate, formatNumber } from '../../utils/formatDate'
import CategoryBadge from '../../components/news/CategoryBadge'
import Loader from '../../components/common/Loader'
import Footer from '../../components/common/Footer'
import Reveal from '../../components/common/Reveal'
import PhotoStrip from '../../components/news/PhotoStrip'

export default function NewsDetail() {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let alive = true
    const viewKey = `berita-sekolah-viewed:${slug}`
    setLoading(true)
    getPostBySlug(slug)
      .then(async (data) => {
        if (!alive) return
        setPost(data)
        if (data?.status === 'published' && !window.sessionStorage.getItem(viewKey)) {
          window.sessionStorage.setItem(viewKey, '1')
          incrementViews(data.id).catch(() => {})
        }
        if (data?.category_id) {
          const result = await getPosts({ status: 'published', categorySlug: data.categories?.slug, limit: 4 })
          if (alive) setRelated(result.posts.filter((item) => item.id !== data.id).slice(0, 3))
        }
      })
      .catch(() => alive && setPost(null))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [slug])

  const cleanHtml = useMemo(() => DOMPurify.sanitize(post?.content || ''), [post?.content])
  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''

  if (loading) return <div className="page-frame pt-16"><Loader rows={4} /></div>

  if (!post || post.status !== 'published') {
    return (
      <>
        <div className="page-frame inner-hero">
          <h1>Berita tidak ditemukan</h1>
          <p className="mb-8">Tautan mungkin salah atau berita belum diterbitkan.</p>
          <Link className="btn" to="/">Kembali ke beranda</Link>
        </div>
        <Footer compact />
      </>
    )
  }

  return (
    <>
      <article className="page-frame">
        <div className="inner-hero">
          <h1>{post.title}</h1>
          <Reveal className="article-meta">
            <CategoryBadge category={post.categories} />
            <span>{formatDate(post.published_at)}</span>
            <span>{post.profiles?.full_name || 'Redaksi sekolah'}</span>
            <span>{formatNumber(post.views_count)} dibaca</span>
          </Reveal>
        </div>

        <div className="article-grid">
          <div className="article-main">
            <Reveal>
              {post.thumbnail_url ? (
                <img
                  className="article-hero-image"
                  src={post.thumbnail_url}
                  alt={post.title}
                  width="1400" height="788" decoding="async"
                />
              ) : null}
              <p className="article-lead">{post.excerpt}</p>
              <div className="article-body" dangerouslySetInnerHTML={{ __html: cleanHtml }} />
            </Reveal>

            <Reveal className="flex flex-wrap items-center gap-3 mt-12" delay={60}>
              <a
                className="btn btn-small"
                href={`https://wa.me/?text=${encodeURIComponent(`${post.title} — ${shareUrl}`)}`}
                target="_blank"
                rel="noreferrer"
              >
                Bagikan via WhatsApp
              </a>
              <button
                type="button"
                className="btn btn-small btn-outline"
                onClick={() => {
                  navigator.clipboard?.writeText(shareUrl)
                  setCopied(true)
                }}
              >
                {copied ? 'Tautan tersalin' : 'Salin tautan'}
              </button>
            </Reveal>
          </div>

          <Reveal as="aside" className="article-aside" delay={80}>
            <h2>Berita terkait</h2>
            {related.length === 0 && <p className="text-[16px] text-muted">Belum ada berita lain pada kategori ini.</p>}
            {related.map((item, index) => (
              <Reveal key={item.id} delay={index * 70}>
                <Link to={`/berita/${item.slug}`}>
                  <span className="category-label">{item.categories?.name}</span>
                  <span className="block mt-1">{item.title}</span>
                </Link>
              </Reveal>
            ))}
          </Reveal>
        </div>
      </article>
      <PhotoStrip />
      <Footer compact />
    </>
  )
}
