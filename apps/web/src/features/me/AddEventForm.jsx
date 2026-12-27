import { useState } from 'react'
import ErrorMessage from '../../components/ErrorMessage'
import AddressField from './AddressField'
import { fromLocalInput } from './eventDates'
import { useAddMyEventMutation } from './meApi'
import { searchCities, searchStreets } from './streets'

const emptyEvent = { title: '', subtitle: '', typeId: '', dateStart: '', dateEnd: '', city: '', street: '', comments: '' }

// Always open in the private zone. `disabled` greys it out until the member's profile is saved.
export default function AddEventForm({ eventTypes, disabled, onAdded, onChange }) {
  const [values, setValues] = useState(emptyEvent)
  const [addEvent, { isLoading, error }] = useAddMyEventMutation()

  const handleChange = (e) => {
    const { name, value } = e.target
    onChange()
    setValues((current) => ({ ...current, [name]: value }))
  }

  const setAddress = (address) => {
    onChange()
    setValues((current) => ({ ...current, ...address }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await addEvent({
        title: values.title.trim(),
        subtitle: values.subtitle.trim() || null,
        typeId: Number(values.typeId),
        dateStart: fromLocalInput(values.dateStart),
        dateEnd: fromLocalInput(values.dateEnd),
        city: values.city.trim() || null,
        street: values.street.trim() || null,
        comments: values.comments.trim() || null,
      }).unwrap()
      onAdded()
    } catch {
      // Shown through error.
    }
  }

  return (
    <form className="member-form" onSubmit={handleSubmit} aria-labelledby="add-event-title">
      <h3 id="add-event-title">הוספת אירוע חדש</h3>
      {/* A disabled fieldset disables every field and button inside it. */}
      <fieldset className="form-fieldset" disabled={disabled}>
        <div className="form-grid">
          <div className="field field-wide">
            <label htmlFor="event-title">שם האירוע</label>
            <input id="event-title" name="title" value={values.title} onChange={handleChange} required maxLength={200} />
          </div>
          <div className="field field-wide">
            <label htmlFor="event-subtitle">תיאור קצר (לא חובה)</label>
            <input id="event-subtitle" name="subtitle" value={values.subtitle} onChange={handleChange} maxLength={300} />
          </div>
          <div className="field">
            <label htmlFor="event-type">סוג האירוע</label>
            <select id="event-type" name="typeId" value={values.typeId} onChange={handleChange} required>
              <option value="">בחרו סוג</option>
              {eventTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>
          <AddressField
            id="event-city"
            label="עיר (לא חובה)"
            name="city"
            placeholder="לדוגמה: ירושלים"
            value={values.city}
            onChange={(city) => setAddress({ city })}
            search={searchCities}
            onSelect={({ city }) => setAddress({ city })}
            // A street alone doesn't say where the event is.
            required={Boolean(values.street.trim())}
            maxLength={100}
          />
          <AddressField
            id="event-street"
            label="רחוב ומספר (לא חובה)"
            name="street"
            placeholder="לדוגמה: יפו 12"
            value={values.street}
            onChange={(street) => setAddress({ street })}
            search={(text, signal) => searchStreets(text, values.city, signal)}
            // Also fills in the town, for members who start with the street.
            onSelect={({ street, city }) => setAddress({ street, city })}
            maxLength={200}
          />
          <div className="field">
            <label htmlFor="event-start">מתחיל ב־</label>
            <input id="event-start" name="dateStart" type="datetime-local" value={values.dateStart} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="event-end">מסתיים ב־ (לא חובה)</label>
            <input
              id="event-end"
              name="dateEnd"
              type="datetime-local"
              value={values.dateEnd}
              min={values.dateStart || undefined}
              onChange={handleChange}
            />
          </div>
          <div className="field field-wide">
            <label htmlFor="event-comments">פרטים נוספים (לא חובה)</label>
            <textarea id="event-comments" name="comments" rows={4} value={values.comments} onChange={handleChange} maxLength={5000} />
          </div>
        </div>

        <ErrorMessage error={error} />
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? 'שומר…' : 'הוספת האירוע'}
          </button>
        </div>
      </fieldset>
    </form>
  )
}
