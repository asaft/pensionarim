import { SignIn, SignUp } from '@clerk/react'
import { Link } from 'react-router'
import { authEnabled, signInPath, signUpPath } from '../auth/clerk'

// Hosts Clerk's sign-in or sign-up form. The routes use a splat so Clerk's
// follow-up steps (email code, second factor) stay on the same page.
export default function AuthPage({ mode }) {
  const isSignUp = mode === 'sign-up'
  const title = isSignUp ? 'הרשמה' : 'כניסה'

  return (
    <section className="container auth-page">
      <h1>{title}</h1>
      {authEnabled ? (
        isSignUp ? (
          <SignUp routing="path" path={signUpPath} signInUrl={signInPath} />
        ) : (
          <SignIn routing="path" path={signInPath} signUpUrl={signUpPath} />
        )
      ) : (
        <>
          <p>הכניסה וההרשמה לאתר עדיין אינן פעילות. נסו שוב בקרוב.</p>
          <Link to="/" className="btn btn-primary">
            חזרה לדף הבית
          </Link>
        </>
      )}
    </section>
  )
}
