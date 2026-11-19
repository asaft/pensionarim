import { useDispatch, useSelector } from 'react-redux'
import { Link, NavLink, useNavigate } from 'react-router'
import {
  decreaseFont,
  increaseFont,
  toggleContrast,
} from '../features/accessibility/accessibilitySlice'
import { sections } from '../navigation'

const hebrewDate = new Intl.DateTimeFormat('he-IL-u-ca-hebrew', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
}).format(new Date())

export default function Header() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const highContrast = useSelector((state) => state.accessibility.highContrast)

  function handleSearch(event) {
    event.preventDefault()
    const q = new FormData(event.currentTarget).get('q').trim()
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <header className="site-header">
      <div className="utility-bar">
        <div className="container utility-inner">
          <span className="hebrew-date">{hebrewDate}</span>
          <div className="utility-actions">
            <div className="a11y-controls" role="group" aria-label="נגישות">
              <button type="button" onClick={() => dispatch(decreaseFont())} aria-label="הקטנת גופן">
                א-
              </button>
              <button type="button" onClick={() => dispatch(increaseFont())} aria-label="הגדלת גופן">
                א+
              </button>
              <button
                type="button"
                onClick={() => dispatch(toggleContrast())}
                aria-pressed={highContrast}
              >
                ניגודיות
              </button>
            </div>
            <Link to="/login">כניסה</Link>
            <Link to="/join" className="utility-join">
              הרשמה
            </Link>
          </div>
        </div>
      </div>

      <div className="container brand-bar">
        <Link to="/" className="logo">
          <span className="logo-name">פנסיונרים</span>
          <span className="logo-tagline">קהילה דתית לגיל הזהב</span>
        </Link>
        <form className="search" role="search" onSubmit={handleSearch}>
          <input type="search" name="q" placeholder="חיפוש באתר" aria-label="חיפוש באתר" />
          <button type="submit">חיפוש</button>
        </form>
      </div>

      <nav className="main-nav" aria-label="ניווט ראשי">
        <ul className="container">
          <li>
            <NavLink to="/" end>
              ראשי
            </NavLink>
          </li>
          {sections.map(({ path, label }) => (
            <li key={path}>
              <NavLink to={`/${path}`}>{label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
