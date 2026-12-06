import { describe, expect, it } from 'vitest'
import { formatEventDate, fromLocalInput } from './eventDates'

describe('fromLocalInput', () => {
  it('returns null for an empty value', () => {
    expect(fromLocalInput('')).toBeNull()
  })

  it('turns a local datetime into an ISO timestamp', () => {
    expect(fromLocalInput('2026-12-10T09:00')).toBe(new Date(2026, 11, 10, 9, 0).toISOString())
  })
})

describe('formatEventDate', () => {
  it('returns an empty string without a date', () => {
    expect(formatEventDate(null)).toBe('')
  })

  it('formats in Hebrew', () => {
    expect(formatEventDate(new Date(2026, 11, 10, 9, 0).toISOString())).toContain('דצמבר')
  })
})
