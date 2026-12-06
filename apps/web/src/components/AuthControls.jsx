import { Show, UserButton } from '@clerk/react'
import { Link } from 'react-router'
import { accountPath, authEnabled, signInPath, signUpPath } from '../auth/clerk'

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

// Header account area. The private-zone link shows for everyone (guests are sent to sign in first),
// plus sign-in and sign-up links for guests or the account menu for members.
export default function AuthControls() {
  const accountLink = (
    <Link to={accountPath} className="utility-account">
      האזור האישי
    </Link>
  )
  if (!authEnabled) {
    return (
      <>
        {accountLink}
        <SignedOutLinks />
      </>
    )
  }

  return (
    <>
      {accountLink}
      <Show when="signed-out">
        <SignedOutLinks />
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </>
  )
}
