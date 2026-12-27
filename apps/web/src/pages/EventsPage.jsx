import ErrorMessage from '../components/ErrorMessage'
import { useGetEventsByTypeQuery } from '../features/events/eventsApi'
import { formatPlace } from '../features/events/formatPlace'
import { formatEventDate } from '../features/me/eventDates'

// A section page that lists every event of one type from the server, e.g. the trips page.
export default function EventsPage({ title, intro, typeName }) {
  const { data: events = [], isLoading, error } = useGetEventsByTypeQuery(typeName)

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <h1>{title}</h1>
            {intro && <p>{intro}</p>}
          </div>
        </div>
      </section>

      <section className="container section">
        <h2 className="section-title">{typeName}</h2>
        {isLoading ? (
          <p className="muted" role="status">
            טוען…
          </p>
        ) : error ? (
          <ErrorMessage error={error} />
        ) : events.length === 0 ? (
          <p className="muted">אין כרגע אירועים בנושא הזה. בדקו שוב בקרוב.</p>
        ) : (
          <ul className="my-events">
            {events.map((event) => (
              <li key={event.id} className="my-event">
                <h3>{event.title}</h3>
                {event.subtitle && <p>{event.subtitle}</p>}
                <p className="muted">
                  <time dateTime={event.dateStart}>{formatEventDate(event.dateStart)}</time>
                  {event.dateEnd && (
                    <>
                      {' – '}
                      <time dateTime={event.dateEnd}>{formatEventDate(event.dateEnd)}</time>
                    </>
                  )}
                  {formatPlace(event) && ` · ${formatPlace(event)}`}
                </p>
                {event.comments && <p className="notice-body">{event.comments}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
