import { createSlice } from '@reduxjs/toolkit'

export const FONT_SCALES = ['normal', 'large', 'xlarge']
const STORAGE_KEY = 'pensionerim:accessibility'

const defaultState = { fontScale: 'normal', highContrast: false }

function loadPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return saved ? { ...defaultState, ...saved } : defaultState
  } catch {
    return defaultState
  }
}

export function saveAccessibilityPrefs(prefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // Storage can be unavailable (private mode); preferences just won't persist.
  }
}

const accessibilitySlice = createSlice({
  name: 'accessibility',
  initialState: loadPrefs,
  reducers: {
    increaseFont(state) {
      const i = FONT_SCALES.indexOf(state.fontScale)
      state.fontScale = FONT_SCALES[Math.min(i + 1, FONT_SCALES.length - 1)]
    },
    decreaseFont(state) {
      const i = FONT_SCALES.indexOf(state.fontScale)
      state.fontScale = FONT_SCALES[Math.max(i - 1, 0)]
    },
    toggleContrast(state) {
      state.highContrast = !state.highContrast
    },
    resetAccessibility() {
      return defaultState
    },
  },
})

export const { increaseFont, decreaseFont, toggleContrast, resetAccessibility } =
  accessibilitySlice.actions
export default accessibilitySlice.reducer
