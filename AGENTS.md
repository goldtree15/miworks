# AGENTS.md — 엠아이웍스 (miworks)

Cursor/에이전트용 프로젝트 지침. 상세 스택·역할 분담은 `CLAUDE.md`를 본다.

## 요청 처리 규칙
- 오타 수정, 단순 조회, 지시가 명확한 작업은 질문 없이 바로 수행한다.
- 요청에 상위 목표(Why), 대상(Who), 완료 기준(Success), 제약 조건(Constraint) 중 하나라도 빠져 있어서 방향이 달라질 수 있다면, 계획·코드 작성 전에 반드시 `interview-me` 스킬을 먼저 실행한다. (프로젝트: `.cursor/skills/interview-me/`, `.claude/skills/interview-me/`)
- 인터뷰로 의도가 확정되면 목표(Why)와 하지 않을 것(Out of scope)을 `docs/` 아래(예: `docs/intent/<주제>.md`)에 저장하고, 새 세션에서 깔끔하게 구현할 수 있도록 그 자리에서 턴을 멈춘다.
- 예약 작업·자동 실행 등 사용자가 응답할 수 없는 환경에서는 인터뷰를 하지 않고, 부족한 정보를 막힌 사항으로 보고한다.

## Git 브랜치
- 운영 `master`(기본), 개발 `develop`. 작업 브랜치(`feature/*`, `cursor/*`, `claude/*`)는 `develop`에서 만들고 `develop`으로 PR한다.
- `master`, `develop`에 직접 푸시하지 않는다. 긴급 수정은 `master`에서 `hotfix/*` → `master`, `develop` 모두 반영.
- 상세: `docs/git-branch-strategy.md` (Cursor 규칙: `.cursor/rules/git-branch-strategy.mdc`)

## Flyway 마이그레이션
- SQL은 `common/src/main/resources/db/migration/` 아래 `table/`(DDL)과 `data/`(초기·기준 데이터 DML)로 나눠 둔다. 한 파일에 섞지 않는다.
- 버전 번호는 폴더별로 따로 매긴다(같은 폴더 최대 번호 + 1). 실행은 table 전체 → data 전체. 적용된 파일은 수정하지 않는다.
- 상세: `docs/db-migration.md` (Cursor 규칙: `.cursor/rules/db-migration.mdc`)

## 스킬
- `interview-me`: Addy Osmani agent-skills. 요구사항이 모호할 때 한 질문씩 인터뷰한다.