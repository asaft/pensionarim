// Streets come from the government's open street registry (data.gov.il). It's free and needs no key.
const API_URL = 'https://data.gov.il/api/3/action/datastore_search'
const RESOURCE_ID = '9ad3862c-8391-4b2f-84a4-2d4c68625f4b'
const CITY = 'שם_ישוב'
const STREET = 'שם_רחוב'
const MAX_SUGGESTIONS = 8

// The registry lists names without the word "street".
const IGNORED_WORDS = ['רחוב', 'רח']

const splitWords = (text) => text.match(/\p{L}+/gu) ?? []

// 'רחוב הרצל 12, ירוש' -> { words: ['הרצל', 'ירוש'], houseNumber: '12' }
export function parseAddress(text) {
  const houseNumber = text.match(/\d+[א-ת]?(?!\p{L})/u)?.[0] ?? ''
  const words = splitWords(text.replace(houseNumber, ' ')).filter((word) => !IGNORED_WORDS.includes(word))
  return { words, houseNumber }
}

// Registry rows -> 'הרצל 12, ירושלים' lines, with the rows whose names have the typed words in full first.
export function toSuggestions(records, { words, houseNumber }) {
  const score = ({ street, city }) => {
    const streetWords = splitWords(street)
    const cityWords = splitWords(city)
    const matches = words.filter((word) => streetWords.includes(word) || cityWords.includes(word)).length
    // Among equal matches, the shorter street name is the closer one.
    return matches * 100 + (streetWords.includes(words[0]) ? 50 : 0) - streetWords.length
  }
  const lines = records
    .map((record) => ({ street: record[STREET].trim(), city: record[CITY].trim() }))
    // The registry has a row named after the town itself for addresses with no street.
    .filter(({ street, city }) => street !== city)
    .map((row) => ({ ...row, score: score(row) }))
    .sort((a, b) => b.score - a.score)
    .map(({ street, city }) => `${[street, houseNumber].filter(Boolean).join(' ')}, ${city}`)
  return [...new Set(lines)].slice(0, MAX_SUGGESTIONS)
}

export async function searchStreets(text, signal) {
  const address = parseAddress(text)
  const { words } = address
  if (words.join('').length < 2) return []

  // ':*' matches the beginning of a word, so results show up before the word is finished.
  const query = words.map((word) => `${word}:*`).join(' & ')
  const params = new URLSearchParams({
    resource_id: RESOURCE_ID,
    // One word is a street name. With more, the words may be split between the street and the town.
    q: words.length === 1 ? JSON.stringify({ [STREET]: query }) : query,
    plain: 'false',
    fields: `${CITY},${STREET}`,
    limit: '200',
  })
  const response = await fetch(`${API_URL}?${params}`, { signal })
  if (!response.ok) throw new Error(`Street search failed: ${response.status}`)
  const { result } = await response.json()
  return toSuggestions(result.records, address)
}
