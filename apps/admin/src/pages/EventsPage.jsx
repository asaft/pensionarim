import { useState } from 'react'
import { Link } from 'react-router'
import { useDeleteEventMutation, useGetEventsQuery } from '../features/events/eventsApi'
import { formatDateTime } from '../features/events/eventDates'
import ErrorMessage from '../components/ErrorMessage'

export default function EventsPage() {
  const { data: events = [], isLoading, error } = useGetEventsQuery()
  const [deleteEvent, { isLoading: isDeleting, error: deleteError }] = useDeleteEventMutation()
  const [confirmingId, setConfirmingId] = useState(null)

  const handleDelete = async (id) => {
    try {
      await deleteEvent(id).unwrap()
    } catch {
      // Shown through deleteError.
    }
    setConfirmingId(null)
  }

  return (
    <>
      <div className="page-header">
        <h1>אירועים</h1>
        <Link to="/events/new" className="button button-primary">
          הוספת אירוע
        </Link>
      </div>

      <ErrorMessage error={error ?? deleteError} />

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">כותרת</th>
              <th scope="col">סוג</th>
              <th scope="col">התחלה</th>
              <th scope="col">סיום</th>
              <th scope="col">עיר</th>
              <th scope="col">רחוב</th>
              <th scope="col">שם המקום</th>
              <th scope="col">
                <span className="visually-hidden">פעולות</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 && (
              <tr>
                <td colSpan={8} className="empty-row">
                  {isLoading ? 'טוען…' : error ? 'לא ניתן לטעון את הנתונים.' : 'אין עדיין אירועים.'}
                </td>
              </tr>
            )}
            {events.map((event) => (
              <tr key={event.id}>
                <td>
                  <div>{event.title}</div>
                  {event.subtitle && <div className="muted cell-subtitle">{event.subtitle}</div>}
                </td>
                <td>{event.type?.name}</td>
                <td>{formatDateTime(event.dateStart)}</td>
                <td>{formatDateTime(event.dateEnd)}</td>
                <td>{event.city}</td>
                <td>{event.street}</td>
                <td>{event.location}</td>
                <td className="actions">
                  {confirmingId === event.id ? (
                    <>
                      <span>למחוק את &quot;{event.title}&quot;?</span>
                      <button
                        type="button"
                        className="button button-danger"
                        onClick={() => handleDelete(event.id)}
                        disabled={isDeleting}
                      >
                        כן, למחוק
                      </button>
                      <button type="button" className="button" onClick={() => setConfirmingId(null)}>
                        ביטול
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to={`/events/${event.id}/edit`} className="button" aria-label={`עריכת ${event.title}`}>
                        עריכה
                      </Link>
                      <button
                        type="button"
                        className="button"
                        onClick={() => setConfirmingId(event.id)}
                        aria-label={`מחיקת ${event.title}`}
                      >
                        מחיקה
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
