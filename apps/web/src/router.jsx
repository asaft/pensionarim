import { createBrowserRouter } from 'react-router'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import ComingSoonPage from './pages/ComingSoonPage'
import MagazinePage from './pages/MagazinePage'
import ArticlePage from './pages/ArticlePage'
import AuthPage from './pages/AuthPage'
import { footerLinks, sections } from './navigation'

// Sections with real content. Every other section renders ComingSoonPage.
const sectionPages = {
  magazine: <MagazinePage />,
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      ...[...sections, ...footerLinks].map(({ path, label }) => ({
        path,
        element: sectionPages[path] ?? <ComingSoonPage title={label} />,
      })),
      { path: 'magazine/:slug', element: <ArticlePage /> },
      { path: 'join/*', element: <AuthPage mode="sign-up" /> },
      { path: 'login/*', element: <AuthPage mode="sign-in" /> },
      { path: 'search', element: <ComingSoonPage title="תוצאות חיפוש" /> },
      { path: '*', element: <ComingSoonPage title="הדף לא נמצא" /> },
    ],
  },
])
