import { useState } from 'react'
import { Link } from 'react-router'
import ErrorMessage from '../../components/ErrorMessage'
import { formatPlace } from '../events/formatPlace'
import AddEventForm from './AddEventForm'
import { formatEventDate } from './eventDates'
import { useGetEventTypesQuery, useGetMyEventsQuery } from './meApi'

// The add-event form, always open, and the events the member added.
// Until the profile is saved the form is shown disabled: the server needs a profile to own the event.
export default function MyEvents({ profileSaved }) {
  // Bumped after each add so the form starts empty again.
  const [formKey, setFormKey] = useState(0)
  const [added, setAdded] = useState(false)
  const { data: events = [], isLoading, error } = useGetMyEventsQuery(undefined, { skip: !profileSaved })
  const { data: eventTypes = [], isLoading: typesLoading, error: typesError } = useGetEventTypesQuery()

  return (
    <>
      {!profileSaved && (
        <p className="alert alert-info">כדי להוסיף אירוע, מלאו ושמרו קודם את <Link to="/account">הפרטים האישיים</Link> שלכם.</p>
      )}
      {typesError ? (
        <ErrorMessage error={typesError} />
      ) : (
        <AddEventForm
          key={formKey}
          eventTypes={eventTypes}
          disabled={!profileSaved || typesLoading}
          onAdded={() => {
            setFormKey((k) => k + 1)
            setAdded(true)
          }}
          onChange={() => setAdded(false)}
        />
      )}
      <p className="form-status" role="status">
        {added ? 'האירוע נוסף.' : ''}
      </p>

      {profileSaved && (
        <>
          <h3 className="my-events-title">אירועים שהוספתי</h3>
          {isLoading ? (
            <p className="muted">טוען…</p>
          ) : error ? (
            <ErrorMessage error={error} />
          ) : events.length === 0 ? (
            <p className="muted">עדיין לא הוספתם אירועים.</p>
          ) : (
            <ul className="my-events">
              {events.map((event) => (
                <li key={event.id} className="my-event">
                  <span className="card-category">{event.type?.name}</span>
                  <h4>{event.title}</h4>
                  {event.subtitle && <p>{event.subtitle}</p>}
                  <p className="muted">
                    <time dateTime={event.dateStart}>{formatEventDate(event.dateStart)}</time>
                    {formatPlace(event) && ` · ${formatPlace(event)}`}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  )
}
