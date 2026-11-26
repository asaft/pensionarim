import { api } from '../../app/api'

const eventTypesApi = api.injectEndpoints({
  endpoints: (build) => ({
    getEventTypes: build.query({
      query: () => 'event-types',
      providesTags: (result = []) => [
        { type: 'EventType', id: 'LIST' },
        ...result.map(({ id }) => ({ type: 'EventType', id })),
      ],
    }),
    createEventType: build.mutation({
      query: (body) => ({ url: 'event-types', method: 'POST', body }),
      invalidatesTags: [{ type: 'EventType', id: 'LIST' }],
    }),
    updateEventType: build.mutation({
      query: ({ id, ...body }) => ({ url: `event-types/${id}`, method: 'PATCH', body }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'EventType', id },
        { type: 'EventType', id: 'LIST' },
      ],
    }),
    deleteEventType: build.mutation({
      query: (id) => ({ url: `event-types/${id}`, method: 'DELETE' }),
      invalidatesTags: (result, error, id) => [
        { type: 'EventType', id },
        { type: 'EventType', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetEventTypesQuery,
  useCreateEventTypeMutation,
  useUpdateEventTypeMutation,
  useDeleteEventTypeMutation,
} = eventTypesApi
