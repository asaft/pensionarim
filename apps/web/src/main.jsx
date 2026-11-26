import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { RouterProvider } from 'react-router'
import { ClerkProvider } from '@clerk/react'
import { heIL } from '@clerk/localizations/he-IL'
import { store } from './app/store'
import { router } from './router'
import {
  authEnabled,
  clerkAppearance,
  clerkPublishableKey,
  signInPath,
  signUpPath,
} from './auth/clerk'
import './index.css'

const app = (
  <Provider store={store}>
    <RouterProvider router={router} />
  </Provider>
)

if (!authEnabled) {
  console.warn('VITE_CLERK_PUBLISHABLE_KEY is not set, so sign-in and sign-up are disabled.')
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {authEnabled ? (
      <ClerkProvider
        publishableKey={clerkPublishableKey}
        localization={heIL}
        appearance={clerkAppearance}
        signInUrl={signInPath}
        signUpUrl={signUpPath}
        afterSignOutUrl="/"
        // Let Clerk navigate through React Router instead of reloading the page.
        routerPush={(to) => router.navigate(to)}
        routerReplace={(to) => router.navigate(to, { replace: true })}
      >
        {app}
      </ClerkProvider>
    ) : (
      app
    )}
  </StrictMode>,
)
