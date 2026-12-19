import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import { AppRoot, OfficeRoute } from './app/session.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import PasswordChangePage from './pages/PasswordChangePage.jsx'
import IdFindGuidePage from './pages/IdFindGuidePage.jsx'
import IdFindPage from './pages/IdFindPage.jsx'
import PasswordFindGuidePage from './pages/PasswordFindGuidePage.jsx'
import PasswordFindPage from './pages/PasswordFindPage.jsx'
import SampleAuthPage from './pages/SampleAuthPage.jsx'
import SampleOfficePage from './pages/SampleOfficePage.jsx'
import SamplePage from './pages/SamplePage.jsx'
import { codeRoutes } from './pages/cm/codes/routes.jsx'

// 개발 모드 전용: 화면-API 연계 확인(docs/api-guide.md). 운영 빌드에서는 import.meta.env.DEV가 false라 코드째 빠진다.
// 자체 API 처리기를 등록하므로 AppRoot 밖에 둔다.
const devRoutes = import.meta.env.DEV
  ? [{ path: '/dev/api-check', lazy: async () => ({ Component: (await import('./dev/ApiCheckPage.jsx')).default }) }]
  : []

/** 로그인 후 업무 화면. 기능별 routes.jsx를 여기에 펼친다. */
const officeRoutes = [...codeRoutes]

/** 메뉴는 있지만 화면이 아직 없는 경로. */
function NotReady() {
  return (
    <div className="ui-state">
      <h2>준비 중인 화면입니다</h2>
      <p>왼쪽 메뉴에서 다른 화면을 골라 주세요.</p>
    </div>
  )
}

const router = createBrowserRouter([
  ...devRoutes,
  {
    element: <AppRoot />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/password', element: <PasswordChangePage /> },
      { path: '/password/find', element: <PasswordFindPage /> },
      { path: '/password/find/guide', element: <PasswordFindGuidePage /> },
      { path: '/id/find', element: <IdFindPage /> },
      { path: '/id/find/guide', element: <IdFindGuidePage /> },
      { path: '/sample', element: <SamplePage /> },
      { path: '/sample/auth', element: <SampleAuthPage /> },
      { path: '/sample/office', element: <SampleOfficePage /> },
      // 없는 경로도 OfficeRoute가 받는다: 로그인 전이면 로그인 화면, 로그인 후면 '권한이 없는 화면'.
      { element: <OfficeRoute />, children: [...officeRoutes, { path: '*', element: <NotReady /> }] },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
