# 의도: 요구사항 정의서 (내부용 원본 + 고객 제출용)

버전: **v1.0** · 확정: 2026-12-18 · 내용 추가·변경 시 버전업(v1.1 …)

확정: 2026-12-18 (Asia/Seoul), GoldTree · 인터뷰: Claude

## 목표 (Why)

2027-01 착수 전에 "무엇을 만드는지"를 고객(엠아이웍스)과 합의하고, 그 범위를 개발 WBS 작업 패키지와 추적되게 묶는다.

## 결과물

- **내부용(원본)** `docs/requirements.md`: 개발 기준. 먼저 초안으로 작성한다.
- **고객용** `docs/requirements-client.md` → PDF: 내부용에서 같은 요구사항 ID로 뽑는다.
  - **생성 시점:** 사용자가 내부용 초안을 검토하고 누락 내용을 보완해 **최종안이 확정된 뒤에** 생성한다. 초안 단계에서는 만들지 않는다.
- 두 문서는 같은 요구사항 ID를 쓴다. 기획이 바뀌면 내부용 한 곳만 고치고 고객용은 다시 뽑는다.

## 항목

- 고객용: 요구사항 ID, 기능 설명, 단계(P1~P5), 확인 상태, 서명·확인란
- 내부용: 고객용 항목 + WBS 작업 패키지(`docs/dev-wbs.md`), 담당(Claude 백엔드 / Cursor 화면), 관련 API·테이블, 서버 규칙(권한·감사 로그)

## 범위

- 전체 범위(본 계획, 제안서 P1~P5) 기준으로 쓴다.
- 요구사항마다 **축소 범위(홈페이지 + ERP 사업관리 + 시스템관리) 포함 여부**를 표시한다.

## 완료 기준 (Success)

- 기획안 4종(`docs/client-plan.md`, `docs/plans/miworks-{homepage,groupware,erp}.plan.md`)의 기능이 빠짐없이 ID를 갖는다.
- 범위·단계가 개발 WBS(`docs/dev-wbs.md`, 본 계획 35개 / 예비 계획 21개 작업)와 맞는다.
- 미확정 항목은 "미확정"으로 적고 추정으로 채우지 않는다.

## 제약 (Constraint)

- 기준 문서: 기획안 4종, 제안서 `docs/proposal-client.md`, 축소 견적 `docs/estimate-homepage-erp-scope.md`, 단계 `docs/phased-delivery.md`, WBS `docs/dev-wbs.md`, 공통부분 `docs/api-guide.md`·`docs/db-naming-guide.md`·`docs/backup/data-model.md`(보관).
- 문서는 사용자 확인 없이 커밋하지 않는다.

## 하지 않을 것 (Out of scope)

- 기획서 자체 수정
- 금액·공수 재산정 (WBS 담당)
- 일정표 (제안서 §5, WBS에 있음)
- 휴가 관리, 외주 작업, 웹 푸시, 홈택스 연동
- 내부용 최종 확정 전 고객용 PDF 생성
- 문서 커밋

---

## 버전 이력

| 버전 | 일자 | 내용 |
|---|---|---|
| v1.0 | 2026-12-18 | 확정 (interview-me). 버전 표기 시작(2026-12-18) |
