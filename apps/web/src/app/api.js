import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

// One RTK Query API for the site. Feature files add endpoints with api.injectEndpoints().
// Requests go to /api, which the Vite dev server proxies to the NestJS server.
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL ?? '/api',
    // Send the Clerk session token so the server knows who is signed in.
    // ClerkProvider puts its instance on window.Clerk; getToken() refreshes the token when needed.
    prepareHeaders: async (headers) => {
      const token = await window.Clerk?.session?.getToken()
      if (token) headers.set('Authorization', `Bearer ${token}`)
      return headers
    },
  }),
  tagTypes: ['Me', 'MyEvent', 'MyNotification', 'Notification', 'Event'],
  endpoints: () => ({}),
})

// Turns an RTK Query error into a Hebrew message for the member.
export function getErrorMessage(error) {
  if (!error) return null
  // FETCH_ERROR/PARSING_ERROR or a proxy error: the server isn't reachable.
  if (['FETCH_ERROR', 'PARSING_ERROR'].includes(error.status) || [502, 504].includes(error.status)) {
    return 'אין חיבור לשרת. נסו שוב בעוד כמה דקות.'
  }
  if (typeof error.data === 'string') return 'אין חיבור לשרת. נסו שוב בעוד כמה דקות.'
  if (error.status === 401) return 'פג תוקף החיבור. התחברו מחדש ונסו שוב.'
  if (error.status === 409) return 'מספר הטלפון או כתובת הדוא״ל כבר רשומים אצל חבר אחר.'
  if (error.status === 503) return 'הכניסה לאתר עדיין אינה פעילות בשרת.'
  if (error.status === 400) {
    // class-validator messages are in English, so list them after a Hebrew lead-in.
    const message = error.data?.message
    const details = Array.isArray(message) ? message.join(', ') : message
    return details ? `חלק מהפרטים אינם תקינים: ${details}` : 'חלק מהפרטים אינם תקינים.'
  }
  return 'אירעה שגיאה. נסו שוב.'
}
