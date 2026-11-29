import { formatNumber } from '../../utils/formatDate'

export default function Pagination({ page, pageSize, total, onChange }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (pages <= 1) return <p className="result-meta">{formatNumber(total)} berita ditemukan.</p>

  const first = (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mt-10 result-meta">
      <span>{formatNumber(first)}–{formatNumber(last)} dari {formatNumber(total)} berita</span>
      <div className="flex gap-2">
        <button className="filter-chip" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Sebelumnya
        </button>
        <button className="filter-chip" disabled={page >= pages} onClick={() => onChange(page + 1)}>
          Berikutnya
        </button>
      </div>
    </div>
  )
}
