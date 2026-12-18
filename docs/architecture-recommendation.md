# 아키텍처·기술 스택

버전: **v1.0** · 확정: 2026-12-16 · 내용 추가·변경 시 버전업(v1.1 …)

- 상태: **스택·DB 배포 확정 (2026-12-16)** — Spring Boot · React · PostgreSQL · Flyway. 로컬=Docker PostgreSQL, 운영=네이버 클라우드 Cloud DB for PostgreSQL(앱 컨테이너에 DB 두지 않음). Flyway SQL 동일·연결만 프로필 분리. 모듈 구성·외부 API·요금 등은 아래 추천·메모를 유지.
- 관련: 기획서 [ERP + 공통 기반](/cursor/stores/bc-0f89fb14-fe15-44b7-93b9-b18a6464ef85/plans/miworks-erp.plan.md) · [그룹웨어](/cursor/stores/bc-0f89fb14-fe15-44b7-93b9-b18a6464ef85/plans/miworks-groupware.plan.md) · [홈페이지](/cursor/stores/bc-0f89fb14-fe15-44b7-93b9-b18a6464ef85/plans/miworks-homepage.plan.md) · [프로젝트 컨텍스트](/cursor/stores/bc-0f89fb14-fe15-44b7-93b9-b18a6464ef85/docs/project-context.md) · 데이터 모델(보관본, PC의 `docs/backup/data-model.md`) · [협의 목록](/cursor/stores/bc-0f89fb14-fe15-44b7-93b9-b18a6464ef85/docs/client-consultation-list.md) · [preferences](/cursor/stores/bc-0f89fb14-fe15-44b7-93b9-b18a6464ef85/preferences.md)

## 1. 인텔리제이 프로젝트 구성

그룹웨어·ERP·홈페이지를 별도 프로젝트로 나누지 않고, 인텔리제이 프로젝트 하나에 Gradle 멀티 모듈로 구성한다. 그룹웨어와 ERP는 사용자 테이블·부서·공통코드·로그인을 공유하고, 홈페이지 CMS와 문의함도 같은 내부 사용자 권한을 쓰기 때문이다.

```text
miworks/                  (루트, settings.gradle)
├─ common/                라이브러리: 공통 컬럼(seq, 등록자·일시, 수정자·일시) 기본 엔티티,
│                         tb_user·부서·공통코드·권한, 메일 발송(대표 메일), 공통 유틸
├─ erp/                   라이브러리: 프로젝트(2단계 분류·일반/건축 대응), 통합 견적, 매입·매출, 매입코드·전표, 견적 워크플로
├─ groupware/             라이브러리: 게시판, 결재, 문의함·답장 메일, 홈페이지 콘텐츠 관리 화면
├─ office-app/            실행 앱(사내용): erp + groupware를 묶어 로그인 하나로 배포
└─ homepage-app/          실행 앱(공개용): 홈페이지 KO/EN, 문의 접수, CMS 콘텐츠 조회
```

- 실행 앱 분리: 사내 시스템과 공개 홈페이지는 보안 수준과 접속 대상이 달라 따로 배포한다. DB와 common 모듈은 공유한다.
- DB: 스키마 하나, 테이블 접두어로 구분(`tb_erp_`, `tb_gw_`, `tb_hp_`). 공통 테이블은 `tb_user`처럼 접두어 없이 둔다.
- 패키지: `kr.co.miws.common`, `kr.co.miws.erp` 등 모듈명과 일치.
- 화면: **React**(확정, 2026-12-16). 루트에 `office-web/`, `homepage-web/`(또는 동일 구조) SPA. 홈페이지를 서버 렌더링으로 둘지는 구현 시 선택(아래 표의 예전 Thymeleaf 제안은 참고).

### 1.1 DB 마이그레이션: Flyway (확정, 2026-12-11)

GoldTree 결정: DB는 Flyway로 적용하고, 프로젝트를 만든 뒤에는 적용용 SQL을 항상 만든다.

- 파일 위치·이름: `db/migration/V{버전}__{설명}.sql` (예 `V1__create_tb_user.sql`, `V2__create_tb_code.sql`)
- 테이블을 만들거나 바꿀 때마다 SQL 파일을 새로 작성한다. 화면이나 수동 작업으로 DB를 직접 바꾸지 않는다.
- 이미 적용된 파일은 수정하지 않는다. 고칠 내용은 새 버전 파일로 추가한다.
- (제안) 앱 2개가 DB 하나를 쓰므로 마이그레이션 파일은 `common` 모듈 한곳에 두고, 실행은 `office-app` 기동 시에만 한다.

## 2. 추천 아키텍처: 모듈형 모놀리스

사용자가 수십 명 규모라 마이크로서비스는 운영 부담만 크다. 모듈 경계를 지켜 두면 나중에 분리하기도 어렵지 않다.

```text
[www.miws.co.kr]  ──┐                     ┌─ homepage-app (Spring Boot, KO/EN)
                    ├─ Nginx (HTTPS) ─────┤
[group/erp…]───────┘                     └─ office-app (Spring Boot REST API) ── office-web (React SPA)
                                                    │
                          PostgreSQL (로컬: Docker / 운영: Cloud DB) · 오브젝트 스토리지 · Mailplug SMTP
```

| 영역 | 확정 (2026-12-16) | 비고 |
|---|---|---|
| 백엔드 | **Spring Boot** (Java 21·Boot 3 권장), JPA 등 | 공통 컬럼은 기본 엔티티 + Auditing |
| 프런트 | **React** | 사내·홈 모두 React. ERP PC 전용·그룹웨어 모바일 간단 업무 (§2.1) |
| 인증 | 세션 로그인(Spring Security), 비밀번호 bcrypt/argon2 | |
| DB | **PostgreSQL** + **Flyway** | 로컬·운영 **동일 Flyway SQL**, 연결만 Spring 프로필 분리 |
| 로컬 DB | **Docker PostgreSQL** | 앱 컨테이너와 DB 컨테이너 분리 (§6) |
| 운영 DB | 네이버 클라우드 **Cloud DB for PostgreSQL** | **앱 컨테이너에 DB를 두지 않음**. 사설 서브넷·자동 백업 (§5) |
| 호스팅 | 네이버 클라우드 | 국내 리전 |
| 운영 앱 | 서버 + Docker(Nginx·앱). DB는 관리형만 | |
| 배포 | Git 푸시 → CI 빌드 → 서버 배포 | |

### 2.1 화면 대응 기준이 프런트엔드 선택에 주는 영향 (메모, 2026-12-12)

- **ERP는 PC 전용**(최소 폭 1280px), **그룹웨어는 휴대폰에서 간단한 업무만**(휴가 신청·결재 승인·임직원 검색·쪽지·내 일정·공지 조회) — 확정 (ERP 기획서 §2.4, 그룹웨어 기획서 §7.9).
- **AG Grid 영향 작음**: 큰 표(견적 편집·항목 코드·세금신고·자산 대장·간트)는 모두 PC 전용이라 AG Grid를 그대로 써도 된다. 모바일 화면은 표 대신 **카드 목록**으로 따로 만들고 AG Grid를 쓰지 않는다.
- **React 확정 (2026-12-16)**: 같은 SPA 안에서 라우트에 `pcOnly` 표시를 두고 폭 768px 미만이면 안내 화면으로 보낸다. 모바일은 카드 목록·간단 폼(MUI·Mantine 등).
- **PWA(Q-120)를 쓰면**: Vite PWA 플러그인으로 manifest·서비스 워커 추가. 서비스 워커 캐시에 개인정보 API 응답을 저장하지 않도록 설정.
- 모바일 화면 테스트는 360px·768px 폭 브라우저 테스트(Playwright)로 자동화 제안.

## 3. ERP 추천 외부 모듈·API

### 1순위: 매입·매출·전표에 바로 쓰임
| 기능 | 후보 | 비용 |
|---|---|---|
| 전자세금계산서 발행, 홈택스 매입 세금계산서 수집 | 팝빌, 바로빌 API | 유료(건당) |
| 사업자 진위·휴폐업 조회 (거래처 등록 검증) | 공공데이터포털 국세청 사업자등록정보 API | 무료 |
| 우편번호·주소 검색 | 카카오(다음) 우편번호 서비스 | 무료 |

### 2순위: 관리팀 업무 경감
| 기능 | 후보 | 비용 |
|---|---|---|
| 법인카드 사용내역, 계좌 입출금 조회 (매입 증빙·입금 확인) | 팝빌, 바로빌 | 유료 |
| 환율 (해외 거래 환산) | 한국수출입은행 환율 API | 무료 |
| 공휴일 (일정·근태) | 공공데이터포털 특일정보 API | 무료 |
| 알림 (견적 승인 요청 등) | 카카오 알림톡, 문자(NHN Cloud 등) | 유료 |

### 내부 라이브러리 (무료)
- 엑셀 업로드·다운로드: Apache POI
- 견적서·거래명세서 PDF: JasperReports 또는 OpenPDF
- 입력 그리드: AG Grid (Community)
- DB 변경 이력: Flyway (확정, §1.1)
- 정기 수집 작업: Spring Batch, 스케줄러
- 견적 워크플로: 단계가 단순하면 상태값(등록 → 팀장 입력 → 견적 완료 → 관리팀 확정)으로 충분. 결재선이 복잡해지면 Flowable 등 워크플로 엔진 검토.

## 4. 고객 확인 필요
- 현재 사용하는 회계 프로그램 (예: 더존 위하고, 이카운트)과 전표 전달 방식(엑셀 또는 연동)
- 세금계산서 발행처 (홈택스 직접, 회계 프로그램, 기타)
- 유료 API(팝빌·바로빌, 알림톡) 사용 여부와 비용 부담

## 5. 네이버 클라우드 추천 구성

서버 1대와 관리형 DB로 시작하고, 사용량이 늘면 확장한다.

```text
VPC
├─ Public Subnet ── Server (운영, 2vCPU·8GB급, Ubuntu)
│                    └ Docker Compose: Nginx(HTTPS) + homepage-app + office-app
├─ Private Subnet ─ Cloud DB for PostgreSQL (운영, 자동 백업)
└─ (선택) 개발 서버 1대 (작은 사양, 테스트·고객 시연용)
외부: Object Storage(사진·첨부) · Global DNS(www / office 도메인) · Maps API · Mailplug SMTP
```

### 1단계 (오픈 시) — DB 배포 **확정 (2026-12-16)**
| 상품 | 용도 |
|---|---|
| Server | 운영 서버 1대, Nginx와 **앱만** Docker로 운영. **앱 컨테이너에 PostgreSQL을 넣지 않음**. HTTPS는 Let's Encrypt(무료) 또는 Certificate Manager |
| Cloud DB for PostgreSQL | **운영 DB 확정**. 사설 서브넷(외부 직접 접속 불가), 자동 백업. 앱은 JDBC로만 접속 |
| Object Storage | 홈페이지 사진, 전표·견적 첨부. 서버 교체 시에도 파일 유지 |
| Global DNS | www.miws.co.kr은 홈페이지, office.miws.co.kr은 사내 시스템 |
| Maps (네이버 지도 API) | 같은 계정에서 키 발급 |
| ACG (방화벽) | 외부는 80·443만 개방, SSH는 사무실 IP만 허용. 사내 시스템도 필요 시 사무실 IP로 제한 |
| Cloud Insight | 서버·DB CPU, 메모리, 디스크 모니터링과 장애 알림 |
| 배포 | Git 푸시 → CI(GitHub Actions 또는 SourceBuild·SourceDeploy) → 서버 배포 |

### 5.1 작업물 저장소 옵션 — NAS vs Object Storage (메모, 미정)

일정관리(그룹웨어 기획서 §5)에서 실제 작업물(시안·디자인 원본)을 올릴지는 **고객 협의 사항**이다 (협의 G-4, 질문 Q-60). 디자인 원본(PSD·AI·영상 등)은 파일당 수백 MB~수 GB라, 올리기로 하면 저장소를 따로 정해야 한다.

| 구분 | Object Storage (네이버 클라우드) | 사내 NAS (예: Synology·QNAP) | 혼합 (추천) |
|------|-------------------------------|------------------------------|-------------|
| 비용 | 쓴 만큼 월 과금(용량·전송량). 초기 비용 없음 | 장비·디스크 일회성 구입, 이후 전기·교체 비용 | NAS 장비 + 소량 Object Storage |
| 용량 확장 | 사실상 무제한 | 디스크 추가·교체 필요 | 원본은 NAS, 시스템에는 경량본만 |
| 속도 | 사무실 인터넷 업로드 속도에 좌우 — 대용량 원본은 느림 | 사내 LAN이라 빠름 | 작업은 NAS에서, 확인은 웹에서 |
| 외부 접근 | 앱에서 바로 링크·미리보기 | VPN 또는 NAS 원격 접속 기능 필요 | 경량본은 웹, 원본은 사내 |
| 백업 | 내구성 높음. 실수 삭제 대비 버전 관리·수명주기 설정 | **별도 백업 필수** — RAID는 백업이 아님. 외장 디스크 + 클라우드 백업 | NAS → 클라우드 백업(야간) |
| 관리 책임 | 클라우드 업체 | 엠아이웍스(장비 고장·교체·보안 업데이트) | 나눠서 |

- **추천 (미확정)**: 1차는 업로드 없이 작업마다 **NAS 경로·외부 링크만 기록**. 업로드가 필요하면 **확인용 경량본(PDF·JPG)만 Object Storage**(기존 `tb_file` 방식), **원본은 사내 NAS**에 두고 경로를 연결한다. NAS를 쓰면 3-2-1 백업(사본 3개, 매체 2종, 외부 1곳)을 기준으로 클라우드 백업을 함께 둔다.
- 이미 사무실에 NAS가 있는지, 작업 파일 총량·월 증가량·보관 기간을 협의 G-4에서 확인한 뒤 비용을 사전 안내하고 확정한다.

### 2단계 (사용량 증가 시)
- Load Balancer 추가, 서버 2대로 확장
- 사내 시스템 서버와 홈페이지 서버 분리
- DB 이중화(HA) 옵션 전환

비용은 사양과 약정에 따라 달라지므로 네이버 클라우드 요금 계산기로 확인한다.

## 6. 개발·운영 DB — Docker / Cloud DB (확정, 2026-12-16)

| 환경 | DB | 연결 |
|---|---|---|
| **로컬** | **Docker PostgreSQL** (`docker-compose.yml`, C:\Dev\miworks) | Spring 프로필 `local`(또는 `dev`) — JDBC URL·계정만 로컬 |
| **운영** | 네이버 클라우드 **Cloud DB for PostgreSQL** | 프로필 `prod` — Cloud DB 엔드포인트. **앱 이미지/컨테이너에 DB 포함 금지** |
| **스키마** | **Flyway SQL 동일** (`db/migration/V…`) | 로컬·운영 같은 마이그레이션. 환경별 SQL 분기 없음 |

- 방식: Rancher Desktop 등으로 Docker PostgreSQL 실행. 하드 직접 설치는 대안으로만.
- 운영과 메이저 버전을 맞춘 이미지 태그 고정. 빈 DB에서 Flyway만으로 생성되는지 반복 확인.
- gt-portal이 5432를 쓰면 엠아이웍스는 5433 등 다른 포트. 데이터는 named volume.
- Rancher Desktop 메모리 4GB 이상 권장.

---

## 버전 이력

| 버전 | 일자 | 내용 |
|---|---|---|
| v1.0 | 2026-12-16 | 확정 (스택·DB 배포). 버전 표기 시작(2026-12-18) |
