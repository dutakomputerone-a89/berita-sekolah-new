import { Link } from 'react-router-dom'

export default function CategoryBadge({ category, className = '' }) {
  if (!category) return null
  return (
    <Link
      className={`card-kicker ${className}`}
      to={`/kategori/${category.slug}`}
      onClick={(event) => event.stopPropagation()}
    >
      {category.name}
    </Link>
  )
}
