import { api } from '../../app/api'

const eventsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getEvents: build.query({
      query: () => 'events',
      providesTags: (result = []) => [
        { type: 'Event', id: 'LIST' },
        ...result.map(({ id }) => ({ type: 'Event', id })),
      ],
    }),
    getEvent: build.query({
      query: (id) => `events/${id}`,
      providesTags: (result, error, id) => [{ type: 'Event', id }],
    }),
    createEvent: build.mutation({
      query: (body) => ({ url: 'events', method: 'POST', body }),
      invalidatesTags: [{ type: 'Event', id: 'LIST' }],
    }),
    updateEvent: build.mutation({
      query: ({ id, ...body }) => ({ url: `events/${id}`, method: 'PATCH', body }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Event', id },
        { type: 'Event', id: 'LIST' },
      ],
    }),
    deleteEvent: build.mutation({
      query: (id) => ({ url: `events/${id}`, method: 'DELETE' }),
      invalidatesTags: (result, error, id) => [
        { type: 'Event', id },
        { type: 'Event', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetEventsQuery,
  useGetEventQuery,
  useCreateEventMutation,
  useUpdateEventMutation,
  useDeleteEventMutation,
} = eventsApi
