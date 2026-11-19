import { Link, useParams } from 'react-router'
import ArticleCard from '../components/ArticleCard'
import ComingSoonPage from './ComingSoonPage'
import { findArticle, relatedArticles } from '../content/magazineContent'

export default function ArticlePage() {
  const { slug } = useParams()
  const article = findArticle(slug)

  if (!article) {
    return <ComingSoonPage title="הדף לא נמצא" />
  }

  return (
    <>
      <article className="container article">
        <Link to="/magazine" className="article-back">
          <span aria-hidden="true">→</span> חזרה למגזין
        </Link>
        <header>
          <p className="article-category">{article.category}</p>
          <h1>{article.title}</h1>
          <p className="article-lead">{article.teaser}</p>
          <p className="article-byline">מערכת פנסיונרים</p>
        </header>
        <div className={`article-banner theme-${article.theme}`} aria-hidden="true" />
        <div className="article-body">
          {article.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </article>

      <section className="container section article-related">
        <h2 className="section-title">עוד במגזין</h2>
        <ul className="cards">
          {relatedArticles(article).map((related) => (
            <li key={related.slug}>
              <ArticleCard article={related} />
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
