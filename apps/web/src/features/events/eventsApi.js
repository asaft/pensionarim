import { api } from '../../app/api'

// Public event listings for the site sections.
const eventsApi = api.injectEndpoints({
  endpoints: (build) => ({
    // type is an event type name, e.g. 'טיולים'. Soonest first.
    getEventsByType: build.query({
      query: (type) => ({ url: 'events', params: { type } }),
      providesTags: ['Event'],
    }),
  }),
})

export const { useGetEventsByTypeQuery } = eventsApi
