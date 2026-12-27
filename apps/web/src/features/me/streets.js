// Towns and streets come from the government's open registries (data.gov.il). They're free and need no key.
const API_URL = 'https://data.gov.il/api/3/action/datastore_search'
const CITIES_ID = '5c78e9fa-c2e2-4771-93ff-7f400a12f7ba'
const STREETS_ID = '9ad3862c-8391-4b2f-84a4-2d4c68625f4b'
// Column names. Both registries spell the towns the same way.
const CITY = 'שם_ישוב'
const STREET = 'שם_רחוב'
const MAX_SUGGESTIONS = 8

// The registry lists names without the word "street".
const IGNORED_WORDS = ['רחוב', 'רח']

const splitWords = (text) => text.match(/\p{L}+/gu) ?? []

// 'רחוב הרצל 12' -> { words: ['הרצל'], houseNumber: '12' }
export function parseStreet(text) {
  const houseNumber = text.match(/\d+[א-ת]?(?!\p{L})/u)?.[0] ?? ''
  const words = splitWords(text.replace(houseNumber, ' ')).filter((word) => !IGNORED_WORDS.includes(word))
  return { words, houseNumber }
}

// Names with the typed words in full come first. Among equal matches, the shorter name is the closer one.
function byCloseness(words, getName) {
  const score = (item) => {
    const nameWords = splitWords(getName(item))
    return words.filter((word) => nameWords.includes(word)).length * 100 - nameWords.length
  }
  return (a, b) => score(b) - score(a)
}

// Registry rows -> suggestions. The town is part of the label only when none was chosen (showCity).
export function toStreetSuggestions(records, { words, houseNumber }, showCity) {
  const suggestions = records
    .map((record) => ({ name: record[STREET].trim(), city: record[CITY].trim() }))
    // The registry has a row named after the town itself for addresses with no street.
    .filter(({ name, city }) => name !== city)
    .sort(byCloseness(words, ({ name }) => name))
    .map(({ name, city }) => {
      const street = [name, houseNumber].filter(Boolean).join(' ')
      return { street, city, label: showCity ? `${street}, ${city}` : street }
    })
  return [...new Map(suggestions.map((item) => [item.label, item])).values()].slice(0, MAX_SUGGESTIONS)
}

// ':*' matches the beginning of a word, so results show up before the word is finished.
const startsWith = (words) => words.map((word) => `${word}:*`).join(' & ')

async function search(resourceId, columns, signal) {
  const params = new URLSearchParams({
    resource_id: resourceId,
    q: JSON.stringify(columns),
    plain: 'false',
    limit: '200',
  })
  const response = await fetch(`${API_URL}?${params}`, { signal })
  if (!response.ok) throw new Error(`Address search failed: ${response.status}`)
  const { result } = await response.json()
  return result.records
}

// -> [{ city, label }]
export async function searchCities(text, signal) {
  const words = splitWords(text)
  if (words.join('').length < 2) return []
  const records = await search(CITIES_ID, { [CITY]: startsWith(words) }, signal)
  return records
    .map((record) => record[CITY].trim())
    .sort(byCloseness(words, (name) => name))
    .slice(0, MAX_SUGGESTIONS)
    .map((city) => ({ city, label: city }))
}

// -> [{ street, city, label }]. Only streets in the given town, or in every town when it's empty.
export async function searchStreets(text, city, signal) {
  const address = parseStreet(text)
  if (address.words.join('').length < 2) return []
  const cityWords = splitWords(city)
  const columns = { [STREET]: startsWith(address.words) }
  if (cityWords.length > 0) columns[CITY] = startsWith(cityWords)
  const records = await search(STREETS_ID, columns, signal)
  // 'מודיעין' also finds 'מודיעין עילית', so show the town unless the rows are all from the typed one.
  const showCity = records.some((record) => record[CITY].trim() !== city.trim())
  return toStreetSuggestions(records, address, showCity)
}
