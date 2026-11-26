import { Show, UserButton } from '@clerk/react'
import { Link } from 'react-router'
import { authEnabled, signInPath, signUpPath } from '../auth/clerk'

function SignedOutLinks() {
  return (
    <>
      <Link to={signInPath}>כניסה</Link>
      <Link to={signUpPath} className="utility-join">
        הרשמה
      </Link>
    </>
  )
}

// Header account area: sign-in and sign-up links for guests, the account menu for members.
export default function AuthControls() {
  if (!authEnabled) return <SignedOutLinks />

  return (
    <>
      <Show when="signed-out">
        <SignedOutLinks />
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </>
  )
}
