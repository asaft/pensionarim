import { NavLink, Outlet } from 'react-router'
import { sections } from '../navigation'

export default function Layout() {
  return (
    <div className="layout">
      <a className="skip-link" href="#main">
        דילוג לתוכן
      </a>
      <aside className="sidebar">
        <NavLink to="/" className="brand" end>
          פנסיונרים <span className="brand-tag">ניהול</span>
        </NavLink>
        <nav aria-label="ניווט ראשי">
          <ul>
            <li>
              <NavLink to="/" end>
                <span aria-hidden="true">🏠</span> לוח בקרה
              </NavLink>
            </li>
            {sections.map(({ path, label, icon }) => (
              <li key={path}>
                <NavLink to={`/${path}`}>
                  <span aria-hidden="true">{icon}</span> {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main id="main" className="main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
