import { useUser } from '@clerk/react'
import ErrorMessage from '../components/ErrorMessage'
import ProfileForm from '../features/me/ProfileForm'
import MyEvents from '../features/me/MyEvents'
import MyNotifications from '../features/me/MyNotifications'
import { useGetMeQuery } from '../features/me/meApi'

// The private zone: the member's details and the events they added. Wrapped in RequireAuth.
export default function AccountPage() {
  const { user } = useUser()
  const { data: profile, isLoading, error } = useGetMeQuery()
  // 404: signed in, but the details haven't been saved yet.
  const isNew = error?.status === 404

  const defaults = {
    firstName: user?.firstName,
    lastName: user?.lastName,
    email: user?.primaryEmailAddress?.emailAddress,
  }
  const name = profile?.firstName ?? user?.firstName

  return (
    <section className="container account-page">
      <h1>האזור האישי</h1>
      <p className="account-greeting">{name ? `שלום ${name}, ` : ''}כאן אפשר לעדכן את הפרטים שלכם, להוסיף אירועים ולפרסם הודעות לקהילה.</p>

      {isLoading ? (
        <p className="muted">טוען…</p>
      ) : error && !isNew ? (
        <ErrorMessage error={error} />
      ) : (
        <>
          <section className="panel" aria-labelledby="profile-title">
            <h2 id="profile-title">הפרטים שלי</h2>
            {isNew && <p className="alert alert-info">כדי להתחיל, מלאו את הפרטים ושמרו.</p>}
            {/* key starts the form fresh once the first save creates the profile. */}
            <ProfileForm key={profile?.id ?? 'new'} profile={profile ?? null} defaults={defaults} />
          </section>

          <section className="panel" aria-labelledby="events-title">
            <h2 id="events-title">האירועים שלי</h2>
            <MyEvents profileSaved={!isNew} />
          </section>

          <section className="panel" aria-labelledby="notifications-title">
            <h2 id="notifications-title">ההודעות שלי</h2>
            <p className="muted">הודעות לקהילה, שחברים אחרים באתר יראו. למשל: מחפשים מניין, הזמנה לשמחה או בקשת עזרה.</p>
            <MyNotifications profileSaved={!isNew} />
          </section>
        </>
      )}
    </section>
  )
}
