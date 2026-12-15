import { Link } from 'react-router'
import { accountPath } from '../auth/clerk'
import ErrorMessage from '../components/ErrorMessage'
import { useGetNotificationsQuery } from '../features/board/boardApi'
import { formatDateOnly } from '../features/me/todayIso'

// The notice board. Lists members' notices after an admin approved them. Wrapped in RequireAuth.
export default function BoardPage() {
  const { data: notices = [], isLoading, error } = useGetNotificationsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  })

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <h1>לוח מודעות</h1>
            <p>הודעות מחברי הקהילה: מניינים, שמחות, בקשות עזרה ועוד.</p>
            <div className="hero-actions">
              <Link to={`${accountPath}?tab=notices`} className="btn btn-gold">
                פרסום מודעה
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <h2 className="section-title">מודעות</h2>
        {isLoading ? (
          <p className="muted" role="status">
            טוען…
          </p>
        ) : error ? (
          <ErrorMessage error={error} />
        ) : notices.length === 0 ? (
          <p className="muted">אין כרגע מודעות בלוח. בדקו שוב בקרוב.</p>
        ) : (
          <ul className="my-events">
            {notices.map((notice) => (
              <li key={notice.id} className="my-event">
                <h3>{notice.title}</h3>
                <p className="notice-body">{notice.body}</p>
                <p className="muted">
                  {notice.author}
                  {notice.expiresOn && ` · בתוקף עד ${formatDateOnly(notice.expiresOn)}`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
