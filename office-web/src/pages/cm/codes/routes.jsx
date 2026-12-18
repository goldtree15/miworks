/**
 * 공통코드 관리 라우트. 경로는 메뉴 URI(/cm/codes)와 그 아래만 쓴다(OfficeRoute가 메뉴 URI로 화면 권한을 가린다).
 * 새 화면도 기능 폴더에 routes.jsx를 두고 App.jsx의 officeRoutes에 펼쳐 넣는다.
 */
import CodeGroupDetailPage from './CodeGroupDetailPage.jsx'
import CodeGroupListPage from './CodeGroupListPage.jsx'

export const codeRoutes = [
  { path: '/cm/codes', element: <CodeGroupListPage /> },
  { path: '/cm/codes/new', element: <CodeGroupDetailPage /> },
  { path: '/cm/codes/:groupCd', element: <CodeGroupDetailPage /> },
]
