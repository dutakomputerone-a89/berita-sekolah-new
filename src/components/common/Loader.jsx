export default function Loader({ rows = 4, label = 'Memuat berita' }) {
  return (
    <div role="status" aria-label={label} className="py-8 space-y-5">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="space-y-3">
          <div className="skeleton" style={{ width: `${38 + ((index * 13) % 40)}%`, height: 10 }} />
          <div className="skeleton" style={{ width: '92%', height: 22 }} />
          <div className="skeleton" style={{ width: '64%', height: 14 }} />
        </div>
      ))}
    </div>
  )
}
