import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useCreateEventMutation, useGetEventQuery, useUpdateEventMutation } from '../features/events/eventsApi'
import { useGetEventTypesQuery } from '../features/eventTypes/eventTypesApi'
import { fromLocalInput, toLocalInput } from '../features/events/eventDates'
import ErrorMessage from '../components/ErrorMessage'

const emptyEvent = {
  title: '',
  subtitle: '',
  typeId: '',
  dateStart: '',
  dateEnd: '',
  location: '',
  city: '',
  street: '',
  comments: '',
}

export default function EventFormPage() {
  const { id } = useParams()
  const isEdit = id !== undefined
  const { data: event, isLoading, error: loadError } = useGetEventQuery(Number(id), { skip: !isEdit })
  const { data: eventTypes = [], isLoading: typesLoading, error: typesError } = useGetEventTypesQuery()

  if ((isEdit && isLoading) || typesLoading) return <p className="muted">טוען…</p>
  if (isEdit && loadError) return <ErrorMessage error={loadError} />
  if (typesError) return <ErrorMessage error={typesError} />

  // key resets the form state when switching between events.
  return <EventForm key={id ?? 'new'} event={event} eventTypes={eventTypes} />
}

function EventForm({ event, eventTypes }) {
  const navigate = useNavigate()
  const isEdit = Boolean(event)
  const [values, setValues] = useState(() =>
    event
      ? {
          title: event.title,
          subtitle: event.subtitle ?? '',
          typeId: String(event.typeId),
          dateStart: toLocalInput(event.dateStart),
          dateEnd: toLocalInput(event.dateEnd),
          location: event.location ?? '',
          city: event.city ?? '',
          street: event.street ?? '',
          comments: event.comments ?? '',
        }
      : emptyEvent,
  )
  const [createEvent, createState] = useCreateEventMutation()
  const [updateEvent, updateState] = useUpdateEventMutation()
  const { isLoading: isSaving, error } = isEdit ? updateState : createState

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    // Empty optional fields are sent as null so an edit can clear them.
    const body = {
      title: values.title.trim(),
      subtitle: values.subtitle.trim() || null,
      typeId: Number(values.typeId),
      dateStart: fromLocalInput(values.dateStart),
      dateEnd: fromLocalInput(values.dateEnd),
      location: values.location.trim() || null,
      city: values.city.trim() || null,
      street: values.street.trim() || null,
      comments: values.comments.trim() || null,
    }
    try {
      if (isEdit) {
        await updateEvent({ id: event.id, ...body }).unwrap()
      } else {
        await createEvent(body).unwrap()
      }
      navigate('/events')
    } catch {
      // Shown through error.
    }
  }

  if (eventTypes.length === 0) {
    return (
      <>
        <h1>{isEdit ? 'עריכת אירוע' : 'הוספת אירוע'}</h1>
        <p className="alert">
          לפני שמוסיפים אירוע צריך להגדיר לפחות סוג אירוע אחד. <Link to="/event-types">להוספת סוגי אירועים</Link>
        </p>
      </>
    )
  }

  return (
    <>
      <h1>{isEdit ? `עריכת ${event.title}` : 'הוספת אירוע'}</h1>
      <ErrorMessage error={error} />
      <form className="form" onSubmit={handleSubmit}>
        <label>
          כותרת
          <input name="title" value={values.title} onChange={handleChange} required maxLength={200} />
        </label>
        <label>
          כותרת משנה <span className="optional">(לא חובה)</span>
          <input name="subtitle" value={values.subtitle} onChange={handleChange} maxLength={300} />
        </label>
        <label>
          סוג אירוע
          <select name="typeId" value={values.typeId} onChange={handleChange} required>
            <option value="" disabled>
              בחירת סוג…
            </option>
            {eventTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </label>
        <div className="form-row">
          <label>
            התחלה
            <input
              type="datetime-local"
              name="dateStart"
              value={values.dateStart}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            סיום <span className="optional">(לא חובה)</span>
            <input
              type="datetime-local"
              name="dateEnd"
              value={values.dateEnd}
              onChange={handleChange}
              min={values.dateStart || undefined}
            />
          </label>
        </div>
        <div className="form-row">
          <label>
            עיר <span className="optional">(לא חובה)</span>
            <input name="city" value={values.city} onChange={handleChange} maxLength={100} />
          </label>
          <label>
            רחוב ומספר <span className="optional">(לא חובה)</span>
            <input name="street" value={values.street} onChange={handleChange} maxLength={200} />
          </label>
        </div>
        <label>
          שם המקום <span className="optional">(לא חובה)</span>
          <input name="location" value={values.location} onChange={handleChange} maxLength={300} />
        </label>
        <label>
          הערות <span className="optional">(לא חובה)</span>
          <textarea name="comments" value={values.comments} onChange={handleChange} rows={4} maxLength={5000} />
        </label>
        <div className="form-actions">
          <button type="submit" className="button button-primary" disabled={isSaving}>
            {isSaving ? 'שומר…' : 'שמירה'}
          </button>
          <Link to="/events" className="button">
            ביטול
          </Link>
        </div>
      </form>
    </>
  )
}
