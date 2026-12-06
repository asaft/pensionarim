import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { useAuth } from '@clerk/react'
import { Link, Navigate, useLocation } from 'react-router'
import { api } from '../app/api'
import { authEnabled, signInPath } from '../auth/clerk'

function SignedInOnly({ children }) {
  const { isLoaded, isSignedIn, userId } = useAuth()
  const dispatch = useDispatch()
  const location = useLocation()

  // Drop cached private data when the member signs out or another member signs in.
  useEffect(() => () => dispatch(api.util.resetApiState()), [dispatch, userId])

  if (!isLoaded) return <p className="container muted page-status">טוען…</p>
  // Sends guests to the sign-in page; Clerk reads redirect_url and brings them back here afterwards.
  // (Clerk's <RedirectToSignIn> nested the sign-in URL inside redirect_url, so members landed on /login.)
  if (!isSignedIn) {
    const back = `${window.location.origin}${location.pathname}${location.search}`
    return <Navigate to={`${signInPath}?redirect_url=${encodeURIComponent(back)}`} replace />
  }
  return children
}

// Wraps pages only signed-in members may see.
export default function RequireAuth({ children }) {
  if (!authEnabled) {
    return (
      <section className="container coming-soon">
        <h1>האזור האישי</h1>
        <p>הכניסה לאתר עדיין אינה פעילה, ולכן האזור האישי אינו זמין כרגע.</p>
        <Link to="/" className="btn btn-primary">
          חזרה לדף הבית
        </Link>
      </section>
    )
  }
  return <SignedInOnly>{children}</SignedInOnly>
}
