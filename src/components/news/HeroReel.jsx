import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

// Pinned story: the sentence stays put while the image slot advances on scroll.
export default function HeroReel({ posts }) {
  const wrapRef = useRef(null)
  const frameRef = useRef(null)
  const [active, setActive] = useState(0)
  const [step, setStep] = useState(180)

  useEffect(() => {
    const measure = () => setStep((frameRef.current?.clientHeight || 160) + 24)
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  useEffect(() => {
    if (!posts.length || window.innerWidth <= 720) return undefined
    const onScroll = () => {
      const wrap = wrapRef.current
      if (!wrap) return
      const travel = wrap.offsetHeight - window.innerHeight
      const progress = travel > 0 ? Math.min(1, Math.max(0, -wrap.getBoundingClientRect().top / travel)) : 0
      setActive(Math.min(posts.length - 1, Math.floor(progress * posts.length)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [posts.length])

  const jumpTo = (index) => {
    if (window.innerWidth <= 720) {
      setActive(index)
      return
    }
    const wrap = wrapRef.current
    if (!wrap) return
    const travel = wrap.offsetHeight - window.innerHeight
    const top = wrap.offsetTop + (travel * (index + 0.25)) / posts.length
    window.scrollTo({ top, behavior: 'smooth' })
  }

  if (!posts.length) return null

  return (
    <div ref={wrapRef} className="hero-wrap">
      <div className="hero-stage">
        <h1 className="hero-sentence">
          <span className="hero-half">Kabar sekolah</span>
          <span className="hero-frame-wrap">
            <span ref={frameRef} className="hero-frame">
              <span className="hero-reel" style={{ transform: `translate3d(0, ${-active * step}px, 0)` }}>
                {posts.map((post) => (
                  <img
                    key={post.id}
                    src={post.thumbnail_url}
                    alt={post.title}
                    width="1200"
                    height="675"
                    decoding="async"
                  />
                ))}
              </span>
            </span>
            <span className="hero-caption">
              <span>{posts[active]?.categories?.name || 'Sorotan'}</span>
              <Link to={`/berita/${posts[active]?.slug}`}>{posts[active]?.title}</Link>
            </span>
          </span>
          <span className="hero-half">satu halaman</span>
        </h1>

        <p className="hero-support">
          Prestasi, pengumuman, dan kegiatan dari SMA Harapan Bangsa — dibaca siswa, orang tua, dan alumni.
        </p>
        <div className="hero-index" aria-label="Pilih sorotan">
          {posts.map((post, index) => (
            <button
              type="button"
              key={post.id}
              className="hero-dot"
              aria-current={index === active}
              aria-label={`Sorotan ${index + 1}: ${post.title}`}
              onClick={() => jumpTo(index)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
