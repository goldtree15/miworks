# decisions

결정 사항 누적. 상태: **확정** / **제안**(구현했지만 검토 필요) / **미확정**(결정 안 됨).

## 2026-12-17 홈페이지 문의 접수 API

| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| D-INQ-1 | 접수번호 형식 | 제안(미확정) | `INQ-YYYYMMDD-NNNN`. 일자는 Asia/Seoul 기준, 일자별 1부터 증가(9999 초과 시 자릿수가 늘어남). V9 `tb_hp_inquiry_no_seq`에 UPSERT … RETURNING으로 채번해서 동시 제출에도 중복이 없다. 문의 저장이 롤백되면 번호 증가도 롤백된다. 프론트는 형식을 파싱하지 않는다. |
| D-INQ-2 | 스팸 방지 | 제안 | 허니팟 필드 `website`(값이 있으면 저장 없이 가짜 201) + IP별 제출 횟수 제한(메모리, 기본 10분 5건, `miworks.inquiry.rate-limit.*`). 허용된 제출만 센다(400은 제외). 서버가 여러 대가 되면 공유 저장소로 바꿔야 한다. CAPTCHA는 하지 않는다. |
| D-INQ-3 | 클라이언트 IP | 제안 | 기본은 접속 IP(remoteAddr). `miworks.inquiry.trust-forwarded-for=true`일 때만 X-Forwarded-For의 **마지막** 값(신뢰 프록시 1단 전제)을 쓴다. 네이버 클라우드 로드밸런서 구성이 정해지면 다시 본다. |
| D-INQ-4 | 코드 검증 기준 | 제안 | `langTp`, `inquiryTp`는 enum이 아니라 공통코드 `tb_cm_code_d`(group LANG_TP/INQ_TP, use_yn='Y') 기준으로 검사한다. 코드를 추가·중지하면 코드 변경 없이 반영된다. |
| D-INQ-5 | 공개 제출 감사 로그 | 제안 | 공개 제출은 로그인 주체가 없으므로 `tb_cm_audit_h`에 남기지 않는다(reg_id='HP_GUEST'). 감사 로그는 그룹웨어 문의함에서 사내 사용자가 개인정보를 열람·변경할 때 적용한다(문의함 슬라이스에서 설계). |
| D-INQ-6 | 개인정보 로그 | 확정(규칙) | 이름·연락처·이메일·본문은 로그에 남기지 않는다. 접수번호만 남긴다. 허니팟·횟수 제한도 IP 없이 사실만 남긴다. |
| D-INQ-7 | 담당자 메일 알림 | 미확정 | 대표 메일 주소(design@miws.co.kr는 추정)와 SMTP·메일 호스팅이 정해지지 않아 구현하지 않았다. 확장 지점: 저장 후 `InquirySubmittedEvent(seq, inquiryNo)`를 발행한다(리스너 없음). 붙일 때는 `@TransactionalEventListener(phase = AFTER_COMMIT)`로 한다. |
| D-INQ-8 | 문의 처리 상태 코드 | 미확정 | V8 시드 INQ_ST = REQ(요청)/RECV(접수)/REPLY(회신)/HOLD(보류). 그룹웨어 기획서 §6 제안은 접수→확인중→답변완료(+보류, 종결)로 서로 다르다. 이번 작업에서는 바꾸지 않았고 신규 제출은 REQ로 저장한다. 문의함 슬라이스 전에 정한다. |
| D-INQ-9 | 일시 저장 기준 | 제안 | `consent_dt`, `reg_dt`, `upd_dt`(TIMESTAMP)는 앱에서 UTC로 넣는다(`hibernate.jdbc.time_zone: UTC`와 맞춤). 응답 `receivedAt`은 +09:00로 돌려준다. DB 기본값(CURRENT_TIMESTAMP)을 쓰는 다른 테이블과 기준을 맞출지는 공동 설계 때 정한다. |
| D-INQ-10 | 엔티티 위치 | 제안 | 문의 엔티티는 지금은 `homepage-app`에 둔다. 그룹웨어 문의함(office-app)에서도 쓰게 되면 `common` 또는 `groupware`로 옮긴다. |
| D-INQ-11 | CORS | 확정 | homepage-web Vite가 `/api`를 8081로 프록시하므로 CORS 설정을 추가하지 않았다. |
| D-INQ-12 | Testcontainers 버전 | 확정 | Docker Engine 29+(최소 API 1.41)에서 Boot 3.4.1 BOM의 Testcontainers 1.20.x가 실패해 homepage-app에서 1.21.4 BOM으로 올렸다. |

### 범위 밖(이번에 하지 않음)
- 담당자 알림 메일, 카카오톡 알림
- 첨부파일(V8에서도 범위 밖)
- 그룹웨어 문의함(목록·상세·상태 변경·답장 메일)
- 1년 경과 개인정보 파기 배치(expire_dt, pi_del_yn)
- CAPTCHA
- 공개 제출 감사 로그(D-INQ-5)
