import { api } from '../../app/api'

// The private zone: the signed-in member's profile and the events they added.
const meApi = api.injectEndpoints({
  endpoints: (build) => ({
    // 404 means the member hasn't filled in their details yet.
    getMe: build.query({
      query: () => 'me',
      providesTags: ['Me'],
    }),
    saveMe: build.mutation({
      query: (body) => ({ url: 'me', method: 'PUT', body }),
      // Saving a first profile also unlocks the events list.
      invalidatesTags: ['Me', 'MyEvent', 'MyNotification'],
    }),
    getMyEvents: build.query({
      query: () => 'me/events',
      providesTags: ['MyEvent'],
    }),
    addMyEvent: build.mutation({
      query: (body) => ({ url: 'me/events', method: 'POST', body }),
      // A new event also appears on its section page.
      invalidatesTags: ['MyEvent', 'Event'],
    }),
    // Community notices the member posted, newest first.
    getMyNotifications: build.query({
      query: () => 'me/notifications',
      providesTags: ['MyNotification'],
    }),
    addMyNotification: build.mutation({
      query: (body) => ({ url: 'me/notifications', method: 'POST', body }),
      invalidatesTags: ['MyNotification'],
    }),
    getEventTypes: build.query({
      query: () => 'event-types',
    }),
  }),
})

export const {
  useGetMeQuery,
  useSaveMeMutation,
  useGetMyEventsQuery,
  useAddMyEventMutation,
  useGetEventTypesQuery,
  useGetMyNotificationsQuery,
  useAddMyNotificationMutation,
} = meApi
