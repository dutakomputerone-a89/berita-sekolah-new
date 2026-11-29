const labels = {
  published: 'Terbit',
  draft: 'Draf',
  archived: 'Arsip',
}

export default function StatusPill({ status }) {
  return <span className={`pill pill-${status || 'draft'}`}>{labels[status] || status}</span>
}
