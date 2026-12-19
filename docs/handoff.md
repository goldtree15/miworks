# handoff

## 2026-12-19 거래처·브랜드 관리 설계 확정 (Claude, 브랜치 `claude/project-thread-khmbog`, WBS P1-12)

- 상태: **설계만 확정**. 마이그레이션(table/V8 수정)·API·화면은 아직 없다. 역할: 테이블·백엔드 API·OpenAPI는 Claude, React 화면은 Cursor.
- 문서: 설계 `docs/customer-table-design.md`, 의도 `docs/intent/customer-management.md`, 결정 `docs/decisions.md` D-ERP-23~30.
- 테이블: `tb_erp_customer_m` 변경(대표 전화·대표 이메일·비고·개업일자·검증 결과 3개·홈페이지 노출 5개 추가, 담당자 컬럼 삭제, 사업자등록번호 UNIQUE), 신규 `tb_erp_customer_contact_s`(담당자)·`tb_erp_customer_partner_s`(파트너 분류 복수)·`tb_erp_customer_file_s`(홈페이지 로고)·`tb_erp_brand_m`(브랜드). `tb_erp_business_m.brand_nm` → `brand_cd`.
- 코드: 거래처 `B26001`·`P26001`, 브랜드 `BR26001`(구분/BR + 연도 2자리 + 순번 3자리, 해마다 1부터). 사용자는 입력하지 않는다.
- **Cursor가 알아야 할 화면 변화** (ERP 시안 `customers.html` 대비):
  - 거래처 유형(사업자/개인) 선택 추가, 등록 뒤 변경 불가. 거래처 코드 입력 칸 없음(저장 후 표시).
  - 사업자등록번호 옆 버튼 이름 "진위 확인" → **"검증"**. 개업일자 입력 칸 추가(검증에 필요). 검증 결과(일치 여부·계속/휴업/폐업·검증 일시) 표시.
  - 담당자: 등록 때 1명(이름·연락처·이메일·설명), 상세 화면에서 여러 명 추가·수정·사용중지. 목록에서는 가림.
  - 브랜드 탭(거래처 상세): 브랜드명·영문명·설명, 추가·사용중지. 개인 거래처는 브랜드 없음. 수주사업 등록 화면은 거래처를 고른 뒤 그 거래처의 브랜드를 고른다(자유 입력 없음).
  - 홈페이지 파트너 영역(사업자만): 노출 여부(기본 안 함), 분류 체크 박스 복수(코스메틱·뷰티/IT·전자/패션/기타, 노출하려면 1개 이상), 거래처명이 그대로 나감(별도 표시명 없음), 영문명, 순서, 로고(저장 후 업로드)·대체 텍스트.
  - 목록: 사용처 필터(대상회사·매입처·매출처, 사용 이력에서 계산), 엑셀 다운로드.
  - homepage-web 파트너사 페이지: 공개 API(`GET /api/public/partners`)가 생기면 고정 데이터 대신 연결. 분류 코드 → 문구 매핑은 화면에서(영문 `ETC` = Lifestyle & Culture).
- 다음 할 일(Claude): V8·공통코드 시드 수정과 로컬 DB 초기화, 명명규칙 등록(`contact`·`brand`·`partner`), 거래처·브랜드 API와 공개 파트너 API, OpenAPI 명세. API 계약은 명세가 나오면 Cursor 검수.
- 미확정: 검증 필수 여부, 로고 공개 제공 경로, 개인 거래처 주민등록번호(보류).

## 2026-12-19 명명규칙 비준수 정리 (Claude, 브랜치 `claude/project-thread-mimr6u`)

- 점검(Flyway 번호 재정렬 전): table/V1~V10, data/V1~V7, `docs/api/*.openapi.yaml`을 db-naming-rules v1.2·api-guide v1.1로 점검. DB 컬럼은 모두 규칙에 맞아 마이그레이션 변경 없음.
- 문의 API(D-NAME-11): `homepage-inquiry.openapi.yaml` 0.3.0. 요청 `inquiryDesc` → `inquiryCont`, 응답 `receivedAt` → `regDt`, 길이를 DB와 같게(`email` 254, `budgetDesc`·`hopeDesc` 1000, `inquiryCont` 4000). 코드 `InquirySubmitRequest`·`InquirySubmitResponse`·`HpInquiry`·`InquiryService`, 테스트 `InquiryApiTest`.
- `_no` 정의(D-NAME-12): 외부 기관이 발급한 등록번호 포함. `biz_reg_no` 유지. db-naming-rules v1.5, db-naming-guide v1.2.
- 검증: `./gradlew build`(JDK 21) 통과, 테스트 47건(InquiryApiTest 11·AuthApiTest 14·CodeApiTest 11·QuoteSchemaMigrationTest 10·ApiPermissionDeclarationTest 1). office-web `vite build` 통과.
- Cursor 할 일: homepage-web 문의 폼을 붙일 때 `inquiryCont`·`regDt` 사용. 계약 변경 검수.
- 배열 필드(D-NAME-13): api-guide v1.3 3장에 "원소 컬럼 camelCase 복수형" 추가. 로그인 응답 `roles`·`modules` → `roleCds`·`moduleCds`(`office-auth.openapi.yaml` 0.5.0, `LoginUser`·`AuthService`·`AuthController`·`AuthApiTest`, office-web `session.jsx`·`ApiCheckPage.jsx`·`api/session.js`). `LoginUser` serialVersionUID 3이라 기존 로그인 세션은 다시 로그인해야 한다.

## 2026-12-19 홈페이지 문의 첨부파일 (Claude, 브랜치 `claude/project-thread-93s4jb`, Flyway 정리 브랜치 `claude/project-thread-oozwf4` 위에서 작업)

- 의도·설계: `docs/intent/homepage-attachment.md`(확정). 결정 D-FILE-1~6: multipart 한 번에 제출, 최대 3개·합계 20MB, pdf·jpg·jpeg·png·doc(x)·xls(x)·ppt(x)·hwp(x)만(확장자 + 시그니처), 바이러스 검사 없음(1차), 공통 `tb_cm_file_m` + 업무별 `_s`, 저장소는 로컬 디스크(Object Storage는 C-4 뒤).
- 마이그레이션: table/V9 `V9__cm_file_m.sql`(`tb_cm_file_m`, `tb_hp_inquiry_file_s`, 모든 컬럼 한글 COMMENT). table/V6 주석의 "첨부 Out of scope" 문구를 고쳤다(체크섬 변경, Flyway 정리 브랜치와 같이 로컬 DB 1회 초기화로 해결).
- 코드: `common` `file`(AttachmentType·FileStorage·LocalFileStorage·FileService·CmFile·FileConfig), `ErrorCode.PAYLOAD_TOO_LARGE`(413), `FieldErrorCode` `TOO_MANY_FILES`·`FILE_TOO_LARGE`·`FILE_TYPE_NOT_ALLOWED`. `homepage-app` multipart 접수(`InquiryController.submitWithFiles`), `InquiryAttachments`, `HpInquiryFile`, 413 전역 처리. 설정 `miworks.inquiry.attachment.*`, `miworks.file.local-root`(환경 변수 `MIWORKS_FILE_ROOT`, 기본 `data/files`, .gitignore 추가), `spring.servlet.multipart` 20MB/21MB.
- 문서: OpenAPI `homepage-inquiry` v0.2.0, api-guide v1.2, db-naming-rules v1.4(도메인 `FILE_EXT`·`FILE_PATH`·`FILE_SIZE`, `HASH` 용도), requirements v1.5, db-migration(table V1~V9), decisions 2026-12-19 홈페이지 문의 첨부.
- 테스트: `InquiryAttachmentApiTest` 11건 + 기존 `InquiryApiTest` 11건 통과, office-app 전체(COMMENT 검사 포함) 통과.
- 화면(Cursor 할 일): 문의 화면 API 연결(`homepage-web/src/api/inquiries.js`, `ContactPage.jsx`)은 메인 체크아웃 develop에 커밋 안 된 작업으로만 있어 건드리지 않았다. 연결할 때 첨부가 있으면 `FormData`에 `inquiry`(JSON Blob, `application/json`)와 `files`(최대 3개)를 넣어 보내고, 400 필드 `files`·413 `PAYLOAD_TOO_LARGE`를 문구로 보여 준다. `input accept`는 안내용(서버가 최종 검사).
- 범위 밖: 문의함 첨부 다운로드 API(권한·감사 `VIEW_PI`), 개인정보 파기 시 첨부 삭제, 고아 파일 정리 배치, Object Storage 구현, ClamAV.

## 2026-12-19 Flyway 정리·COMMENT 채우기 (Claude, 브랜치 `claude/project-thread-oozwf4`)

- COMMENT: 빠져 있던 컬럼 COMMENT 164개를 각 테이블을 만든 SQL에 직접 넣었다. 누락 검사 `TableCommentMigrationTest` 추가(D-MIG-3).
- 통합·번호 재정렬(B안, D-MIG-2): table V1~V8, data V1~V5. 옛 번호와 새 번호 대응표는 `docs/db-migration.md` v1.1.
- 규칙 변경(D-MIG-1): 운영·공유 DB 전에는 기존 파일을 고치고 로컬 DB 초기화, 생긴 뒤에는 새 버전만. `CLAUDE.md` 작업 원칙 4도 같이 바꿨다.
- ID·비밀번호 찾기(`claude/project-thread-w6i3td`)의 table/V11 컬럼 4개·인덱스 2개·COMMENT는 이 브랜치 table/V1에 들어 있다. 그 브랜치는 V11 파일을 지워야 한다(머지 순서와 관계없이 최종 상태에 V11이 없어야 함).
- 다음 할 일: PC 로컬 DB 1회 초기화(`db-migration.md` 「초기화」) 후 office-app 기동 확인.
- 지난 기록(decisions·handoff 이전 항목, 명명규칙 부록 A)의 번호는 그 시점 번호라 고치지 않았다.

## 2026-12-19 견적 슬라이스 설계·API 계약 초안 (Claude, 브랜치 `claude/project-thread-4t5903`, WBS P1-02)

- 의도: `docs/intent/quote-design-contract.md` v1.0. 고객 자료(조직도·거래처·견적 양식·항목) 없이 할 수 있는 뼈대만.
- 경위: 처음 브랜치(`claude/project-thread-c319nm`)는 develop 일괄 푸시·되돌리기(PR 29·30)로 공통코드 화면만 develop에 들어갔다. 이 브랜치는 develop에서 새로 따서 견적 SQL·테스트를 다시 넣고(75d63ec 되돌림) 보완했다.
- 마이그레이션: table/V10 `tb_erp_customer_m`·`tb_erp_business_m`·`tb_erp_project_m`·`tb_erp_quote_m`·`tb_erp_quote_line_d`·`tb_erp_quote_h`·`tb_erp_quote_margin_h`·`tb_erp_quote_merge_s`. data/V7 공통코드 `CUSTOMER_TP`·`PROJECT_CLS1_TP`·`PROJECT_CLS2_TP`·`QUOTE_TP`·`QUOTE_STS`·`SUPPL_TP`·`LINE_TP`. 로컬 DB를 `scripts/dev-down.cmd -ResetD`로 초기화한 뒤 V10·V7을 직접 고쳤다(D-ERP-20). **V10·V7이 이미 적용된 DB가 있으면 다시 초기화해야 한다.**
- 설계 결정(decisions.md 2026-12-19 견적 설계 D-ERP-13~22): 마진 금액 별도 컬럼 `margin_amt`(`offer_amt` 없음)·마진 이력 테이블, 사업 등록자 = 팀장(`business.leader_id`, 프로젝트에는 팀장 컬럼 없음), 세금신고 분류 `tax_cls1_tp`·`tax_cls2_tp`(검수완료 때 복사), 분류 2단계 값 `VMD`·`ARCH`·`EXHIB`, 프로젝트 등록 때 견적 생성, 매출 라인은 일반사원 등급에게 서버가 가림, 통합 견적 = 담당완료 이후 2건 이상, 사용 중지 후 새 견적(부분 UNIQUE), `QUOTE_STS` `SUPPL` → `SUPPL_REQ`, `vat_amt` 기본값 없음.
- 규칙 등록: db-naming-rules v1.2(단어 `merge`·`margin`, 도메인 `ADDR`, 코드 그룹 7개, §6 컬럼 이름), db-naming-guide v1.1, api-guide v1.1(9장 시드 목록, 2장 상태 전이 URL 확정, 4장 `INVALID_STATE`). `ErrorCode.INVALID_STATE`(409) 추가.
- 계약 초안: `docs/api/office-quote.openapi.yaml` 0.2.0-draft. `POST /api/quotes`는 통합 견적 전용, PUT 마진(`marginRt`·`marginAmt` 필수·nullable), `inspectDt`·세금신고 분류 응답, 마진 이력 조회 추가.
- 테스트: `QuoteSchemaMigrationTest`(테이블·시드·프로젝트당 사용 중 견적 하나·중지 후 새 견적·부가세 기본값 없음·마진 이력·세금신고 분류 짝·통합 연결·CHECK). `CodeApiTest` 목록 검색 키워드 `zt_`.
- 미확정(컬럼 안 넣음): 개인 거래처 주민등록번호 저장 방식, 브랜드 코드화, 마감일자 이력, 부서·참여 인원, 마진 절삭·입력 시점·직접 수정, 세금신고일자(P2), 라인 단위·부가세 구분·음수 허용·입력 단계·전표일자·전표번호 형식, 통합 견적 번호·시작 상태·중복 통합, 번호 형식(REQ-ERP-017), `_h`·`_s` 하위 자원 이름 규칙(Cursor와).
- 후속: Cursor와 계약 초안 맞추기, 메뉴 `ERP_QUOTE` 시드는 구현 때. 프로젝트 API(P1-14)에 견적 동시 생성·분류 재작성 넣기. 엔티티·서비스·화면(P1-12·P1-14·P1-15).
## 2026-12-19 기준 CRUD 화면 템플릿 확정 — 공통코드 관리 (Claude, 브랜치 `claude/project-thread-c319nm`, WBS P1-01)

- 사용자 결정: 공통코드 관리 화면을 백엔드부터 React 화면까지 끝까지 만들어 기준 화면으로 삼는다(이전 의도 문서에서는 화면을 범위 밖으로 뒀으나 이번에 포함).
- 백엔드: 공통코드 API 점검 결과 보완할 것 없음(코드 변경 없음).
- office-web: 세션·메뉴 가드(`src/app/session.jsx`: `AppRoot`·`OfficeRoute`·`useMenuAuth`), 화면 공통 훅(`src/app/api-hooks.js`), 알림(`src/app/notice.jsx`), 조각(`src/components/Field·Pagination·CodeSelect`), 기본 스타일 `src/styles/ui.css`, 화면 `src/pages/cm/codes/`(목록·등록/상세·코드 패널·routes). 로그인 화면을 `sessionApi`로 연결하고 비밀번호 변경 화면(`/password`)을 추가. 옛 로그인 stub `src/api/auth.js` 삭제. `OfficeShell`에 `homeTo`·`onLogout`·`menuNote` prop 추가(기본값은 예전과 같음).
- 규칙 문서: `docs/react-screen-template.md` v1.1 7.1절(기준 업무 화면 구성·화면 규칙·새 화면 만들기 순서).
- 검증: `npm run build` 통과. 임시 PostgreSQL(5543)·office-app(8180)·vite(5183)로 브라우저에서 로그인 → 첫 로그인 비밀번호 변경(정책 오류 표시 포함) → 목록·검색·정렬 → 그룹 등록(형식·필수·중복 오류) → 코드 추가·사용 중지 → 없는 그룹 404 → 권한 회수 후 저장 403(버튼 사라짐) → 로그아웃 → `next`로 복귀 확인.
- Cursor 할 일: 기준 화면 디자인 다듬기(`ui.css` 클래스는 유지), 정식 버튼·입력·표 컴포넌트 선정 시 `ui-*`를 대체.
- 미확정: 엑셀 내보내기, 화면 이탈 시 작성 중 확인, 동시 수정 충돌 표시.
- 후속: 견적 준비(슬라이스 1, 자료 없이 가능한 부분)를 이 템플릿 기준으로 진행.


## 2026-12-18 API 공통 규약·메뉴 권한 검사·공통코드 관리 API (Claude, 브랜치 `claude/project-thread-8d7qbq`)

- 규칙 문서: `docs/api-guide.md`(화면-백엔드 연계 표준 + 백엔드 CRUD 규칙, 확정 v1.0), 결정 `docs/decisions.md` D-API-1~11, 계약 `docs/api/office-code.openapi.yaml`(신규)·`office-auth.openapi.yaml` 0.2.0.
- 사용자 결정: JSON 여부 값 `"Y"`/`"N"`(이름 끝 `Yn`), 업무 권한은 메뉴 CRUD 권한표 + 모듈 권한으로 매 요청 검사.
- 코드: `common` `api`(ErrorCode·ApiError·ApiException·PageQuery·PageResponse·ListResponse·Likes), `audit`(AuditLogger 이동, AuditContext), `code`(공통코드 엔티티·서비스), `BaseEntity` 기본 컬럼화, JVM timezone 고정. `office-app` `web`(전역 예외 핸들러, +09:00 Jackson, 감사 컨텍스트), `permission`(@MenuAuth·@LoginOnly·@PublicApi, 인터셉터, `/api/auth/menus`), `code`(컨트롤러·DTO). homepage-app도 공통 `ApiError` 사용.
- 시드: data/V5(YN_CD·SYS_CD·NUMBERING_TP), data/V6(CM_CODE 메뉴·ADMIN 권한·admin CM 모듈). 새 버전 추가라 로컬 DB 초기화는 필요 없다.
- 검증: `./gradlew test` office-app 26건(공통코드 11, 권한 선언 1 포함)·homepage-app 11건 통과.
- Cursor 할 일: `docs/api-guide.md` 1부(2~10장) 기준으로 공통 fetch 래퍼(CSRF·401·CSRF_INVALID 재시도), 로그인 응답 필드 변경(`pwInitYn`·`pwExpiredYn`), `/api/auth/menus` 메뉴·버튼, 공통코드 관리 화면.
- 샘플(의도 `docs/intent/crud-skeleton-and-api-client.md`): 백엔드 복사용 뼈대 `templates/backend-crud/`(ERP 항목 예시로 복사해 컴파일·테스트 4건 통과 확인 후 폐기), office-web 공통 클라이언트 `src/api/client.js`·`session.js`·`codes.js`, 개발 전용 `/dev/api-check`(운영 빌드 제외 확인). 클라우드에서 office-app(local)+vite+Playwright로 로그인→비밀번호 변경→메뉴→목록·등록·409·400·CSRF 재시도 연계 확인.
- 로컬 연계 확인 메모: data/V4가 시드 사용자 비밀번호를 정해 둬서 `MIWORKS_AUTH_DEV_INIT_PASSWORD`는 자리표시 값일 때만 쓰인다.
- 후속: `CmUser`를 common으로 이관, 데이터 범위(부서·권한 범위), MENU_TP·AUDIT_TP, 견적(사용자 확인 후).

## 2026-12-18 DB 명명규칙 확정 · 초기 SQL 재작성 · KST 전환 (Claude, 브랜치 `claude/db-naming-rules`, 로컬 커밋만)

- 명명규칙 확정: 공동작업자용 가이드 `docs/db-naming-guide.md`(PR #23, develop 머지). 결정 요약은 `docs/decisions.md` D-NAME-1~10.
- **초기 Flyway SQL 재작성(1회성 예외)**: table/V1~V9, data/V1~V4를 확정 규칙대로 다시 썼다. `schema_marker` 제거, 채번은 공통 `tb_cm_numbering_m`. 상세 `docs/db-migration.md` 「초기 SQL 재작성」.
- 코드: `HpInquiry`(inquiry_sts·inquiry_cont·expire_date, CHAR trim 제거), `InquiryNoGenerator`(공통 채번 UPSERT, numbering_tp=INQ), `AuditLogger`(action_desc·target_tp·reg_dt, 로그인 전 reg_id=ANONYMOUS), `CmUser`·`AuthService`(VARCHAR, TRIM 제거), KST 전환(yml `time_zone: Asia/Seoul`, Hikari `SET TIME ZONE 'Asia/Seoul'`, `Clock`/`LocalDateTime.now`를 Asia/Seoul로, docker `TZ`/`PGTZ`).
- API 계약은 바꾸지 않았다: 요청 필드 `inquiryDesc`는 그대로이고 DB 컬럼만 `inquiry_cont`. `inquiryCont`로 바꿀지는 Cursor(API 계약 담당)와 협의.
- 검증: `./gradlew build`(JDK 21) 성공, InquiryApiTest 11건·AuthApiTest 14건 통과. 로컬 DB 초기화 후 office-app 기동 시 table V1~V9·data V1~V4 적용, 로그인 실패·문의 접수 호출로 reg_dt가 KST인 것 확인.
- **Cursor·다른 기기도 로컬 DB를 한 번 초기화해야 한다**(`docs/db-migration.md`). 초기화 전 덤프 백업은 저장소 밖에 있다.
- 후속: 공통코드 시드(YN_CD·SYS_CD·EMP_TP·ROLE_TP·NUMBERING_TP 등, 현재는 LANG_TP·INQ_STS·INQ_TP만), 보류 그룹 MENU_TP·AUDIT_TP 재검토, D-INQ-8 문의 상태 값 확정.


## 2026-12-17 홈페이지 시안 A HTML 원본 반영

- Agent Store에만 있던 `internal/homepage-draft-src/`(시안 A KO/EN HTML·fonts·build 스크립트)를 저장소에 추가.
- 브랜치 감사: 기존 feature/claude 브랜치 unique 커밋은 squash 머지로 develop에 이미 반영됨. Origin draft-review #6/#7 대시보드는 PR #15 `groupware-mockup-src`와 동일 크기.

## 2026-12-17 Flyway 폴더별 넘버링 (Claude, 브랜치 `claude/project-thread-xpxt8p`)

- `table/`과 `data/`가 각자 V1부터 번호를 매긴다. office-app 기동 시 table → data 순서로 Flyway를 두 번 실행한다(`common` `FlywayTableDataConfig`, 이력 `flyway_schema_history` / `flyway_data_history`).
- 섞여 있던 시드를 분리: V1 마커 → `data/V1`, V8 공통코드 → `data/V3`. 시드 사용자는 `data/V2`.
- **기존 로컬 DB는 한 번 초기화해야 한다**(번호가 바뀌어 검증 실패). `docs/db-migration.md`의 "기존 로컬 DB 전환" 참고.

## 최근 (2026-12-17 Asia/Seoul) — 사내 로그인 백엔드

- office-app에 Spring Security 세션 로그인 구현: `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/auth/csrf`, `POST /api/auth/logout`, `POST /api/auth/password`, `POST /api/auth/password/keep`.
- 계약: `docs/api/office-auth.openapi.yaml`, 결정: `docs/decisions.md` D-AUTH-*.
- 스키마: `db/migration/table/V9__cm_user_prev_password.sql`(직전 비밀번호 해시, 폴더별 넘버링 전 V10).
- 로컬 로그인 시험: 환경 변수 `MIWORKS_AUTH_DEV_INIT_PASSWORD`(정책 충족 값)를 주고 office-app(local) 기동 → 시드 사용자(admin, emp01 …) 초기 비밀번호 설정, 첫 로그인 시 변경 강제.
- 프론트 할 일(Cursor): 상태 변경 요청에 `X-XSRF-TOKEN` 헤더, 앱 진입 시 `/api/auth/me`, `passwordChangeRequired`면 변경 화면, `passwordExpired`면 변경/유지 알람, 401이면 로그인 화면.
- 다음(백엔드): 잠금 해제·임시 비밀번호 발급(사원관리), 업무 API 권한 검사에 `ROLE_*`/`MODULE_*` 적용.

## 2026-12-17 홈페이지 문의 접수 백엔드

- 브랜치 `claude/project-thread-lhy2ww` (develop 기준).
- `homepage-app`에 `POST /api/public/inquiries` 구현(패키지 `kr.co.miws.homepage.inquiry`).
  - 계약: `docs/api/homepage-inquiry.openapi.yaml` (Cursor는 이 문서 기준으로 contact 폼 연동)
  - 결정·미확정: `docs/decisions.md` (D-INQ-1~12)
- `tb_hp_inquiry_no_seq`(`db/migration/table/V8`, 폴더별 넘버링 전 V9): 접수번호 일자별 채번 카운터. office-app 기동 시 적용된다.
- 테스트: `homepage-app` `InquiryApiTest`(Testcontainers PostgreSQL, 11건). Docker가 켜져 있어야 한다.
  - 로컬 실행: JAVA_HOME을 JDK 21로 두고 `./gradlew build`.
- 다음 할 일
  - Cursor: homepage-web contact 폼을 API에 연결(허니팟 `website` 숨김 필드, `consentYn: "Y"`, fieldErrors code로 KO/EN 문구 표시, 429 처리).
  - 미확정 정리: 처리 상태 코드(D-INQ-8), 접수번호 형식(D-INQ-1), 알림 메일(D-INQ-7).
  - 그룹웨어 문의함 슬라이스(목록·상세·상태 변경, 개인정보 열람 감사 로그).

## 2026-12-17 Flyway 폴더 분류 (Claude, 브랜치 `claude/project-thread-xpxt8p`)

- `db/migration`을 `table/`(V1~V6, V8), `data/`(V7)로 나눔. 파일명·내용 그대로라 이미 적용된 DB도 검증 통과(로컬 PostgreSQL 16에서 확인).
- 규칙: `docs/db-migration.md`, Cursor 규칙 `.cursor/rules/db-migration.mdc`.
- PR #14의 `V9__hp_inquiry_no_seq.sql`도 `table/`로 옮김.

## 이전 (2026-12-16 Asia/Seoul)

- 시안 A → `homepage-web` React SPA 포트 진행 (브랜치 `cursor/homepage-draft-a-react-95e7`).
- 라우트 KO `/`…`/contact`, EN `/en`…. 정적 콘텐츠 + CMS 슬롯. `homepage-app`이 Vite dist 서빙.
- 미리보기: `cd homepage-web && npm run dev` → http://127.0.0.1:5500 (Hyper-V 제외 포트·::1 EACCES 회피)
