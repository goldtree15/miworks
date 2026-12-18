import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom'
import { SiteLayout } from './components/SiteLayout.jsx'
import { AboutPage } from './pages/AboutPage.jsx'
import { CapabilitiesPage } from './pages/CapabilitiesPage.jsx'
import { ContactPage } from './pages/ContactPage.jsx'
import { HomePage } from './pages/HomePage.jsx'
import { PartnersPage } from './pages/PartnersPage.jsx'
import { SamplePage } from './pages/SamplePage.jsx'
import './styles/site.css'

const childRoutes = [
  { index: true, element: <HomePage /> },
  { path: 'about', element: <AboutPage /> },
  { path: 'capabilities', element: <CapabilitiesPage /> },
  { path: 'partners', element: <PartnersPage /> },
  { path: 'contact', element: <ContactPage /> },
  { path: 'sample', element: <SamplePage /> },
]

const router = createBrowserRouter([
  {
    path: '/',
    element: <SiteLayout />,
    children: childRoutes,
  },
  {
    path: '/en',
    element: <SiteLayout />,
    children: childRoutes,
  },
  { path: '/ko', element: <Navigate to="/" replace /> },
  { path: '/ko/*', element: <Navigate to="/" replace /> },
  { path: '*', element: <Navigate to="/" replace /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
