import { useRef } from 'react'
import { useSearchParams } from 'react-router'
import { useUser } from '@clerk/react'
import ErrorMessage from '../components/ErrorMessage'
import ProfileForm from '../features/me/ProfileForm'
import MyEvents from '../features/me/MyEvents'
import MyNotifications from '../features/me/MyNotifications'
import { useGetMeQuery } from '../features/me/meApi'

// Side-menu tabs. The id goes in the URL (?tab=events) so Back and reload keep the open tab.
const tabs = [
  { id: 'profile', label: 'פרטים אישיים' },
  { id: 'notices', label: 'מודעות' },
  { id: 'events', label: 'אירועים' },
]

// The private zone: a side menu with the member's details, notices and events. Wrapped in RequireAuth.
export default function AccountPage() {
  const { user } = useUser()
  const { data: profile, isLoading, error } = useGetMeQuery()
  // 404: signed in, but the details haven't been saved yet.
  const isNew = error?.status === 404
  const [searchParams, setSearchParams] = useSearchParams()
  const tabRefs = useRef({})

  const requested = searchParams.get('tab')
  const active = tabs.some((t) => t.id === requested) ? requested : 'profile'

  function selectTab(id, focus = false) {
    setSearchParams(id === 'profile' ? {} : { tab: id }, { replace: true, preventScrollReset: true })
    if (focus) tabRefs.current[id]?.focus()
  }

  // Tabs keyboard pattern: arrows move between tabs, Home/End jump to the ends.
  // The menu is a column on wide screens and a row on phones, so both arrow pairs work (RTL: Left is next).
  function onTabKeyDown(event) {
    const index = tabs.findIndex((t) => t.id === active)
    const next = {
      ArrowDown: (index + 1) % tabs.length,
      ArrowLeft: (index + 1) % tabs.length,
      ArrowUp: (index - 1 + tabs.length) % tabs.length,
      ArrowRight: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    selectTab(tabs[next].id, true)
  }

  const defaults = {
    firstName: user?.firstName,
    lastName: user?.lastName,
    email: user?.primaryEmailAddress?.emailAddress,
  }
  const name = profile?.firstName ?? user?.firstName

  const panels = {
    profile: (
      <>
        {isNew && <p className="alert alert-info">כדי להתחיל, מלאו את הפרטים ושמרו.</p>}
        {/* key starts the form fresh once the first save creates the profile. */}
        <ProfileForm key={profile?.id ?? 'new'} profile={profile ?? null} defaults={defaults} />
      </>
    ),
    notices: (
      <>
        <p className="muted">
          הודעות לקהילה, שחברים אחרים באתר יראו. למשל: מחפשים מניין, הזמנה לשמחה או בקשת עזרה.
          כל הודעה מוצגת בלוח המודעות לאחר אישור מנהל האתר.
        </p>
        <MyNotifications profileSaved={!isNew} />
      </>
    ),
    events: <MyEvents profileSaved={!isNew} />,
  }
  const activeTab = tabs.find((t) => t.id === active)

  return (
    <section className="container account-page">
      <h1>האזור האישי</h1>
      <p className="account-greeting">
        {name ? `שלום ${name}, ` : ''}כאן אפשר לעדכן את הפרטים שלכם, להוסיף אירועים ולפרסם הודעות לקהילה.
      </p>

      {isLoading ? (
        <p className="muted">טוען…</p>
      ) : error && !isNew ? (
        <ErrorMessage error={error} />
      ) : (
        <div className="account-layout">
          <div className="account-menu" role="tablist" aria-label="האזור האישי">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                ref={(el) => (tabRefs.current[tab.id] = el)}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={tab.id === active}
                aria-controls={`panel-${tab.id}`}
                tabIndex={tab.id === active ? 0 : -1}
                className="account-tab"
                onClick={() => selectTab(tab.id)}
                onKeyDown={onTabKeyDown}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <section
            className="panel account-panel"
            role="tabpanel"
            id={`panel-${active}`}
            aria-labelledby={`tab-${active}`}
          >
            <h2>{activeTab.label}</h2>
            {panels[active]}
          </section>
        </div>
      )}
    </section>
  )
}
