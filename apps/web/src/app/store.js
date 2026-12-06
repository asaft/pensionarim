import { configureStore } from '@reduxjs/toolkit'
import accessibilityReducer, {
  saveAccessibilityPrefs,
} from '../features/accessibility/accessibilitySlice'
import shabbatReducer from '../features/shabbat/shabbatSlice'
import { api } from './api'

export const store = configureStore({
  reducer: {
    accessibility: accessibilityReducer,
    shabbat: shabbatReducer,
    // Server data (the private zone) is cached by RTK Query.
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
})

store.subscribe(() => saveAccessibilityPrefs(store.getState().accessibility))
