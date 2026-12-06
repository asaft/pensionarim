// Clerk handles sign-in and sign-up. Without a publishable key the site still runs,
// and the auth pages explain that sign-in isn't configured.
export const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

export const authEnabled = Boolean(clerkPublishableKey)

// Clerk components use these for redirects and for the links between the two forms.
export const signInPath = '/login'
export const signUpPath = '/join'

// The private zone (member details and events). Signed-in members only.
export const accountPath = '/account'

// Matches the site palette and keeps Clerk's sizes in rem so they follow the font-scale setting.
export const clerkAppearance = {
  variables: {
    colorPrimary: '#1e3a5f',
    colorText: '#22252a',
    colorTextSecondary: '#5b6270',
    fontFamily: "'Heebo', system-ui, sans-serif",
    fontSize: '1rem',
    borderRadius: '0.75rem',
  },
}
