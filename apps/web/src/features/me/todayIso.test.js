import { describe, expect, it } from 'vitest'
import { formatDateOnly, todayIso } from './todayIso'

describe('todayIso', () => {
  it('formats a local date with padding', () => {
    expect(todayIso(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})

describe('formatDateOnly', () => {
  it('formats YYYY-MM-DD as DD.MM.YYYY', () => {
    expect(formatDateOnly('2026-12-31')).toBe('31.12.2026')
  })

  it('returns an empty string without a date', () => {
    expect(formatDateOnly(null)).toBe('')
  })
})
