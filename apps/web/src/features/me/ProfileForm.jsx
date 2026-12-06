import { useState } from 'react'
import ErrorMessage from '../../components/ErrorMessage'
import { useSaveMeMutation } from './meApi'

// The member's details. `profile` is null until the first save; then the form starts from Clerk's name and email.
export default function ProfileForm({ profile, defaults }) {
  const [values, setValues] = useState(() => ({
    firstName: profile?.firstName ?? defaults.firstName ?? '',
    lastName: profile?.lastName ?? defaults.lastName ?? '',
    gender: profile?.gender ?? '',
    birthDate: profile?.birthDate ?? '',
    phoneNumber: profile?.phoneNumber ?? '',
    email: profile?.email ?? defaults.email ?? '',
  }))
  const [saved, setSaved] = useState(false)
  const [saveMe, { isLoading, error }] = useSaveMeMutation()

  const handleChange = (e) => {
    const { name, value } = e.target
    setSaved(false)
    setValues((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await saveMe({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        gender: values.gender,
        birthDate: values.birthDate,
        phoneNumber: values.phoneNumber.trim(),
        email: values.email.trim() || null,
      }).unwrap()
      setSaved(true)
    } catch {
      // Shown through error.
    }
  }

  return (
    <form className="member-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="firstName">שם פרטי</label>
          <input id="firstName" name="firstName" value={values.firstName} onChange={handleChange} required maxLength={100} autoComplete="given-name" />
        </div>
        <div className="field">
          <label htmlFor="lastName">שם משפחה</label>
          <input id="lastName" name="lastName" value={values.lastName} onChange={handleChange} required maxLength={100} autoComplete="family-name" />
        </div>
        <fieldset className="field">
          <legend>מין</legend>
          <div className="radio-row">
            <label>
              <input type="radio" name="gender" value="male" checked={values.gender === 'male'} onChange={handleChange} required />
              גבר
            </label>
            <label>
              <input type="radio" name="gender" value="female" checked={values.gender === 'female'} onChange={handleChange} />
              אישה
            </label>
          </div>
        </fieldset>
        <div className="field">
          <label htmlFor="birthDate">תאריך לידה</label>
          <input id="birthDate" name="birthDate" type="date" value={values.birthDate} onChange={handleChange} required autoComplete="bday" />
        </div>
        <div className="field">
          <label htmlFor="phoneNumber">טלפון</label>
          <input
            id="phoneNumber"
            name="phoneNumber"
            type="tel"
            dir="ltr"
            value={values.phoneNumber}
            onChange={handleChange}
            required
            pattern="\+?[\d\s\-]{9,20}"
            title="מספר טלפון, למשל 050-1234567"
            autoComplete="tel"
          />
        </div>
        <div className="field">
          <label htmlFor="email">דוא״ל (לא חובה)</label>
          <input id="email" name="email" type="email" dir="ltr" value={values.email} onChange={handleChange} maxLength={255} autoComplete="email" />
        </div>
      </div>

      <ErrorMessage error={error} />
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? 'שומר…' : 'שמירת הפרטים'}
        </button>
        <p className="form-status" role="status">
          {saved ? 'הפרטים נשמרו.' : ''}
        </p>
      </div>
    </form>
  )
}
