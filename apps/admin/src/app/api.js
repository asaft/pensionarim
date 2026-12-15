import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

// One RTK Query API for the whole admin app. Feature files add endpoints with api.injectEndpoints().
// Requests go to /api, which the Vite dev server proxies to the NestJS server.
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: import.meta.env.VITE_API_URL ?? '/api' }),
  tagTypes: ['User', 'EventType', 'Event', 'Notice'],
  endpoints: () => ({}),
})

// Turns an RTK Query error into a Hebrew message. NestJS validation errors return
// { message: string | string[] }, which is shown as-is (it's in English, from class-validator).
export function getErrorMessage(error) {
  if (!error) return null
  // FETCH_ERROR: nothing answered. PARSING_ERROR: something answered with HTML instead of
  // JSON, usually because another app is running on the API's port. 502/504: the Vite proxy
  // couldn't reach the server.
  if (['FETCH_ERROR', 'PARSING_ERROR'].includes(error.status) || [502, 504].includes(error.status)) {
    return 'אין חיבור לשרת. ודאו שהשרת פועל.'
  }
  if (typeof error.data === 'string') return 'אין חיבור לשרת. ודאו שהשרת פועל.'
  const message = error.data?.message
  if (Array.isArray(message)) return message.join(', ')
  if (typeof message === 'string') return message
  if (error.status === 404) return 'הפריט לא נמצא.'
  return 'אירעה שגיאה. נסו שוב.'
}
