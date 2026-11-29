import { Link } from 'react-router-dom'
import CategoryBadge from './CategoryBadge'
import { formatDate } from '../../utils/formatDate'

export default function NewsCard({ post }) {
  return (
    <Link className="news-card" to={`/berita/${post.slug}`}>
      {post.thumbnail_url ? (
        <img src={post.thumbnail_url} alt="" width="800" height="600" loading="lazy" decoding="async" />
      ) : (
        <div className="w-full aspect-[4/3] bg-surface" aria-hidden="true" />
      )}
      <CategoryBadge category={post.categories} />
      <h2>{post.title}</h2>
      <p>{post.excerpt}</p>
      <p className="text-[16px]">{formatDate(post.published_at)}</p>
    </Link>
  )
}
