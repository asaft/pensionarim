import { Link } from 'react-router'
import ShabbatTimes from '../components/ShabbatTimes'
import { entryTiles, onlineMembers, recommended } from '../content/homeContent'

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <h1>בחברה טובה, הכל משמח יותר</h1>
            <p>
              שיעורי תורה והרצאות, חוגי כושר נפרדים לנשים ולגברים, טיולים בכשרות מהודרת, חברים
              חדשים ושידוכים. קהילה אחת לגיל הזהב.
            </p>
            <div className="hero-actions">
              <Link to="/join" className="btn btn-gold">
                הצטרפות חינם
              </Link>
              <Link to="/about" className="btn btn-ghost">
                מי אנחנו
              </Link>
            </div>
          </div>
          <ShabbatTimes />
        </div>
      </section>

      <section className="container section">
        <h2 className="section-title">מתחילים כאן</h2>
        <ul className="tiles">
          {entryTiles.map((tile) => (
            <li key={tile.to}>
              <Link to={tile.to} className={`tile theme-${tile.theme}`}>
                <span className="tile-verb">{tile.verb}</span>
                <span className="tile-title">{tile.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container section">
        <h2 className="section-title">מומלצים</h2>
        <ul className="cards">
          {recommended.map((item) => (
            <li key={item.id}>
              <Link to={item.to} className={`card${item.promo ? ' card-promo' : ''}`}>
                <div className={`card-thumb theme-${item.theme}`}>
                  <span className="card-category">{item.category}</span>
                </div>
                <div className="card-body">
                  <h3>{item.title}</h3>
                  <p>{item.teaser}</p>
                  {item.cta && <span className="card-cta">{item.cta} ←</span>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container section">
        <h2 className="section-title">מחוברים עכשיו</h2>
        <ul className="members">
          {onlineMembers.map((member) => (
            <li key={member.id}>
              <Link to="/communities" className="member">
                <span className="avatar" aria-hidden="true">
                  {member.name[0]}
                </span>
                <span className="member-name">{member.name}</span>
                <span className="member-city">{member.city}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="join-band">
        <div className="container join-inner">
          <div>
            <h2>מצטרפים לקהילה</h2>
            <p>ההרשמה חינם. מנוי פרימיום פותח את כל השיעורים המוקלטים והנחות בטיולים.</p>
          </div>
          <Link to="/join" className="btn btn-gold">
            להרשמה
          </Link>
        </div>
      </section>
    </>
  )
}
