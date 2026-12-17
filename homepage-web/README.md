# homepage-web

(주)엠아이웍스 공개 홈페이지 (시안 A → React SPA).

## 라우트

| 언어 | 경로 |
|------|------|
| KO | `/` `/about` `/capabilities` `/partners` `/contact` |
| EN | `/en` `/en/about` … `/en/contact` |

`/ko` 접두어는 쓰지 않습니다. KO↔EN 전환은 `/en` 접두만 사용합니다.

## 개발

```bat
npm install
npm run dev
```

http://127.0.0.1:5500 — `/api`는 homepage-app(8081)으로 프록시됩니다.
(Windows Hyper-V 제외 대역 5142–5241 밖. 우회: `npx vite --host 127.0.0.1 --port 5500`)

## 빌드 · homepage-app 서빙

```bat
npm run build
cd ..
.\gradlew.bat :homepage-app:bootRun
```

Gradle이 `dist/`를 `homepage-app`의 `classpath:/static/`으로 복사합니다.  
http://localhost:8081 에서 SPA + `/api/health` 확인.

## 폴더

- `src/styles/tokens.css` — 시안 디자인 토큰 (Pretendard, Work Sans)
- `src/content/` — 정적 콘텐츠 (추후 그룹웨어 CMS/API 슬롯)
- `src/i18n/` — locale·경로 헬퍼
- `src/pages/` · `src/components/` — 화면·공통 UI
- `public/fonts` · `public/images` — 최적화 에셋 (대용량 PDF·원본 사진은 레포 밖)

## CMS 경계

1차는 정적 콘텐츠입니다. `src/content/index.js`에 공개 API 교체 슬롯만 남겨 두었고, 문의 폼은 UI만 동작합니다.
