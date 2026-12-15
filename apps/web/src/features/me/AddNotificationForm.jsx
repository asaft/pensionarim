import { useState } from 'react'
import ErrorMessage from '../../components/ErrorMessage'
import { useAddMyNotificationMutation } from './meApi'
import { todayIso } from './todayIso'

const emptyNotice = { title: '', body: '', expiresOn: '' }

// Always open in the private zone. `disabled` greys it out until the member's profile is saved.
export default function AddNotificationForm({ disabled, onAdded, onChange }) {
  const [values, setValues] = useState(emptyNotice)
  const [addNotification, { isLoading, error }] = useAddMyNotificationMutation()

  const handleChange = (e) => {
    const { name, value } = e.target
    onChange()
    setValues((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await addNotification({
        title: values.title.trim(),
        body: values.body.trim(),
        expiresOn: values.expiresOn || null,
      }).unwrap()
      onAdded()
    } catch {
      // Shown through error.
    }
  }

  return (
    <form className="member-form" onSubmit={handleSubmit} aria-labelledby="add-notice-title">
      <h3 id="add-notice-title">פרסום הודעה חדשה</h3>
      {/* A disabled fieldset disables every field and button inside it. */}
      <fieldset className="form-fieldset" disabled={disabled}>
        <div className="form-grid">
          <div className="field field-wide">
            <label htmlFor="notice-title">כותרת</label>
            <input id="notice-title" name="title" value={values.title} onChange={handleChange} required maxLength={200} />
          </div>
          <div className="field field-wide">
            <label htmlFor="notice-body">תוכן ההודעה</label>
            <textarea id="notice-body" name="body" rows={4} value={values.body} onChange={handleChange} required maxLength={2000} />
          </div>
          <div className="field">
            <label htmlFor="notice-expires">להציג עד תאריך (לא חובה)</label>
            <input
              id="notice-expires"
              name="expiresOn"
              type="date"
              min={todayIso()}
              value={values.expiresOn}
              onChange={handleChange}
              aria-describedby="notice-expires-hint"
            />
            <span id="notice-expires-hint" className="field-hint">
              בלי תאריך, ההודעה תוצג מרגע האישור ועד שתוסר.
            </span>
          </div>
        </div>

        <ErrorMessage error={error} />
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? 'שומר…' : 'שליחה לאישור'}
          </button>
        </div>
      </fieldset>
    </form>
  )
}
