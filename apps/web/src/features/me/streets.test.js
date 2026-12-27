import { describe, expect, it } from 'vitest'
import { parseAddress, toSuggestions } from './streets'

const row = (street, city) => ({ שם_רחוב: street, שם_ישוב: city })

describe('parseAddress', () => {
  it('separates the house number and drops the word "street"', () => {
    expect(parseAddress('רחוב הרצל 12, ירוש')).toEqual({ words: ['הרצל', 'ירוש'], houseNumber: '12' })
  })

  it('keeps a letter that belongs to the house number', () => {
    expect(parseAddress('הרצל 12א ירושלים')).toEqual({ words: ['הרצל', 'ירושלים'], houseNumber: '12א' })
  })

  it('drops search operators', () => {
    expect(parseAddress('הרצל & | :* !')).toEqual({ words: ['הרצל'], houseNumber: '' })
  })
})

describe('toSuggestions', () => {
  it('puts full matches first and adds the house number', () => {
    const records = [row('הרצליה', 'חיפה'), row('שד הרצל', 'ירושלים '), row('הרצל', 'חיפה ')]
    expect(toSuggestions(records, parseAddress('הרצל 5'))).toEqual(['הרצל 5, חיפה', 'שד הרצל 5, ירושלים', 'הרצליה 5, חיפה'])
  })

  it('drops duplicates and rows named after the town', () => {
    const records = [row('יפו', 'ירושלים'), row('יפו', 'ירושלים'), row('ירושלים', 'ירושלים')]
    expect(toSuggestions(records, parseAddress('יפו'))).toEqual(['יפו, ירושלים'])
  })
})
