import Reveal from '../common/Reveal'

const photos = [
  { src: '/images/upacara-bendera-hari-senin.jpg', alt: 'Barisan siswa saat upacara bendera hari Senin', caption: 'Upacara bendera setiap Senin pagi.' },
  { src: '/images/the-atmosphere-of-a-junior-high-school.jpg', alt: 'Suasana kegiatan belajar di dalam kelas', caption: 'Kegiatan belajar di dalam kelas.' },
  { src: '/images/2012-first-robotics-competition-palmetto-regional-6874516928.jpg', alt: 'Siswa merakit dan menguji robot dalam kompetisi', caption: 'Siswa menguji karya di kompetisi robotika.' },
]

export default function PhotoStrip() {
  return (
    <section className="photo-strip page-frame" aria-labelledby="photo-strip-title">
      <Reveal as="h2" id="photo-strip-title" className="section-heading">Dari arsip sekolah</Reveal>
      <div className="photo-strip-grid">
        {photos.map((photo, index) => (
          <Reveal key={photo.src} className="photo-strip-item" delay={index * 80}>
            <img src={photo.src} alt={photo.alt} width="800" height="600" loading="lazy" decoding="async" />
            <p>{photo.caption}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
