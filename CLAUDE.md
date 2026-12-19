# CLAUDE.md — 엠아이웍스 홈페이지·그룹웨어·ERP

## 프로젝트 개요
- 홈페이지, 그룹웨어, ERP를 개발한다. 사용자는 20명 내외이며, ERP는 PC 전용이고 모바일은 그룹웨어의 간단한 업무만 지원한다.
- 로그인은 ID/PW 방식이다. 호스팅은 네이버 클라우드로 선정할 예정이다(미확정, 운영 DB는 Cloud DB 사용 계획).
- 기획서는 확정본이 아니며 변경될 수 있다. 우선순위를 정해 슬라이스 단위로 진행한다.
- 범위 밖: 휴가관리, 외주작업, 웹푸시, 홈택스 연동.

## 역할 분담
| 담당 | 범위 |
|---|---|
| Cursor | 공통 설계, API 계약(OpenAPI), 프론트엔드, 홈페이지 |
| Claude | 그룹웨어·ERP 백엔드 구현 |
| 공동 설계 | 스키마(Flyway 마이그레이션), 서버 규칙(권한, 감사 로그, 견적 상태 흐름) |

- 계약 문서(`docs/`)와 코드가 어긋나면 코드를 우회로 짜지 말고, 계약 문서 수정을 먼저 제안한다.
- PR은 계약 문서와 마이그레이션을 함께 검수한다.

## 작업 원칙
1. 슬라이스 단위로 진행한다. 슬라이스 0(로그인, 사용자, 감사 로그) → 슬라이스 1(견적) 순서로 하고, 설계 → 구현 → 피드백 후 다음 슬라이스로 넘어간다.
2. 미확정 항목은 "미확정"으로 표시한다. 추정으로 채우지 않는다.
3. 권한과 개인정보는 서버에서 최종 검사한다. 프론트의 메뉴 숨김에 의존하지 않는다.
4. Flyway 마이그레이션: 운영·공유 DB가 생기기 전에는 기존 파일을 고치고(합칠 수 있으면 합치고 폴더별로 빈 번호 없이 다시 매김) 로컬 DB를 초기화한다. 생긴 뒤에는 적용된 파일을 수정하지 않고 새 버전만 추가한다(`docs/db-migration.md`).
5. 실제 개인정보와 비밀값(DB 비밀번호, 키, 주민등록번호 등)은 저장소에 올리지 않는다.
6. 테스트는 컨테이너(Testcontainers 등)로 어디서나 돌아가게 한다.

## 기술 스택과 모듈 (README.md 기준)
- Java 21, Spring Boot 3.4.x, Gradle 멀티 모듈, 패키지 `kr.co.miws.*`
- DB: PostgreSQL + Flyway. 로컬은 Docker(`docker/`, 호스트 5433), 운영은 네이버 클라우드 Cloud DB(환경 변수로만 연결, 앱 컨테이너에 DB 포함 금지)
- 프론트: React + Vite (`office-web` 5173, `homepage-web` 5500 · host 127.0.0.1)
- 모듈: `common`(공통 엔티티·Flyway SQL), `erp`, `groupware`(도메인 라이브러리), `office-app`(사내 API, 8080), `homepage-app`(공개 API, 8081)
- Flyway SQL 위치: `common/src/main/resources/db/migration/` 아래 `table/`(DDL), `data/`(초기·기준 데이터 DML). 버전 번호는 폴더별로 따로 매기고, table 전체 → data 전체 순서로 실행한다(상세 `docs/db-migration.md`). 마이그레이션은 `office-app` 기동 시에만 실행하고, `homepage-app`은 실행하지 않는다. 환경별 SQL 분기는 하지 않는다.
- 현재 스캐폴드 상태: health API, Flyway baseline, 최소 SPA만 있다. 인증, 본 스키마, 도메인 기능은 아직 없다.

## 요청 처리 규칙
- 오타 수정, 단순 조회, 지시가 명확한 작업은 질문 없이 바로 수행한다.
- 요청에 상위 목표(Why), 대상(Who), 완료 기준(Success), 제약 조건(Constraint) 중 하나라도 빠져 있어서 방향이 달라질 수 있다면, 계획·코드 작성 전에 반드시 `interview-me` 스킬을 먼저 실행한다. (프로젝트: `.cursor/skills/interview-me/`, `.claude/skills/interview-me/`)
- 인터뷰로 의도가 확정되면 목표(Why)와 하지 않을 것(Out of scope)을 `docs/` 아래(예: `docs/intent/<주제>.md`)에 저장하고, 새 세션에서 깔끔하게 구현할 수 있도록 그 자리에서 턴을 멈춘다.
- 예약 작업·자동 실행 등 사용자가 응답할 수 없는 환경에서는 인터뷰를 하지 않고, 부족한 정보를 막힌 사항으로 보고한다.

## Git 브랜치
- 운영 `master`(기본), 개발 `develop`. 작업 브랜치(`feature/*`, `claude/*`)는 `develop`에서 만들고 `develop`으로 PR한다.
- `master`, `develop`에 직접 푸시하지 않는다. 긴급 수정은 `master`에서 `hotfix/*` → `master`, `develop` 모두 반영.
- 상세: `docs/git-branch-strategy.md`

## 기준 문서
- `docs/db-naming-rules.md`: DB 명명·용어·도메인 규칙(확정 2026-12-18, 테이블·컬럼 이름과 타입의 기준)
- `docs/requirements.md`: 요구사항 정의서(확정, 버전 관리). 업무 데이터 구조와 규칙은 부록 B. 테이블·컬럼 정의는 실제 테이블을 만들 때 정의한다(이전 `data-model.md`는 `docs/backup/`에 보관)
- `docs/dev-wbs.md`: 개발 WBS(확정, 버전 관리)
- `docs/db-migration.md`: Flyway 폴더(table/data)·폴더별 버전 규칙
- `docs/api/`: OpenAPI 명세
- `docs/decisions.md`: 결정 사항 누적
- `docs/TODO.md`: 할 일과 완료 기준
- `docs/handoff.md`: 세션 인수인계
- `docs/intent/`: 인터뷰로 확정한 의도(Why, Out of scope)
- `docs/git-branch-strategy.md`: 브랜치 전략
- `docs/db-naming-guide.md`: DB 명명규칙(공동작업자용 가이드)

## 작업 환경
- 메인 PC(IntelliJ)와 태블릿 원격을 번갈아 쓴다. 상태는 모두 git과 `docs/`에 남긴다.
- 세션을 끝낼 때마다 커밋하고 `docs/handoff.md`를 갱신한다.
- 같은 파일을 두 기기에서 동시에 수정하지 않는다.

## 확인 필요(미확정)
- 마감 며칠 전 알림, 전표 항목, 공급가액 수정 여부 등 기획서의 미확정 항목
