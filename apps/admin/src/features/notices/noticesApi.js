import { api } from '../../app/api'

// Community notices members post from their private zone. On the server they're called notifications.
const noticesApi = api.injectEndpoints({
  endpoints: (build) => ({
    // Every notice in every status, newest first, with its author.
    getNotices: build.query({
      query: () => 'admin/notifications',
      providesTags: ['Notice'],
    }),
    setNoticeStatus: build.mutation({
      query: ({ id, status }) => ({ url: `admin/notifications/${id}/status`, method: 'PATCH', body: { status } }),
      invalidatesTags: ['Notice'],
    }),
  }),
})

export const { useGetNoticesQuery, useSetNoticeStatusMutation } = noticesApi
