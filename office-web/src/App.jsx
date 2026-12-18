import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'

// 개발 모드 전용: 화면-API 연계 확인(docs/api-guide.md). 운영 빌드에서는 import.meta.env.DEV가 false라 코드째 빠진다.
const devRoutes = import.meta.env.DEV
  ? [{ path: '/dev/api-check', lazy: async () => ({ Component: (await import('./dev/ApiCheckPage.jsx')).default }) }]
  : []

const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/login', element: <LoginPage /> },
  ...devRoutes,
  { path: '*', element: <Navigate to="/login" replace /> },
])

export default function App() {
  return <RouterProvider router={router} />
}