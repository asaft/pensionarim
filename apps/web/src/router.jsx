import { createBrowserRouter } from 'react-router'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import ComingSoonPage from './pages/ComingSoonPage'
import MagazinePage from './pages/MagazinePage'
import EventsPage from './pages/EventsPage'
import BoardPage from './pages/BoardPage'
import ArticlePage from './pages/ArticlePage'
import AuthPage from './pages/AuthPage'
import AccountPage from './pages/AccountPage'
import RequireAuth from './components/RequireAuth'
import { footerLinks, sections } from './navigation'

// Sections with real content. Every other section renders ComingSoonPage.
const sectionPages = {
  magazine: <MagazinePage />,
  shiurim: (
    <EventsPage
      title="שיעורים והרצאות"
      intro="שיעורי תורה והרצאות לגיל הזהב, בבתי כנסת, במתנ״סים ובקהילות."
      typeName="שיעורים"
    />
  ),
  trips: (
    <EventsPage
      title="טיולים ונופש"
      intro="טיולים מאורגנים עם כשרות מהודרת, בקצב נוח ובחברה טובה."
      typeName="טיולים"
    />
  ),
  // Members only: notices include the author's name.
  board: (
    <RequireAuth title="לוח מודעות">
      <BoardPage />
    </RequireAuth>
  ),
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
      {
        path: 'account',
        element: (
          <RequireAuth>
            <AccountPage />
          </RequireAuth>
        ),
      },
      { path: 'search', element: <ComingSoonPage title="תוצאות חיפוש" /> },
      { path: '*', element: <ComingSoonPage title="הדף לא נמצא" /> },
    ],
  },
])
