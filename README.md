# miworks

(주)엠아이웍스 사내 시스템·홈페이지 모노레포입니다.  
IntelliJ 프로젝트명·Gradle 루트·PostgreSQL 데이터베이스명 모두 **miworks**입니다.

| 구분 | 값 |
|------|-----|
| 저장소 | https://github.com/goldtree15/miworks.git |
| 로컬 경로 (Windows) | `C:\Dev\miworks` |
| Java 패키지 | `kr.co.miws.*` |
| Java / Spring Boot | 21 / 3.4.x |
| 프런트 | React + Vite |
| DB | PostgreSQL + Flyway |

## 모듈 구성

```text
miworks/
├─ common/           Spring 라이브러리 (기본 엔티티, Flyway SQL, 공유 의존성)
├─ erp/              Spring 라이브러리 (ERP 도메인, 스텁)
├─ groupware/        Spring 라이브러리 (그룹웨어 도메인, 스텁)
├─ office-app/       Spring Boot 실행 앱 (erp + groupware, 포트 8080)
├─ homepage-app/     Spring Boot 실행 앱 (공개, 포트 8081)
├─ office-web/       React SPA (사내, 개발 포트 5173)
├─ homepage-web/     React SPA (공개, 개발 포트 5500 · host 127.0.0.1)
├─ internal/         정적 HTML 시안 원본 (React 앱과 별개, 참고용)
│  ├─ homepage-draft-src/   홈페이지 시안 A (KO/EN HTML)
│  ├─ erp-mockup-src/
│  └─ groupware-mockup-src/
├─ docker/           로컬 PostgreSQL만
└─ README.md
```

- Flyway SQL: `common/src/main/resources/db/migration/` 아래 `table/`(DDL), `data/`(시드 DML). 규칙: `docs/db-migration.md`
- **office-app**만 기동 시 Flyway 마이그레이션 실행
- **homepage-app**은 Flyway 비활성 (`spring.flyway.enabled=false`)
- `internal/homepage-draft-src/`는 홈페이지 시안 A HTML 원본이다(`homepage-web` React 포트의 기준).
- `internal/*-mockup-src/`는 고객 시연용 정적 프로토타입 원본이다. 브라우저로 `index.html`을 열면 되고, 프로덕션 React(`office-web` 등)와는 분리되어 있다.

## 사전 준비

- JDK 21
- Node.js 20+ (npm)
- Docker (Rancher Desktop 등) — 로컬 PostgreSQL용
- IntelliJ IDEA (권장)

## 클론 (Windows)

```bat
mkdir C:\Dev
cd C:\Dev
git clone https://github.com/goldtree15/miworks.git miworks
cd miworks
```

## IntelliJ에서 열기

1. **File → Open** → `C:\Dev\miworks` (루트의 `settings.gradle`이 있는 폴더)
2. Gradle 프로젝트로 인식되면 Import
3. Project SDK를 **Java 21**로 설정
4. 실행 구성: 저장소의 `.run/`에 공유 실행 구성이 있어 Run 목록에 자동으로 나타납니다.
   - `office-app` — `kr.co.miws.office.OfficeApplication`, Active profiles: `local`
   - `homepage-app` — `kr.co.miws.homepage.HomepageApplication`, Active profiles: `local`
   - `backend` — 위 둘을 한 번에 실행(Services 창에서 앱별 로그를 나눠 봄)

또는 Gradle 태스크: `office-app:bootRun`, `homepage-app:bootRun`

### 백엔드 로그를 IntelliJ에서 실시간으로 보기

스크립트는 DB와 React만 띄우고, 백엔드는 IntelliJ에서 실행합니다.

```bat
scripts\dev-up.cmd -NoBackend
```

그다음 IntelliJ Run 목록에서 `office-app`(필요하면 `backend`)을 실행하면 Run/Services 창에 로그가 실시간으로 나오고, 디버그 실행·중단점도 그대로 쓸 수 있습니다.

- 실행 구성은 Project SDK(Java 21)로 실행되므로 시스템 `JAVA_HOME`이 JDK 27이어도 상관없습니다.
- 비밀번호 관련 설정은 따로 필요 없습니다. 시드 사용자 초기 비밀번호는 Flyway `data/V1__common_seed_user_role.sql`이 넣고(평문은 저장소 밖에서 공유), 첫 로그인 때 변경을 요구합니다. 공유 실행 구성 파일에 비밀값을 적지 않습니다.
- 종료: IntelliJ에서 앱을 멈추고 `scripts\dev-down.cmd`로 DB와 React를 내립니다. `dev-down`은 8080, 8081 포트를 쓰는 프로세스도 종료하므로 IntelliJ에서 실행 중인 앱도 함께 멈춥니다.
- 스크립트로 백엔드까지 띄운 경우의 로그는 `.dev\logs\office-app.log`에 남습니다. 실행 구성의 **Logs** 탭에 이 파일을 추가해 IntelliJ에서 볼 수도 있지만, 위 방식(IntelliJ에서 직접 실행)을 권장합니다.

## 한 번에 기동·종료 (Windows 스크립트)

아래 "로컬 PostgreSQL" ~ "React 앱" 단계를 순서대로 자동 실행합니다.

```bat
cd C:\Dev\miworks
scripts\dev-up.cmd
```

순서: DB(`docker compose up -d`, healthcheck 대기) → office-app(8080, `/api/health` 대기) → homepage-app(8081) → office-web(5173) → homepage-web(5500)

- 각 앱은 **창 없이 백그라운드**로 실행되고, 출력은 `.dev\logs\<앱 이름>.log`에 남습니다. 모두 준비되면 스크립트가 끝나며 창이 남지 않습니다.
- 예전처럼 앱마다 PowerShell 창을 띄우려면 `-ShowWindows`를 붙입니다(창을 닫으면 그 앱이 종료).
- 현재 Java가 21이 아니면(예: 시스템 JAVA_HOME이 JDK 27) `%USERPROFILE%\.jdks`, `C:\Program Files\Java` 등에서 JDK 21을 찾아 이번 실행에만 사용합니다. 시스템 설정은 바꾸지 않습니다.
- 이미 응답 중인 앱은 건너뛰고, `node_modules`가 없으면 `npm install`을 먼저 실행합니다.
- 기타 옵션: `-NoHomepage`(홈페이지 쪽 생략), `-NoWeb`(백엔드만), `-NoBackend`(DB·React만, 백엔드는 IntelliJ에서 실행), `-Open`(기동 후 브라우저 열기)

종료:

```bat
scripts\dev-down.cmd            REM 앱 창·포트 정리 + DB 중지(데이터 유지)
scripts\dev-down.cmd -KeepDb    REM DB는 유지
scripts\dev-down.cmd -ResetDb   REM DB 볼륨까지 삭제
```

`.cmd`는 실행 정책 설정 없이 `scripts\dev-*.ps1`을 호출하는 래퍼입니다. 실행 PID는 `.dev/`(git 제외)에 기록됩니다.

## 로컬 PostgreSQL (Docker)

호스트 **5433** 포트로 노출합니다 (다른 프로젝트가 5432를 쓸 수 있음).

```bat
cd C:\Dev\miworks\docker
docker compose up -d
```

| 항목 | 값 |
|------|-----|
| 데이터베이스 | `miworks` |
| 사용자 | `miworks` |
| 비밀번호 | `miworks` (로컬 전용, 운영 비밀값 아님) |
| JDBC URL | `jdbc:postgresql://localhost:5433/miworks` |
| 컨테이너명 | `miworks-postgres` |

중지: `docker compose down`  
볼륨까지 삭제: `docker compose down -v`

## 백엔드 빌드·실행

```bat
cd C:\Dev\miworks
.\gradlew.bat build
```

```bat
REM 사내 API (Flyway 적용)
.\gradlew.bat :office-app:bootRun

REM 공개 API (Flyway 미실행)
.\gradlew.bat :homepage-app:bootRun
```

헬스 체크:

- office: http://localhost:8080/api/health
- homepage: http://localhost:8081/api/health

기본 프로필은 `local`입니다.

## React 앱

```bat
cd C:\Dev\miworks\office-web
npm install
npm run dev

cd C:\Dev\miworks\homepage-web
npm install
npm run dev
```

| 앱 | 개발 URL | 비고 |
|----|----------|------|
| office-web | http://localhost:5173/login | 공유 GW+ERP 로그인 UI (시안 변환). `POST /api/auth/login`은 501 스텁 |
| homepage-web | http://127.0.0.1:5500 | 공개 홈페이지 |

프로덕션 빌드 확인:

```bat
cd office-web && npm run build
cd homepage-web && npm run build
```

개발 서버는 `/api`를 각각 office-app(8080)·homepage-app(8081)으로 프록시합니다.

### 홈페이지 SPA (homepage-web → homepage-app)

시안 A 기반 React SPA. 라우트: KO `/` `/about` `/capabilities` `/partners` `/contact`, EN `/en`….

로컬 미리보기:

```bat
cd homepage-web
npm install
npm run dev
```

http://127.0.0.1:5500 — Vite 개발 서버 (API는 8081로 프록시). Hyper-V 제외 포트(5142–5241) 회피.

homepage-app이 프로덕션 빌드를 서빙하려면:

```bat
cd homepage-web && npm run build
cd .. && .\gradlew.bat :homepage-app:bootRun
```

http://localhost:8081 — Gradle이 `homepage-web/dist`를 `classpath:/static/`으로 복사한 뒤 SPA를 서빙합니다. `/api/health`는 그대로입니다.


## Spring 프로필

| 프로필 | DB | 설명 |
|--------|-----|------|
| `local` | Docker PostgreSQL (`localhost:5433/miworks`) | README의 로컬 계정 사용 |
| `prod` | 네이버 클라우드 Cloud DB | 환경 변수로만 연결. **앱 컨테이너에 DB 포함 금지** |

운영(`prod`) 필수 환경 변수:

```text
SPRING_DATASOURCE_URL=jdbc:postgresql://<cloud-db-host>:5432/miworks
SPRING_DATASOURCE_USERNAME=...
SPRING_DATASOURCE_PASSWORD=...
```

로컬·운영 **동일 Flyway SQL**을 사용합니다. 환경별 SQL 분기는 하지 않습니다.  
마이그레이션은 office-app 기동 시 한 곳에서만 적용합니다.

## 스캐폴드 범위

포함: 멀티 모듈 빌드, health API, Flyway baseline, Docker PG, 최소 React SPA  
미포함: ERP/그룹웨어/홈페이지 기능, 인증, 본 스키마, 네이버 클라우드 배포
