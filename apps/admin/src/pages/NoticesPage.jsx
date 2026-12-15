import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useGetNoticesQuery, useSetNoticeStatusMutation } from '../features/notices/noticesApi'
import { formatDateTime } from '../features/events/eventDates'
import { formatDate } from '../features/users/userFormat'
import ErrorMessage from '../components/ErrorMessage'

// Filters, in display order. The value goes in the URL (?status=approved); pending is the default.
const filters = [
  { status: 'pending', label: 'ממתינות לאישור', empty: 'אין מודעות שממתינות לאישור.' },
  { status: 'approved', label: 'מאושרות', empty: 'אין מודעות מאושרות.' },
  { status: 'rejected', label: 'נדחו', empty: 'אין מודעות שנדחו.' },
]

// Members' notices. Only approved ones are shown on the website.
export default function NoticesPage() {
  const { data: notices = [], isLoading, error } = useGetNoticesQuery(undefined, { refetchOnMountOrArgChange: true })
  const [setStatus, { isLoading: isSaving, error: saveError }] = useSetNoticeStatusMutation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [message, setMessage] = useState('')

  const active = filters.find((f) => f.status === searchParams.get('status')) ?? filters[0]
  const visible = notices.filter((notice) => notice.status === active.status)

  const decide = async (notice, status) => {
    setMessage('')
    try {
      await setStatus({ id: notice.id, status }).unwrap()
      setMessage(
        status === 'approved' ? `המודעה "${notice.title}" אושרה ומוצגת באתר.` : `המודעה "${notice.title}" נדחתה ואינה מוצגת באתר.`,
      )
    } catch {
      // Shown through saveError.
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>מודעות</h1>
      </div>
      <p className="muted">רק מודעות מאושרות מוצגות בלוח המודעות באתר.</p>

      <div className="filters" role="group" aria-label="סינון לפי סטטוס">
        {filters.map(({ status, label }) => (
          <button
            key={status}
            type="button"
            className="button"
            aria-pressed={status === active.status}
            onClick={() => {
              setMessage('')
              setSearchParams(status === 'pending' ? {} : { status }, { replace: true })
            }}
          >
            {label} ({notices.filter((n) => n.status === status).length})
          </button>
        ))}
      </div>

      <ErrorMessage error={error ?? saveError} />
      <p className="status-message" role="status">
        {message}
      </p>

      {visible.length === 0 ? (
        !error && <p className="muted">{isLoading ? 'טוען…' : active.empty}</p>
      ) : (
        <ul className="notices">
          {visible.map((notice) => (
            <li key={notice.id} className="notice">
              <h2>{notice.title}</h2>
              <p className="muted">
                {notice.user && `${notice.user.firstName} ${notice.user.lastName} · `}
                נשלחה ב־{formatDateTime(notice.createdAt)}
                {notice.expiresOn && ` · להציג עד ${formatDate(notice.expiresOn)}`}
              </p>
              <p className="notice-body">{notice.body}</p>
              <div className="notice-actions">
                {notice.status !== 'approved' && (
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => decide(notice, 'approved')}
                    disabled={isSaving}
                    aria-label={`אישור המודעה ${notice.title}`}
                  >
                    אישור
                  </button>
                )}
                {notice.status !== 'rejected' && (
                  <button
                    type="button"
                    className="button button-danger"
                    onClick={() => decide(notice, 'rejected')}
                    disabled={isSaving}
                    aria-label={`${notice.status === 'approved' ? 'הסרה מהאתר של' : 'דחיית'} המודעה ${notice.title}`}
                  >
                    {notice.status === 'approved' ? 'הסרה מהאתר' : 'דחייה'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
