import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  useCreateUserMutation,
  useGetUserQuery,
  useUpdateUserMutation,
} from '../features/users/usersApi'
import { genderLabels, roleLabels } from '../features/users/userFormat'
import ErrorMessage from '../components/ErrorMessage'

const emptyUser = { firstName: '', lastName: '', gender: '', birthDate: '', phoneNumber: '', role: 'user' }

export default function UserFormPage() {
  const { id } = useParams()
  const isEdit = id !== undefined
  const { data: user, isLoading, error: loadError } = useGetUserQuery(Number(id), { skip: !isEdit })

  if (isEdit && isLoading) return <p className="muted">טוען…</p>
  if (isEdit && loadError) return <ErrorMessage error={loadError} />

  // key resets the form state when switching between users.
  return <UserForm key={id ?? 'new'} user={user} />
}

function UserForm({ user }) {
  const navigate = useNavigate()
  const isEdit = Boolean(user)
  const [values, setValues] = useState(() =>
    user
      ? {
          firstName: user.firstName,
          lastName: user.lastName,
          gender: user.gender,
          birthDate: user.birthDate,
          phoneNumber: user.phoneNumber,
          role: user.role ?? 'user',
        }
      : emptyUser,
  )
  const [createUser, createState] = useCreateUserMutation()
  const [updateUser, updateState] = useUpdateUserMutation()
  const { isLoading: isSaving, error } = isEdit ? updateState : createState

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const body = { ...values, firstName: values.firstName.trim(), lastName: values.lastName.trim() }
    try {
      if (isEdit) {
        await updateUser({ id: user.id, ...body }).unwrap()
      } else {
        await createUser(body).unwrap()
      }
      navigate('/users')
    } catch {
      // Shown through error.
    }
  }

  return (
    <>
      <h1>{isEdit ? `עריכת ${user.firstName} ${user.lastName}` : 'הוספת משתמש'}</h1>
      <ErrorMessage error={error} />
      <form className="form" onSubmit={handleSubmit}>
        <label>
          שם פרטי
          <input name="firstName" value={values.firstName} onChange={handleChange} required maxLength={100} />
        </label>
        <label>
          שם משפחה
          <input name="lastName" value={values.lastName} onChange={handleChange} required maxLength={100} />
        </label>
        <fieldset>
          <legend>מגדר</legend>
          {Object.entries(genderLabels).map(([value, label]) => (
            <label key={value} className="radio">
              <input
                type="radio"
                name="gender"
                value={value}
                checked={values.gender === value}
                onChange={handleChange}
                required
              />
              {label}
            </label>
          ))}
        </fieldset>
        <label>
          תאריך לידה
          <input type="date" name="birthDate" value={values.birthDate} onChange={handleChange} required />
        </label>
        <label>
          טלפון
          <input
            type="tel"
            name="phoneNumber"
            dir="ltr"
            value={values.phoneNumber}
            onChange={handleChange}
            required
            pattern="\+?[0-9\s\-]{9,20}"
            title="ספרות בלבד, אפשר עם מקפים או רווחים, למשל 050-1234567"
          />
        </label>
        <label>
          תפקיד
          <select name="role" value={values.role} onChange={handleChange} required>
            {Object.entries(roleLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="form-actions">
          <button type="submit" className="button button-primary" disabled={isSaving}>
            {isSaving ? 'שומר…' : 'שמירה'}
          </button>
          <Link to="/users" className="button">
            ביטול
          </Link>
        </div>
      </form>
    </>
  )
}
