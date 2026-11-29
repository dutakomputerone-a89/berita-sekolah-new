const full = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const short = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

export function formatDate(value, style = 'full') {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return style === 'short' ? short.format(date) : full.format(date)
}

export function formatNumber(value = 0) {
  return new Intl.NumberFormat('id-ID').format(value)
}
