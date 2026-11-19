import { Link } from 'react-router'

export default function ComingSoonPage({ title }) {
  return (
    <section className="container coming-soon">
      <h1>{title}</h1>
      <p>העמוד הזה עדיין בבנייה. בקרוב יהיה כאן תוכן.</p>
      <Link to="/" className="btn btn-primary">
        חזרה לדף הבית
      </Link>
    </section>
  )
}
