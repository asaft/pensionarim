import { useState } from 'react'
import { Link } from 'react-router'
import ErrorMessage from '../../components/ErrorMessage'
import AddNotificationForm from './AddNotificationForm'
import { useGetMyNotificationsQuery } from './meApi'
import { formatDateOnly, todayIso } from './todayIso'

// Where the notice stands: waiting for an admin, turned down, or on the board.
function noticeStatus({ status, expiresOn }, today) {
  if (status === 'rejected') return 'לא אושרה לפרסום'
  if (expiresOn && expiresOn < today) return `הסתיימה ב־${formatDateOnly(expiresOn)}`
  const until = expiresOn ? `עד ${formatDateOnly(expiresOn)}` : 'ללא הגבלת זמן'
  return status === 'approved' ? `מוצגת באתר ${until}` : `ממתינה לאישור · להצגה ${until}`
}

// The form for posting a community notice, always open, and the notices the member posted.
// Until the profile is saved the form is shown disabled: every notice needs an author.
export default function MyNotifications({ profileSaved }) {
  // Bumped after each post so the form starts empty again.
  const [formKey, setFormKey] = useState(0)
  const [added, setAdded] = useState(false)
  const { data: notices = [], isLoading, error } = useGetMyNotificationsQuery(undefined, {
    skip: !profileSaved,
    // The status changes when an admin decides, so don't rely on the cache.
    refetchOnMountOrArgChange: true,
  })
  const today = todayIso()

  return (
    <>
      {!profileSaved && (
        <p className="alert alert-info">כדי לפרסם הודעה, מלאו ושמרו קודם את <Link to="/account">הפרטים האישיים</Link> שלכם.</p>
      )}
      <AddNotificationForm
        key={formKey}
        disabled={!profileSaved}
        onAdded={() => {
          setFormKey((k) => k + 1)
          setAdded(true)
        }}
        onChange={() => setAdded(false)}
      />
      <p className="form-status" role="status">
        {added ? 'ההודעה נשלחה, ותוצג בלוח המודעות לאחר אישור מנהל האתר.' : ''}
      </p>

      {profileSaved && (
        <>
          <h3 className="my-notices-title">ההודעות שלי</h3>
          {isLoading ? (
            <p className="muted">טוען…</p>
          ) : error ? (
            <ErrorMessage error={error} />
          ) : notices.length === 0 ? (
            <p className="muted">עדיין לא פרסמתם הודעות.</p>
          ) : (
            <ul className="my-events">
              {notices.map((notice) => (
                <li key={notice.id} className="my-event">
                  <h4>{notice.title}</h4>
                  <p className="notice-body">{notice.body}</p>
                  <p className="muted">{noticeStatus(notice, today)}</p>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  )
}
