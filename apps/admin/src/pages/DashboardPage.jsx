import { Link } from 'react-router'
import { useGetUsersQuery } from '../features/users/usersApi'
import ErrorMessage from '../components/ErrorMessage'

export default function DashboardPage() {
  const { data: users, isLoading, error } = useGetUsersQuery()

  return (
    <>
      <h1>לוח בקרה</h1>
      <ErrorMessage error={error} />
      <div className="stats">
        <Link to="/users" className="stat">
          <span className="stat-value">{isLoading ? '…' : (users?.length ?? '—')}</span>
          <span className="stat-label">משתמשים רשומים</span>
        </Link>
      </div>
    </>
  )
}
