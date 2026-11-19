import { Link, useSearchParams } from 'react-router'
import ArticleCard from '../components/ArticleCard'
import { articles, categories } from '../content/magazineContent'

const ALL = 'הכל'

export default function MagazinePage() {
  const [searchParams, setSearchParams] = useSearchParams()

  // The filter lives in the URL so the browser's Back button returns to it from an article.
  const requested = searchParams.get('category')
  const active = categories.includes(requested) ? requested : ALL

  function selectCategory(category) {
    setSearchParams(category === ALL ? {} : { category }, {
      replace: true,
      preventScrollReset: true,
    })
  }

  const featured = active === ALL ? articles.find((article) => article.featured) : null
  const listed = articles.filter(
    (article) => article !== featured && (active === ALL || article.category === active),
  )
  const shownCount = listed.length + (featured ? 1 : 0)

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <h1>המגזין</h1>
            <p>
              כתבות על בריאות, משפחה, זוגיות, יהדות וטיולים. קריאה טובה לשבת, לגיל הזהב ולכל מי
              שסקרן ללמוד עוד.
            </p>
          </div>
        </div>
      </section>

      <div className="container magazine-filters">
        <div className="filter-pills" role="group" aria-label="סינון כתבות לפי נושא">
          {[ALL, ...categories].map((category) => (
            <button
              key={category}
              type="button"
              className="filter-pill"
              aria-pressed={category === active}
              onClick={() => selectCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <p className="filter-count" role="status">
          מוצגות {shownCount} כתבות
        </p>
      </div>

      {featured && (
        <section className="container section">
          <h2 className="section-title">הכתבה המובילה</h2>
          <Link to={`/magazine/${featured.slug}`} className="feature-card">
            <div className={`feature-thumb theme-${featured.theme}`}>
              <span className="card-category">{featured.category}</span>
            </div>
            <div className="feature-body">
              <h3>{featured.title}</h3>
              <p>{featured.teaser}</p>
              <span className="feature-cta">
                לקריאת הכתבה <span aria-hidden="true">←</span>
              </span>
            </div>
          </Link>
        </section>
      )}

      <section className="container section">
        <h2 className="section-title">{active === ALL ? 'כתבות נוספות' : active}</h2>
        <ul className="cards">
          {listed.map((article) => (
            <li key={article.slug}>
              <ArticleCard article={article} />
            </li>
          ))}
        </ul>
      </section>

      <section className="join-band">
        <div className="container join-inner">
          <div>
            <h2>נהניתם לקרוא?</h2>
            <p>הצטרפו לקהילה בחינם, ותוכלו גם לפגוש חברים, ללמוד ולטייל יחד.</p>
          </div>
          <Link to="/join" className="btn btn-gold">
            להרשמה
          </Link>
        </div>
      </section>
    </>
  )
}
