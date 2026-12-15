import { createBrowserRouter } from 'react-router'
import Layout from './components/Layout'
import DashboardPage from './pages/DashboardPage'
import UsersPage from './pages/UsersPage'
import UserFormPage from './pages/UserFormPage'
import EventsPage from './pages/EventsPage'
import EventFormPage from './pages/EventFormPage'
import EventTypesPage from './pages/EventTypesPage'
import NoticesPage from './pages/NoticesPage'
import ComingSoonPage from './pages/ComingSoonPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'users/new', element: <UserFormPage /> },
      { path: 'users/:id/edit', element: <UserFormPage /> },
      { path: 'events', element: <EventsPage /> },
      { path: 'events/new', element: <EventFormPage /> },
      { path: 'events/:id/edit', element: <EventFormPage /> },
      { path: 'notices', element: <NoticesPage /> },
      { path: 'event-types', element: <EventTypesPage /> },
      { path: '*', element: <ComingSoonPage title="הדף לא נמצא" /> },
    ],
  },
])
