import { api } from '../../app/api'

// The notice board: members' notices an admin approved, newest first. Signed-in members only.
const boardApi = api.injectEndpoints({
  endpoints: (build) => ({
    getNotifications: build.query({
      query: () => 'notifications',
      providesTags: ['Notification'],
    }),
  }),
})

export const { useGetNotificationsQuery } = boardApi
