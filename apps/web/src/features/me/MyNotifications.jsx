import { useState } from 'react'
import ErrorMessage from '../../components/ErrorMessage'
import AddNotificationForm from './AddNotificationForm'
import { useGetMyNotificationsQuery } from './meApi'
import { formatDateOnly, todayIso } from './todayIso'

// The form for posting a community notice, always open, and the notices the member posted.
// Until the profile is saved the form is shown disabled: every notice needs an author.
export default function MyNotifications({ profileSaved }) {
  // Bumped after each post so the form starts empty again.
  const [formKey, setFormKey] = useState(0)
  const [added, setAdded] = useState(false)
  const { data: notices = [], isLoading, error } = useGetMyNotificationsQuery(undefined, { skip: !profileSaved })
  const today = todayIso()

  return (
    <>
      {!profileSaved && (
        <p className="alert alert-info">כדי לפרסם הודעה, מלאו קודם את הפרטים שלכם למעלה ושמרו.</p>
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
        {added ? 'ההודעה פורסמה.' : ''}
      </p>

      {profileSaved && (
        <>
          <h3 className="my-notices-title">הודעות שפרסמתי</h3>
          {isLoading ? (
            <p className="muted">טוען…</p>
          ) : error ? (
            <ErrorMessage error={error} />
          ) : notices.length === 0 ? (
            <p className="muted">עדיין לא פרסמתם הודעות.</p>
          ) : (
            <ul className="my-events">
              {notices.map((notice) => {
                const expired = notice.expiresOn && notice.expiresOn < today
                return (
                  <li key={notice.id} className="my-event">
                    <h4>{notice.title}</h4>
                    <p className="notice-body">{notice.body}</p>
                    <p className="muted">
                      {notice.expiresOn
                        ? `${expired ? 'הסתיימה ב־' : 'מוצגת עד '}${formatDateOnly(notice.expiresOn)}`
                        : 'מוצגת ללא הגבלת זמן'}
                    </p>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </>
  )
}
