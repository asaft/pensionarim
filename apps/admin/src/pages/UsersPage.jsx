import { useState } from 'react'
import { Link } from 'react-router'
import { useDeleteUserMutation, useGetUsersQuery } from '../features/users/usersApi'
import { formatDate, genderLabels, getAge, roleLabels } from '../features/users/userFormat'
import ErrorMessage from '../components/ErrorMessage'

export default function UsersPage() {
  const { data: users = [], isLoading, error } = useGetUsersQuery()
  const [deleteUser, { isLoading: isDeleting, error: deleteError }] = useDeleteUserMutation()
  const [confirmingId, setConfirmingId] = useState(null)

  const handleDelete = async (id) => {
    try {
      await deleteUser(id).unwrap()
      setConfirmingId(null)
    } catch {
      // Shown through deleteError.
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>משתמשים</h1>
        <Link to="/users/new" className="button button-primary">
          הוספת משתמש
        </Link>
      </div>

      <ErrorMessage error={error ?? deleteError} />

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">שם</th>
              <th scope="col">מגדר</th>
              <th scope="col">תאריך לידה</th>
              <th scope="col">גיל</th>
              <th scope="col">טלפון</th>
              <th scope="col">תפקיד</th>
              <th scope="col">
                <span className="visually-hidden">פעולות</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr>
                <td colSpan={7} className="empty-row">
                  {isLoading ? 'טוען…' : error ? 'לא ניתן לטעון את הנתונים.' : 'אין עדיין משתמשים.'}
                </td>
              </tr>
            )}
            {users.map((user) => {
              const fullName = `${user.firstName} ${user.lastName}`
              return (
                <tr key={user.id}>
                  <td>{fullName}</td>
                  <td>{genderLabels[user.gender] ?? user.gender}</td>
                  <td>{formatDate(user.birthDate)}</td>
                  <td>{getAge(user.birthDate)}</td>
                  <td dir="ltr" className="cell-phone">
                    {user.phoneNumber}
                  </td>
                  <td>
                    <span className={`badge badge-${user.role}`}>{roleLabels[user.role] ?? user.role}</span>
                  </td>
                  <td className="actions">
                    {confirmingId === user.id ? (
                      <>
                        <span>למחוק את {fullName}?</span>
                        <button
                          type="button"
                          className="button button-danger"
                          onClick={() => handleDelete(user.id)}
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
                        <Link to={`/users/${user.id}/edit`} className="button" aria-label={`עריכת ${fullName}`}>
                          עריכה
                        </Link>
                        <button
                          type="button"
                          className="button"
                          onClick={() => setConfirmingId(user.id)}
                          aria-label={`מחיקת ${fullName}`}
                        >
                          מחיקה
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
