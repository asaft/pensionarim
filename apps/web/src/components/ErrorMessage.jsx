import { getErrorMessage } from '../app/api'

export default function ErrorMessage({ error }) {
  const message = getErrorMessage(error)
  if (!message) return null
  return (
    <p className="alert alert-error" role="alert">
      {message}
    </p>
  )
}
