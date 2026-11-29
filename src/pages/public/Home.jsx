import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { getPosts, getCategories } from '../../lib/api'
import { formatDate } from '../../utils/formatDate'
import HeroReel from '../../components/news/HeroReel'
import Reveal from '../../components/common/Reveal'
import Loader from '../../components/common/Loader'
import Footer from '../../components/common/Footer'

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [posts, setPosts] = useState([])
  const [categories, setCategories] = useState([])
  const [activeCategory, setActiveCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    setLoading(true)
    Promise.all([
      getPosts({ status: 'published', featured: true, limit: 3 }),
      getPosts({ status: 'published', categorySlug: activeCategory || undefined, limit: 6 }),
      getCategories(),
      getPosts({ status: 'published', limit: 18 }),
    ])
      .then(([headlines, latest, cats, archive]) => {
        if (!alive) return
        const withImages = headlines.posts.filter((post) => post.thumbnail_url)
        archive.posts.forEach((post) => {
          if (withImages.length < 3 && post.thumbnail_url && !withImages.some((item) => item.id === post.id)) {
            withImages.push(post)
          }
        })
        setFeatured(withImages.slice(0, 3))
        setPosts(latest.posts)
        setCategories(cats)
        setError('')
      })
      .catch(() => alive && setError('Berita belum dapat dimuat. Coba muat ulang halaman.'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [activeCategory])

  return (
    <>
      {loading ? (
        <div className="page-frame pt-16"><Loader rows={5} /></div>
      ) : (
        <>
          <HeroReel posts={featured} />

          <section className="section page-frame" id="berita">
            <Reveal as="h2" className="section-heading" style={{ marginLeft: '3vw' }}>
              Kabar terbaru sekolah
            </Reveal>
            {error && <p className="error-note">{error}</p>}
            <div className="statement-grid">
              <Reveal className="statement-copy" delay={80}>
                <div className="filter-chips mb-8" role="group" aria-label="Filter kategori">
                  <button
                    type="button"
                    className="filter-chip"
                    aria-pressed={!activeCategory}
                    onClick={() => setActiveCategory('')}
                  >
                    Semua
                  </button>
                  {categories.map((category) => (
                    <button
                      type="button"
                      key={category.id}
                      className="filter-chip"
                      aria-pressed={activeCategory === category.slug}
                      onClick={() => setActiveCategory(category.slug)}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
                <Link className="btn btn-outline mb-8" to="/cari">Cari arsip berita</Link>
                <img
                  className="statement-photo"
                  src="/images/the-atmosphere-of-a-junior-high-school.jpg"
                  alt="Suasana kegiatan belajar di dalam kelas"
                  width="800" height="1000" loading="lazy" decoding="async"
                />
              </Reveal>

              <div className="statement-list">
                <p className="statement-note">
                  Diperbarui {formatDate(posts[0]?.published_at)} · {posts.length} tulisan ditampilkan
                </p>
                <div className="news-list">
                  {posts.length === 0 && (
                    <div className="empty-slot">Belum ada berita pada kategori ini.</div>
                  )}
                  {posts.map((post, index) => (
                    <Reveal key={post.id} delay={index * 70}>
                      <Link className="news-row" to={`/berita/${post.slug}`}>
                        <span className="row-kind">{post.categories?.name || 'Berita'}</span>
                        <span className="row-title">{post.title}</span>
                        <span className="row-meta">
                          {formatDate(post.published_at, 'short')}
                          <ArrowUpRight size={17} strokeWidth={1.5} aria-hidden="true" />
                        </span>
                      </Link>
                    </Reveal>
                  ))}
                </div>
                <Link className="btn btn-outline mt-8" to="/cari">Lihat semua berita</Link>
              </div>
            </div>
          </section>

          <section className="stack-section overflow-hidden" aria-labelledby="stack-title">
            <div className="page-frame">
              <Reveal className="stack-type">
                <Link to="/kategori/prestasi">Prestasi</Link>
                <h2 id="stack-title">Pengumuman</h2>
                <Link className="tone-mid" to="/kategori/kegiatan-osis">Kegiatan OSIS</Link>
              </Reveal>
              <img
                className="stack-object"
                src="/images/2012-first-robotics-competition-palmetto-regional-6874516928.jpg"
                alt="Siswa merakit dan menguji robot dalam kompetisi"
                width="1200" height="800" loading="lazy" decoding="async"
              />
              <Reveal className="stack-facts" delay={90}>
                <p>
                  Portal ini merangkum apa yang terjadi di sekolah: prestasi yang diraih siswa,
                  pengumuman yang perlu diketahui orang tua, dan kegiatan yang dijalankan OSIS.
                </p>
                <p>
                  Tulisan disusun oleh guru dan jurnalis siswa, lalu diperiksa oleh Humas sebelum
                  diterbitkan agar informasi tetap akurat.
                </p>
              </Reveal>
            </div>
          </section>

          <section className="dropcap-section page-frame" id="tentang">
            <Reveal as="h2" className="section-heading">Tentang portal ini</Reveal>
            <div className="dropcap-grid">
              <Reveal className="dropcap-facts" delay={70}>
                <div><strong className="text-ink block">Dikelola</strong>Humas sekolah</div>
                <div><strong className="text-ink block">Ditulis</strong>OSIS &amp; guru</div>
                <div><strong className="text-ink block">Diterbitkan</strong>Setiap pekan</div>
              </Reveal>
              <Reveal className="dropcap-body" delay={100}>
                <p className="dropcap-text">
                  <img
                    className="dropcap-portrait"
                    src="/images/i-love-reading-18948829454.jpg"
                    alt="Dua siswa membaca buku di sudut baca kelas"
                    width="400" height="400" loading="lazy" decoding="async"
                  />
                  SMA Harapan Bangsa menerbitkan kabarnya sendiri. Prestasi dibaca sebagai jejak
                  kerja siswa dan pembimbingnya. Pengumuman dikumpulkan di satu tempat.
                </p>
                <p className="dropcap-text mt-6">
                  Halaman ini dibangun sebagai ruang publik: siapa pun dapat membaca tanpa login,
                  sementara penulis masuk melalui panel redaksi untuk menyusun dan mengirim tulisan.
                </p>
                <Link className="btn btn-outline mt-8" to="/tentang">Baca pedoman redaksi</Link>
              </Reveal>
            </div>
          </section>

          <section className="contact-band page-frame">
            <Reveal as="p" className="contact-statement">
              Punya kabar dari kelas atau klub? Kirim ke Humas sekolah.
            </Reveal>
            <Reveal className="contact-photo" delay={70}>
              <img
                src="/images/upacara-bendera-hari-senin.jpg"
                alt="Barisan siswa saat upacara bendera hari Senin"
                width="320" height="320" loading="lazy" decoding="async"
              />
            </Reveal>
            <Reveal className="contact-links" delay={110}>
              <p className="contact-question">Butuh informasi?</p>
              <a className="contact-link" href="mailto:humas@harapanbangsa.sch.id">humas@harapanbangsa.sch.id</a>
              <Link className="contact-link" to="/kategori/pengumuman">Lihat pengumuman</Link>
              <p className="text-[16px] text-muted mt-4">Dibalas pada hari kerja, 08.00–15.00.</p>
            </Reveal>
          </section>

          <Footer />
        </>
      )}
    </>
  )
}
