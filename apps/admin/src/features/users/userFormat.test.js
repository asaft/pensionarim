import { describe, expect, it } from 'vitest'
import { formatDate, getAge } from './userFormat'
import { getErrorMessage } from '../../app/api'

describe('getAge', () => {
  it('counts a birthday that already passed this year', () => {
    expect(getAge('1960-03-10', new Date(2026, 10, 24))).toBe(66)
  })

  it('does not count a birthday later this year', () => {
    expect(getAge('1960-12-01', new Date(2026, 10, 24))).toBe(65)
  })

  it('counts the birthday itself', () => {
    expect(getAge('1960-11-24', new Date(2026, 10, 24))).toBe(66)
  })
})

describe('formatDate', () => {
  it('formats as DD/MM/YYYY', () => {
    expect(formatDate('1958-03-12')).toBe('12/03/1958')
  })
})

describe('getErrorMessage', () => {
  it('joins NestJS validation messages', () => {
    const error = { status: 400, data: { message: ['a is bad', 'b is bad'] } }
    expect(getErrorMessage(error)).toBe('a is bad, b is bad')
  })

  it('explains a missing server', () => {
    expect(getErrorMessage({ status: 'FETCH_ERROR' })).toMatch('אין חיבור לשרת')
  })

  it.each([
    { status: 'PARSING_ERROR', originalStatus: 404, data: '<!doctype html>' },
    { status: 404, data: 'Cannot POST /event-types' },
    { status: 502 },
  ])('explains an unreachable server (%o)', (error) => {
    expect(getErrorMessage(error)).toMatch('אין חיבור לשרת')
  })

  it('returns null with no error', () => {
    expect(getErrorMessage(undefined)).toBeNull()
  })
})
