import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SampleAuthPage from './pages/SampleAuthPage.jsx'
import SampleOfficePage from './pages/SampleOfficePage.jsx'
import SamplePage from './pages/SamplePage.jsx'

const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/sample', element: <SamplePage /> },
  { path: '/sample/auth', element: <SampleAuthPage /> },
  { path: '/sample/office', element: <SampleOfficePage /> },
  { path: '*', element: <Navigate to="/login" replace /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
