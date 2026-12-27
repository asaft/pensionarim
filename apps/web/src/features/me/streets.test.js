import { describe, expect, it } from 'vitest'
import { parseStreet, toStreetSuggestions } from './streets'

const row = (street, city) => ({ שם_רחוב: street, שם_ישוב: city })
const labels = (suggestions) => suggestions.map(({ label }) => label)

describe('parseStreet', () => {
  it('separates the house number and drops the word "street"', () => {
    expect(parseStreet('רחוב הרצל 12')).toEqual({ words: ['הרצל'], houseNumber: '12' })
  })

  it('keeps a letter that belongs to the house number', () => {
    expect(parseStreet('הרצל 12א')).toEqual({ words: ['הרצל'], houseNumber: '12א' })
  })

  it('drops search operators', () => {
    expect(parseStreet('הרצל & | :* !')).toEqual({ words: ['הרצל'], houseNumber: '' })
  })
})

describe('toStreetSuggestions', () => {
  it('keeps the street and the town apart', () => {
    expect(toStreetSuggestions([row('הרצל', 'חיפה ')], parseStreet('הרצל 5'), true)).toEqual([
      { street: 'הרצל 5', city: 'חיפה', label: 'הרצל 5, חיפה' },
    ])
  })

  it('puts full matches first', () => {
    const records = [row('הרצליה', 'חיפה'), row('שד הרצל', 'חיפה'), row('הרצל', 'חיפה')]
    expect(labels(toStreetSuggestions(records, parseStreet('הרצל'), false))).toEqual(['הרצל', 'שד הרצל', 'הרצליה'])
  })

  it('drops duplicates and rows named after the town', () => {
    const records = [row('יפו', 'ירושלים'), row('יפו', 'ירושלים'), row('ירושלים', 'ירושלים')]
    expect(labels(toStreetSuggestions(records, parseStreet('יפו'), false))).toEqual(['יפו'])
  })
})
