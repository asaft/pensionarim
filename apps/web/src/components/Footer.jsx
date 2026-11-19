import { Link } from 'react-router'
import { footerLinks } from '../navigation'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <div className="logo-name">פנסיונרים</div>
          <p>קהילה, לימוד וחברותא לגיל הזהב</p>
        </div>
        <ul className="footer-links">
          {footerLinks.map(({ path, label }) => (
            <li key={path}>
              <Link to={`/${path}`}>{label}</Link>
            </li>
          ))}
        </ul>
        <button type="button" className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          חזרה למעלה ↑
        </button>
      </div>
    </footer>
  )
}
