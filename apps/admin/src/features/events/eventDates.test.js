import { describe, expect, it } from 'vitest'
import { fromLocalInput, toLocalInput } from './eventDates'

describe('event date conversion', () => {
  it('round-trips a local date and time', () => {
    expect(toLocalInput(fromLocalInput('2026-12-01T20:30'))).toBe('2026-12-01T20:30')
  })

  it('sends an empty input as null', () => {
    expect(fromLocalInput('')).toBeNull()
  })

  it('shows a missing date as an empty input', () => {
    expect(toLocalInput(null)).toBe('')
  })

  it('converts local time to an absolute timestamp', () => {
    const local = new Date(2026, 11, 1, 20, 30)
    expect(fromLocalInput('2026-12-01T20:30')).toBe(local.toISOString())
  })
})
