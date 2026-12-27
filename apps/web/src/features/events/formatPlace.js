// 'הרצל 12, ירושלים'. location is a venue name, or the whole address in older events.
export function formatPlace({ location, street, city }) {
  return [location, street, city].filter(Boolean).join(', ')
}
