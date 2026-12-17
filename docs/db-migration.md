# Flyway 마이그레이션 규칙

## 위치와 폴더 구분

SQL 위치: `common/src/main/resources/db/migration/` (설정 `spring.flyway.locations: classpath:db/migration`)

| 폴더 | 넣는 것 |
|---|---|
| `table/` | DDL: `CREATE`/`ALTER`/`DROP` (테이블, 인덱스, 시퀀스, 제약), `COMMENT ON`, 뷰·함수 |
| `data/` | DML: 초기·기준 데이터(`INSERT`/`UPDATE`/`DELETE`), 공통코드, 역할·메뉴·권한 시드 |

- Flyway는 location 하위 폴더를 재귀로 스캔하므로 설정 변경은 없다.
- 한 파일에는 한 종류만 넣는다. 테이블을 만들고 그 테이블의 공통코드를 넣어야 하면 `table/`의 `V{n}`과 `data/`의 `V{n+1}` 두 파일로 나눈다.
- 실제 개인정보·비밀값은 `data/`에도 넣지 않는다.

## 버전 번호

- 버전은 폴더와 상관없이 **전체에서 하나의 순번**이다. 새 파일은 `table/`, `data/` 양쪽을 통틀어 가장 큰 번호 + 1을 쓴다. 같은 번호가 두 폴더에 있으면 Flyway가 기동 시 실패한다.
- 파일명: `V{번호}__{설명}.sql` (언더스코어 2개, 설명은 snake_case).
- 실행 순서는 폴더가 아니라 버전 번호 순이다.

## 적용된 파일

- 적용된 파일의 내용은 수정하지 않는다(체크섬 불일치로 기동 실패). 바꿀 것은 새 버전으로 추가한다.
- 폴더 간 이동은 내용과 파일명이 같으면 안전하다. Flyway는 버전·설명·타입·체크섬만 검증한다. (2026-12-17, 기존 위치로 V1~V8을 적용한 DB에서 폴더 이동 후 office-app 기동 시 "Successfully validated 8 migrations", 추가 적용 없음 확인. `flyway_schema_history.script` 값은 처음 적용할 때의 경로로 남는다.)

## 기존 파일 분류 (2026-12-17)

| 버전 | 폴더 | 비고 |
|---|---|---|
| V1 baseline | table | `schema_marker` 생성 + 마커 1행. 이미 적용되어 나누지 않음 |
| V2~V6 | table | |
| V7 common_seed_user_role | data | |
| V8 hp_inquiry_m | table | 테이블 생성과 공통코드(LANG_TP, INQ_ST, INQ_TP) 시드가 섞여 있음. 이미 적용되어 나누지 않음 |

이후 파일부터는 위 규칙대로 나눈다.

## 실행

- `office-app` 기동 시에만 실행한다. `homepage-app`은 `spring.flyway.enabled=false`.
- 환경별 SQL 분기(프로필별 location)는 하지 않는다.
