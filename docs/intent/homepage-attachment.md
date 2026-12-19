# 홈페이지 문의 첨부파일 처리 — 검토안

상태: **확정(GoldTree, 2026-12-19)** · 결정: 6번은 구현까지, 나머지는 추천안 · 기록 `decisions.md` D-FILE-1~6
범위: 홈페이지 문의 폼(REQ-HP-020)의 첨부. 같은 방식을 이후 결재·게시판·견적 엑셀 원본에도 쓴다는 전제로 공통 부분을 함께 본다.

## 1. 현재 상태(확인한 것)

| 항목 | 현재 | 근거 |
|---|---|---|
| 요구사항 | 문의 폼 항목에 "첨부"가 있다 | `requirements.md` REQ-HP-020 |
| API | JSON 본문만 받는다. 첨부 없음 | `docs/api/homepage-inquiry.openapi.yaml` |
| 테이블 | `tb_hp_inquiry_m`에 첨부 없음(주석에 "첨부 Out of scope") | table/V6 |
| 결정 | 첨부파일은 범위 밖으로 미뤘다 | `decisions.md` 2026-12-17 범위 밖 |
| 화면 | "파일 선택" 모양만 있고 동작하지 않는다. 안내 문구 "기획서·참고 이미지 (최대 20MB)" | `ContactPage.jsx`, `content/ko.js` |
| 저장소 | 운영은 네이버 클라우드 Object Storage(사진·첨부) 계획. 계약은 미확정(C-4) | `architecture-recommendation.md` §5 |
| 명명 | 정보 구간 `file`(금지어 `attach`, `atch`), 업무 키 예시 `file_key` | `db-naming-rules.md` |
| 개인정보 | 처리완료 1년 뒤 문의자 개인정보 파기 | REQ-GW-182 |

## 2. 검토 항목과 선택지

### 2.1 업로드 방식

| 안 | 내용 | 장점 | 단점 |
|---|---|---|---|
| **A. 한 번에 제출(추천)** | `multipart/form-data` 한 요청에 문의 JSON(part `inquiry`)과 파일(part `files`)을 함께 보낸다 | 구현이 가장 단순. 문의 없이 떠도는 파일이 생기지 않음. 기존 허니팟·횟수 제한이 그대로 파일도 막음 | 큰 파일이면 제출 버튼 뒤 대기 시간이 김(20MB 기준 문제없음) |
| B. 먼저 올리고 토큰 제출 | 파일을 임시 업로드 API에 먼저 올려 토큰을 받고, 문의 제출 때 토큰을 보낸다 | 파일별 진행률·개별 실패 처리 | 공개 임시 업로드 API가 따로 생겨 남용 방어가 두 곳. 제출 안 된 임시 파일 정리 배치 필요 |
| C. Object Storage 직접 업로드 | 서버가 사전 서명 URL을 주고 브라우저가 저장소로 바로 올린다 | 서버 부하 없음, 수백 MB도 가능 | 저장소 CORS·서명·검증 후처리까지 복잡. 공개 폼에는 과함 |

추천: **A**. 사용자 20명 규모, 첨부 20MB 이하라 서버를 거쳐도 부담이 없다.
첨부 없는 JSON 단독 요청도 계속 받는다(같은 URL, Content-Type으로 구분).

### 2.2 저장 위치

- 운영: Object Storage **비공개 버킷**. 공개 URL을 만들지 않는다.
- 로컬·테스트: 로컬 디스크 폴더(설정값). 코드에서는 `FileStorage` 인터페이스 하나로 감싸고 구현만 바꾼다(로컬 디스크 / S3 호환). 네이버 Object Storage는 S3 호환이라 AWS SDK로 붙는다.
- 저장 이름: 원래 파일명을 쓰지 않고 `file_key`(UUID)로 저장한다. 경로 예 `hp/inquiry/2026/12/{file_key}`. 원래 파일명은 DB에만 둔다.
- DB에 파일 내용(BYTEA)을 넣는 안은 백업·DB 용량 부담 때문에 추천하지 않는다.
- Object Storage 계약 전(C-4 미확정)에는 로컬 디스크 구현으로 개발·테스트한다.

### 2.3 크기·개수·형식 제한

| 항목 | 추천(결정 필요) | 비고 |
|---|---|---|
| 개수 | 최대 3개 | |
| 크기 | 합계 20MB(파일당 20MB) | 화면 안내 "최대 20MB"와 맞춤 |
| 허용 형식 | pdf, jpg·jpeg·png, ppt·pptx, doc·docx, xls·xlsx, hwp·hwpx | 기획서·참고 이미지 용도 |
| 금지 | zip 등 압축파일, 실행파일(exe, js, bat 등), svg·html | 압축은 안을 검사할 수 없고, svg·html은 스크립트를 담을 수 있다 |

검사는 서버에서 한다: 확장자 허용 목록 + 파일 앞부분(시그니처) 형식 확인 + 크기. 시그니처 확인은 라이브러리 없이 `common` `AttachmentType`에 둔다(D-FILE-3). 화면의 `accept` 속성은 안내용일 뿐이다.
웹 서버·프록시(Nginx 또는 로드밸런서)와 Spring `multipart.max-file-size`·`max-request-size`도 같은 한도로 맞춘다.

### 2.4 보안

| 위험 | 대책 |
|---|---|
| 악성 파일 | 형식 허용 목록·매직 바이트 확인. 다운로드는 항상 `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`로 내려 브라우저에서 바로 열리지 않게 한다. 서버는 파일을 열거나 미리보기 변환하지 않는다 |
| 바이러스 검사 | (결정 필요) 1차는 검사 없이 위 대책만, ClamAV는 운영 후 필요하면 추가(추천) / 처음부터 ClamAV 컨테이너 |
| 경로 조작 | 원래 파일명을 저장 경로에 쓰지 않는다(UUID). 원래 파일명은 길이·제어문자만 정리해 DB에 둔다 |
| 남용(용량 채우기) | 허니팟·IP 횟수 제한(D-INQ-2)을 파일 저장 **전에** 통과해야 한다. 허니팟에 걸리면 파일도 저장하지 않는다 |
| 접근 권한 | homepage-app은 파일을 내려주지 않는다(업로드만). 다운로드는 office-app 그룹웨어 문의함에서 문의 열람 권한자만, 서버가 권한 검사 후 스트리밍. 감사 로그 `VIEW_PI`(또는 `DOWNLOAD`)를 남긴다 |
| 로그 | 원래 파일명은 개인정보가 들어 있을 수 있어 로그에 남기지 않는다(D-INQ-6과 같음). `file_key`만 남긴다 |
| 메일 알림 | 담당자 알림 메일(D-INQ-7)에는 첨부를 붙이지 않고 "첨부 N건"과 문의함 링크만 넣는다 |

### 2.5 DB 테이블 방향

| 안 | 내용 | 장점 | 단점 |
|---|---|---|---|
| **1. 공통 파일 마스터 + 업무별 연결 테이블(추천)** | `tb_cm_file_m`(파일 메타) 하나와, 첨부가 있는 업무마다 연결 `_s` 테이블(`tb_hp_inquiry_file_s`, 이후 `tb_gw_appr_file_s` 등) | FK로 정합성 보장. 저장·삭제·다운로드 코드는 공통 하나. 규칙이 하나라 예외가 없다 | 업무마다 연결 테이블 하나씩 늘어남 |
| 2. 공통 파일 마스터 + 대상 컬럼 | `tb_cm_file_m`에 `target_tp`·`target_key`로 어느 업무 행인지 적는다 | 테이블 하나로 끝 | FK가 없어 고아 데이터가 생겨도 DB가 못 막음 |
| 3. 업무별 파일 테이블 | `tb_hp_inquiry_file_d`처럼 업무마다 메타 전체를 따로 둔다 | 업무 하나만 보면 단순 | 같은 컬럼·코드가 업무 수만큼 복제됨 |

결정: **1**. 요구사항의 `tb_file`·`tb_gw_appr_file` 표기를 `tb_cm_file_m`·`tb_gw_appr_file_s`로 고쳤다(`requirements.md` v1.5).

확정 테이블(table/V9 `V9__cm_file_m.sql`, 컬럼 도메인은 `db-naming-rules.md` v1.4에 등록):

`tb_cm_file_m` 파일 메타 마스터
| 컬럼 | 타입 | 설명 |
|---|---|---|
| `seq` | BIGINT IDENTITY PK | 일련번호 |
| `file_key` | VARCHAR(50) UNIQUE | 파일 키(UUID). 저장소 객체 이름 |
| `file_nm` | VARCHAR(200) NULL | 원래 파일명. 200자를 넘으면 확장자를 살려 자름. 개인정보 파기 후 NULL |
| `file_ext` | VARCHAR(10) | 확장자(소문자). 내려받을 때 Content-Type은 이 값으로 정한다(MIME 컬럼 없음) |
| `file_size` | BIGINT | 바이트 |
| `file_hash` | VARCHAR(255) | SHA-256 16진수 64자 |
| `file_path` | VARCHAR(300) | 저장소 안 상대 경로 `hp/inquiry/yyyy/MM/{file_key}` |
| `del_yn` | VARCHAR(1) | 실제 파일을 지웠는지 |
| 기본 컬럼 | | `use_yn`·`reg_id`·`reg_dt`·`upd_id`·`upd_dt` |

검토안의 `content_tp`·`storage_tp`·`del_dt`는 뺐다. MIME은 확장자로 정해지고, 저장소 구분은 설정 하나로 정하며, 삭제 일시는 `upd_dt`로 충분하다.

`tb_hp_inquiry_file_s` 문의–파일 연결
| 컬럼 | 타입 | 설명 |
|---|---|---|
| `seq` | BIGINT IDENTITY PK | 일련번호 |
| `inquiry_seq` | BIGINT FK → `tb_hp_inquiry_m.seq` | 문의 |
| `file_seq` | BIGINT FK → `tb_cm_file_m.seq` | 파일 |
| `sort_ord` | INTEGER | 표시 순서(제출 순서, 0부터) |
| 기본 컬럼 | | `use_yn`·`reg_id`·`reg_dt`·`upd_id`·`upd_dt` |

### 2.6 저장 순서와 실패 처리

1. 횟수 제한 → 허니팟(걸리면 파일도 저장하지 않고 가짜 201) → 입력·파일 검증(400)
2. 파일을 저장소에 쓴다(쓰는 중 실패하면 그 요청에서 쓴 파일을 지운다)
3. 문의·파일 메타·연결을 한 트랜잭션으로 저장
4. 3이 실패하면 2에서 쓴 파일을 지운다. 지우기도 실패하면 로그(`file_key`만)를 남긴다. 고아 파일 정리 배치는 범위 밖

계약: `POST /api/public/inquiries`가 `multipart/form-data`도 받는다(`docs/api/homepage-inquiry.openapi.yaml` v0.2.0).
첨부 오류는 400 `VALIDATION_FAILED`의 필드 `files`(코드 `TOO_MANY_FILES`·`FILE_TOO_LARGE`·`FILE_TYPE_NOT_ALLOWED`), 요청 전체가 서버 상한(21MB)을 넘으면 413 `PAYLOAD_TOO_LARGE`.

### 2.7 보관·파기

- 문의 개인정보 파기(처리완료 + 1년, REQ-GW-182) 때 첨부는 내용 전체가 개인정보일 수 있으므로 **실제 파일을 지우고** `file_nm`을 비우고 `del_yn='Y'`로 둔다. 메타(크기·형식)는 통계용으로 남긴다.
- 파기 배치는 문의 파기 배치와 같이 만든다(범위 밖).

## 3. 결정(2026-12-19)

| # | 항목 | 결정 |
|---|---|---|
| F-1 | 업로드 방식 | multipart 한 번에 제출(D-FILE-1) |
| F-2 | 개수·크기 | 최대 3개, 합계 20MB(D-FILE-2) |
| F-3 | 허용 형식 | pdf·jpg·jpeg·png·doc·docx·xls·xlsx·ppt·pptx·hwp·hwpx, 압축·svg·html 불가(D-FILE-3) |
| F-4 | 바이러스 검사 | 1차 없음, 필요 시 ClamAV(D-FILE-4) |
| F-5 | 테이블 방식 | 공통 `tb_cm_file_m` + 업무별 연결 `_s`(D-FILE-5) |
| F-6 | 이번 범위 | **구현까지**: 계약·테이블·homepage-app 접수·홈페이지 화면 파일 선택 |

## 4. 하지 않을 것(Out of scope)

- 그룹웨어 문의함의 첨부 목록·다운로드 화면·API(문의함 슬라이스)
- 개인정보 파기 배치, 고아 파일 정리 배치
- 바이러스 검사(F-4)
- 이미지 미리보기·썸네일 변환
- 대용량(수백 MB) 업로드, 작업물 원본 저장(NAS 검토 §5.1 별도)
- Object Storage 구현·계약·버킷 생성(C-4). 지금은 로컬 디스크 저장소만
- 담당자 알림 메일의 첨부 표시(D-INQ-7)
