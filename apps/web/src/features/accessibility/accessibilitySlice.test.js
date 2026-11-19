import { describe, expect, it } from 'vitest'
import reducer, {
  decreaseFont,
  increaseFont,
  resetAccessibility,
  toggleContrast,
} from './accessibilitySlice'

const initial = { fontScale: 'normal', highContrast: false }

describe('accessibilitySlice', () => {
  it('steps font scale up and clamps at the largest size', () => {
    let state = reducer(initial, increaseFont())
    expect(state.fontScale).toBe('large')
    state = reducer(reducer(state, increaseFont()), increaseFont())
    expect(state.fontScale).toBe('xlarge')
  })

  it('clamps font scale at normal when decreasing', () => {
    expect(reducer(initial, decreaseFont()).fontScale).toBe('normal')
  })

  it('toggles contrast and resets to defaults', () => {
    const state = reducer(initial, toggleContrast())
    expect(state.highContrast).toBe(true)
    expect(reducer(state, resetAccessibility())).toEqual(initial)
  })
})
