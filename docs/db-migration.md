# Flyway 마이그레이션 규칙

버전: **v1.1** · 확정: 2026-12-18 · 개정: 2026-12-19(적용된 파일 규칙, 통합·번호 재정렬) · 내용 추가·변경 시 버전업

## 위치와 폴더 구분

SQL 위치: `common/src/main/resources/db/migration/`

| 폴더 | 넣는 것 | 이력 테이블 |
|---|---|---|
| `table/` | DDL: `CREATE`/`ALTER`/`DROP` (테이블, 인덱스, 시퀀스, 제약), `COMMENT ON`, 뷰·함수 | `flyway_schema_history` |
| `data/` | DML: 초기·기준 데이터(`INSERT`/`UPDATE`/`DELETE`), 공통코드, 역할·메뉴·권한 시드 | `flyway_data_history` |

- 한 파일에는 한 종류만 넣는다. 테이블을 만들고 그 테이블의 공통코드도 넣어야 하면 `table/`과 `data/`에 각각 파일을 만든다.
- 실제 개인정보·비밀값은 `data/`에도 넣지 않는다.

## 버전 번호 (폴더별)

- `table/`과 `data/`는 **각자 V1부터** 번호를 매긴다. 새 파일은 같은 폴더의 최대 번호 + 1.
- 파일명: `V{번호}__{설명}.sql` (언더스코어 2개, 설명은 snake_case).
- 같은 폴더 안에서만 번호가 겹치지 않으면 된다. `table/V3`과 `data/V3`이 함께 있어도 된다.

## 실행 순서

office-app 기동 시 Flyway를 두 번 실행한다 (`common` 모듈 `kr.co.miws.common.config.FlywayTableDataConfig`).

1. `table/` 전체 (Spring Boot 설정 `spring.flyway.*`, `locations: classpath:db/migration/table`)
2. `data/` 전체 (같은 DB 설정, location과 이력 테이블만 다름. 설정 키 `miworks.flyway.data.locations`, `miworks.flyway.data.table`)

주의:
- 새 DB에서는 **모든 테이블 마이그레이션이 끝난 뒤** data가 돈다. 그래서 data 파일은 "그 시점의 최신 스키마"에서 돌아도 깨지지 않게 쓴다. 나중에 table 쪽에서 컬럼명을 바꾸거나 지우면, 그 컬럼을 쓰는 예전 data 파일이 새 DB에서 실패할 수 있다. 그런 변경을 할 때는 같은 PR에서 새 DB 기동(테스트)으로 확인한다.
- table 마이그레이션은 data에 의존하면 안 된다(예: 시드 행이 있어야 걸 수 있는 FK·NOT NULL). 필요하면 기본값을 두거나 단계를 나눈다.
- `data/` 첫 실행 때는 이력 테이블이 없고 스키마가 비어 있지 않으므로 버전 0으로 기준선을 잡은 뒤 V1부터 적용한다.
- homepage-app은 `spring.flyway.enabled=false`라 둘 다 실행하지 않는다. 환경별 SQL 분기(프로필별 location)는 하지 않는다.

## 적용된 파일

운영·공유 DB가 있는지에 따라 하나의 규칙으로 정한다(예외를 두지 않는다).

- **운영·공유 DB가 생기기 전(지금):** 바꿀 것은 그 내용이 있는 기존 파일을 고친다. 합칠 수 있는 파일은 합치고, 폴더마다 빈 번호 없이 다시 매긴다. 체크섬이 바뀌므로 로컬 DB는 아래 「초기화」로 한 번 초기화한다.
- **운영 또는 공유 개발 DB가 생긴 뒤:** 적용된 파일의 내용은 수정하지 않는다(체크섬 불일치로 기동 실패). 바꿀 것은 같은 폴더에 새 버전으로 추가한다.
- 운영·공유 DB가 생기는 시점에 이 문서와 `docs/decisions.md`에 날짜를 남긴다.

## 통합·번호 재정렬 (2026-12-19)

컬럼만 더하던 ALTER 파일과 비어 있던 기준선을 합치거나 지우고, 폴더마다 V1부터 빈 번호 없이 다시 매겼다(`docs/decisions.md` D-MIG-1). 같은 때 모든 테이블·컬럼에 한글 COMMENT를 채웠고, 누락은 `office-app` `TableCommentMigrationTest`가 잡는다.

| 폴더 | 옛 파일 | 새 파일 |
|---|---|---|
| table | V1__baseline (빈 기준선) | 삭제 |
| table | V2__common_user_m + V9__cm_user_prev_password + V11__cm_user_account_find(ID·비밀번호 찾기) | V1__common_user_m |
| table | V3__common_code | V2__common_code |
| table | V4__common_menu_m | V3__common_menu_m |
| table | V5__common_auth | V4__common_auth |
| table | V6__common_audit_h | V5__common_audit_h |
| table | V7__hp_inquiry_m | V6__hp_inquiry_m |
| table | V8__cm_numbering_m | V7__cm_numbering_m |
| table | V10__erp_quote | V8__erp_quote |
| data | V1__baseline (no-op) | 삭제 |
| data | V2__common_seed_user_role + V4__common_seed_test_password | V1__common_seed_user_role |
| data | V3__hp_inquiry_code | V2__hp_inquiry_code |
| data | V5__cm_code_seed_common | V3__cm_code_seed_common |
| data | V6__cm_menu_code_admin | V4__cm_menu_code_admin |
| data | V7__erp_quote_code | V5__erp_quote_code |

**기존 로컬 DB는 한 번 초기화해야 한다.** 아래 「초기화」 명령 뒤 office-app을 기동하면 table V1~V8, data V1~V5가 적용된다.

## 기존 로컬 DB 전환 (2026-12-17 폴더별 넘버링 전환)

전환 전에는 두 폴더가 하나의 순번(V1~V10)을 썼다. 번호가 바뀌어 기존 DB로 기동하면 `Migration checksum mismatch for migration version 1` 등으로 실패하므로 **한 번 초기화**한다. 운영·공유 개발 DB는 아직 없어 로컬 DB만 해당된다.

| 전환 전 | 전환 후 |
|---|---|
| V1 baseline (테이블 + 마커 1행) | table/V1 (테이블), data/V1 schema_marker (마커) |
| V2~V6 | table/V2~V6 (그대로) |
| V7 common_seed_user_role | data/V2 |
| V8 hp_inquiry_m (테이블 + 공통코드) | table/V7 (테이블), data/V3 hp_inquiry_code (공통코드) |
| V9 hp_inquiry_no_seq | table/V8 |
| V10 cm_user_prev_password | table/V9 |

초기화 (로컬 데이터가 모두 지워진다):

```
# office-app을 멈춘 뒤
docker exec miworks-postgres psql -U miworks -d miworks -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
# office-app 기동 → 그 시점의 table 전체, data 전체 적용 (2026-12-19 기준 table V1~V8, data V1~V5)
```

또는 볼륨째 지우기: `docker compose -f docker/docker-compose.yml down -v` 후 다시 `up -d`.

## 초기 SQL 재작성 (2026-12-18, DB 명명규칙 확정)

> 2026-12-19부터 이 방식이 「적용된 파일」 규칙의 일부가 되었다(운영·공유 DB 전). 아래 번호는 그때의 번호다.

DB 명명규칙 확정(`docs/db-naming-guide.md`, `docs/decisions.md` D-NAME-*)에 맞춰 **이미 적용된 table/V1~V9, data/V1~V4를 직접 다시 썼다.** 운영·공유 DB가 아직 없어 가능한 1회성 예외다. **운영(또는 공유 개발) DB가 생긴 뒤에는 위 「적용된 파일」 규칙대로 새 버전만 추가한다.**

| 파일 | 바뀐 것 |
|---|---|
| table/V1__baseline | `schema_marker` 테이블 제거. 빈 기준선(`SELECT 1;`) |
| data/V1__baseline (구 `V1__schema_marker`) | 마커 INSERT 제거. no-op |
| table/V2~V7 | `CHAR` → `VARCHAR`, 코드 `VARCHAR(20)`, `_yn` `VARCHAR(1)`, 이름 변경(`menu_uri`, `grant_desc`/`revoke_desc`, 감사 `action_desc`·`target_tp`·`target_key`·`log_dt` 제거·`reg_id` NOT NULL, `inquiry_sts`, `inquiry_cont`, `expire_date`), 길이(`email` 254, `menu_nm` 200, `_desc` 1000) |
| table/V8__cm_numbering_m (구 `V8__hp_inquiry_no_seq`) | 공통 채번 테이블 `tb_cm_numbering_m` |
| data/V2, data/V3 | 컬럼 이름 변경 반영, 공통코드 `INQ_ST` → `INQ_STS` |

시간 기준도 KST로 바꿨다: 앱 `hibernate.jdbc.time_zone: Asia/Seoul`, 접속 세션 `spring.datasource.hikari.connection-init-sql: SET TIME ZONE 'Asia/Seoul'`, 로컬 Docker `TZ`/`PGTZ`.

**기존 로컬 DB는 한 번 초기화해야 한다**(체크섬·테이블 구조가 달라 기동 실패). 위 「초기화」 명령과 같다. Docker 설정(`TZ`/`PGTZ`)을 반영하려면 `docker compose -f docker/docker-compose.yml up -d`로 컨테이너를 다시 만든다(볼륨은 유지). 초기화 후 office-app을 기동하면 table V1~V9, data V1~V4가 적용된다.

---

## 버전 이력

| 버전 | 일자 | 내용 |
|---|---|---|
| v1.0 | 2026-12-18 | 확정 (GoldTree 2026-12-18 확인). 버전 표기 시작(2026-12-18) |
