import { configureStore } from '@reduxjs/toolkit'
import accessibilityReducer, {
  saveAccessibilityPrefs,
} from '../features/accessibility/accessibilitySlice'
import shabbatReducer from '../features/shabbat/shabbatSlice'

export const store = configureStore({
  reducer: {
    accessibility: accessibilityReducer,
    shabbat: shabbatReducer,
  },
})

store.subscribe(() => saveAccessibilityPrefs(store.getState().accessibility))
