import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Outlet, ScrollRestoration } from 'react-router'
import Header from './Header'
import Footer from './Footer'

export default function Layout() {
  const { fontScale, highContrast } = useSelector((state) => state.accessibility)

  // Accessibility prefs live on <html> so the root font size scales every rem-based size.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.fontScale = fontScale
    root.dataset.contrast = highContrast ? 'high' : 'normal'
  }, [fontScale, highContrast])

  return (
    <>
      <a className="skip-link" href="#main">
        דילוג לתוכן
      </a>
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </>
  )
}
