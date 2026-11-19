import { Link } from 'react-router'

export default function ArticleCard({ article }) {
  return (
    <Link to={`/magazine/${article.slug}`} className="card">
      <div className={`card-thumb theme-${article.theme}`}>
        <span className="card-category">{article.category}</span>
      </div>
      <div className="card-body">
        <h3>{article.title}</h3>
        <p>{article.teaser}</p>
      </div>
    </Link>
  )
}
