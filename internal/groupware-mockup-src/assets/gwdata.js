/* 그룹웨어 시안 SAMPLE 데이터 — 가상 인물·가상 프로젝트. 실제 개인정보·연락처·금액 없음. */
window.GW = (function () {
  const TODAY = "2026-12-11";

  /* 부서 — 최대 3단계 (회사 › 본부 › 팀) */
  const depts = [
    { cd: "D000", nm: "(주)엠아이웍스", up: null, lv: 1, leader: "E15001" },
    { cd: "D100", nm: "크리에이티브본부", up: "D000", lv: 2, leader: "E17002" },
    { cd: "D110", nm: "디자인1팀", up: "D100", lv: 3, leader: "E19003" },
    { cd: "D120", nm: "디자인2팀", up: "D100", lv: 3, leader: "E19001" },
    { cd: "D130", nm: "공간연출팀", up: "D100", lv: 3, leader: "E20005" },
    { cd: "D200", nm: "경영지원본부", up: "D000", lv: 2, leader: null },
    { cd: "D210", nm: "관리팀", up: "D200", lv: 3, leader: "E18006", mgmt: true },
  ];

  /* 사용자 — kind: E 정직원 · C 계약직원 · X 외부직원 */
  const U = (id, nm, kind, dept, pos, duty, hire, phone, bday, extra = {}) => ({ id, nm, kind, dept, pos, duty, hire, phone, bday, ext: "내선-" + id.slice(-3), email: extra.email || ("demo." + id.toLowerCase() + "@sample.example"), st: "재직", role: "등록자", priv: {}, ...extra });
  const users = [
    U("E15001", "윤재석", "E", "D000", "대표", "대표", "2015-03-02", "—", "01-01", { role: "관리자" }),
    U("E17002", "강도윤", "E", "D100", "이사", "본부장", "2017-01-09", "—", "01-01"),
    U("E19003", "이정훈", "E", "D110", "차장", "팀장", "2019-04-01", "—", "01-01", { role: "팀장" }),
    U("E19001", "배성민", "E", "D120", "차장", "팀장", "2019-02-11", "—", "01-01", { role: "팀장" }),
    U("E20005", "정다은", "E", "D130", "과장", "팀장", "2020-06-15", "—", "01-01", { role: "팀장" }),
    U("E18006", "오세라", "E", "D210", "차장", "팀장", "2018-08-20", "—", "01-01", { role: "관리팀" }),
    U("E21004", "박서연", "E", "D210", "과장", "팀원", "2021-03-02", "—", "01-01", { role: "관리팀" }),
    U("E22007", "김민수", "E", "D110", "대리", "팀원", "2022-03-02", "—", "01-01"),
    U("E23011", "최유진", "E", "D110", "주임", "팀원", "2023-07-03", "—", "01-01", { priv: { phone: true } }),
    U("E24002", "한지호", "E", "D130", "대리", "파트장", "2024-01-08", "—", "01-01"),
    U("E25004", "서하늘", "E", "D120", "사원", "팀원", "2025-02-03", "—", "01-01", { priv: { bday: true } }),
    U("E26001", "문가온", "E", "D110", "사원", "팀원", "2026-03-03", "—", "01-01"),
    U("E26002", "노지안", "E", "D210", "사원", "팀원", "2026-09-01", "—", "01-01"),
    U("C26003", "한소희", "C", "D120", "사원", "팀원", "2026-04-01", "—", "01-01"),
    U("C25001", "임도현", "C", "D130", "주임", "팀원", "2025-05-12", "—", "01-01", { st: "휴직" }),
    U("E21009", "권태오", "E", "D120", "대리", "팀원", "2021-05-03", "—", "01-01", { st: "퇴사" }),
    U("X26001", "오태민", "X", "D130", "-", "-", "2026-06-01", "—", "01-01", { org: "스튜디오 오 (사진)" }),
    U("X26002", "류진아", "X", "D110", "-", "-", "2026-10-05", "—", "01-01", { org: "프리랜서 (영상 편집)" }),
  ];
  const user = (id) => users.find((u) => u.id === id);
  const dept = (cd) => depts.find((d) => d.cd === cd) || {};

  /* 시연 역할 = 사원종류 × 역할 */
  const roles = {
    staff: { nm: "정직원", uid: "E22007" },
    leader: { nm: "팀장", uid: "E19003" },
    admin: { nm: "관리팀", uid: "E21004" },
    contract: { nm: "계약직원", uid: "C26003" },
    external: { nm: "외부직원", uid: "X26001" },
  };
  const kindName = { E: "정직원", C: "계약직원", X: "외부직원" };

  /* 수주사업 (ERP tb_erp_business 연결, 금액 없음 — 모바일·PC 조회용) */
  const businesses = [
    { no: "B2026-0009", nm: "루미에르 성수 플래그십 인테리어", cust: "루미에르", s: "2026-11-01", e: "2027-04-30" },
    { no: "B2026-0008", nm: "더스페이스 매장 VMD 리뉴얼", cust: "더스페이스", s: "2026-10-01", e: "2027-02-28" },
    { no: "B2026-0007", nm: "한빛코스메틱 2026 팝업스토어", cust: "한빛코스메틱", s: "2026-09-01", e: "2026-12-31" },
    { no: "B2026-0005", nm: "그린앤뷰티 브랜드 전시", cust: "그린앤뷰티", s: "2026-06-01", e: "2026-12-20" },
    { no: "B2026-0004", nm: "한빛코스메틱 여름 팝업", cust: "한빛코스메틱", s: "2026-06-01", e: "2026-08-31" },
  ];
  const business = (no) => businesses.find((b) => b.no === no);
  const bizActive = (b) => b.e >= TODAY;

  /* 프로젝트 (ERP tb_erp_project 연결, 금액 없음) */
  const projects = [
    { no: "P2026-0022", bizNo: "B2026-0007", nm: "한빛 홀리데이 팝업 그래픽·운영", biz: "한빛코스메틱 2026 팝업스토어", s: "2026-11-01", e: "2026-12-24", type: "일반", qst: "작성중", lead: "E22007", mgr: "E19003", members: ["E22007", "E19003", "E23011", "E24002", "C26003", "E26001"] },
    { no: "P2026-0024", bizNo: "B2026-0008", nm: "더스페이스 강남점 VMD", biz: "더스페이스 매장 VMD 리뉴얼", s: "2026-10-15", e: "2026-12-20", type: "일반", qst: "담당완료", lead: "E22007", mgr: "E19003", members: ["E22007", "E19003", "E25004", "X26002"] },
    { no: "P2026-0027", bizNo: "B2026-0008", nm: "더스페이스 VMD 가이드북", biz: "더스페이스 매장 VMD 리뉴얼", s: "2026-12-01", e: "2027-02-15", type: "일반", qst: "팀장완료", lead: "E23011", mgr: "E19003", members: ["E23011", "E19003", "C26003"] },
    { no: "P2026-0018", bizNo: "B2026-0005", nm: "그린앤뷰티 전시 부스 시공", biz: "그린앤뷰티 브랜드 전시", s: "2026-09-01", e: "2026-12-10", type: "건축", qst: "보완요청", lead: "E24002", mgr: "E20005", members: ["E24002", "E20005", "X26001"] },
    { no: "P2026-0026", bizNo: "B2026-0009", nm: "루미에르 성수 실내 공사", biz: "루미에르 성수 플래그십 인테리어", s: "2026-11-10", e: "2027-03-31", type: "건축", qst: "작성중", lead: "E24002", mgr: "E20005", members: ["E24002", "E20005", "X26001"] },
  ];
  const project = (no) => projects.find((p) => p.no === no);
  const projActive = (p) => p.e >= TODAY;
  const quoteActive = (p) => p.qst && p.qst !== "검수완료";

  /* 일정관리 작업 — 제품·산출물 › 작업 (2단계) */
  const tasks = [
    { id: 1, pj: "P2026-0022", prod: "키비주얼", nm: "시안 작성", w: "E22007", sub: ["E26001"], s: "2026-11-03", e: "2026-11-14", done: "2026-11-13", st: "완료", pr: 100 },
    { id: 2, pj: "P2026-0022", prod: "키비주얼", nm: "시안 수정·확정", w: "E22007", sub: [], s: "2026-11-17", e: "2026-11-21", done: "2026-11-21", st: "완료", pr: 100 },
    { id: 3, pj: "P2026-0022", prod: "그래픽 월·사이니지", nm: "실사 출력 데이터", w: "E23011", sub: [], s: "2026-11-24", e: "2026-12-05", done: "2026-12-04", st: "완료", pr: 100 },
    { id: 4, pj: "P2026-0022", prod: "그래픽 월·사이니지", nm: "현장 시공 감리", w: "E24002", sub: ["E22007"], s: "2026-12-07", e: "2026-12-12", st: "진행", pr: 50 },
    { id: 5, pj: "P2026-0022", prod: "굿즈", nm: "굿즈 패키지 시안", w: "E26001", sub: [], s: "2026-11-30", e: "2026-12-09", st: "진행", pr: 50 },
    { id: 6, pj: "P2026-0022", prod: "운영", nm: "운영 매뉴얼", w: "C26003", sub: [], s: "2026-12-01", e: "2026-12-11", st: "검토요청", pr: 75 },
    { id: 7, pj: "P2026-0022", prod: "운영", nm: "현장 운영 (2주)", w: "E22007", sub: ["C26003"], s: "2026-12-12", e: "2026-12-24", st: "대기", pr: 0 },
    { id: 8, pj: "P2026-0022", prod: "운영", nm: "결과 보고서", w: "E22007", sub: [], s: "2026-12-21", e: "2026-12-24", st: "대기", pr: 0 },
    { id: 9, pj: "P2026-0024", prod: "VMD 연출물", nm: "집기 도면 검토", w: "E25004", sub: [], s: "2026-10-19", e: "2026-11-06", done: "2026-11-06", st: "완료", pr: 100 },
    { id: 10, pj: "P2026-0024", prod: "VMD 연출물", nm: "시즌 그래픽 교체", w: "E22007", sub: ["X26002"], s: "2026-12-01", e: "2026-12-16", st: "진행", pr: 75 },
    { id: 11, pj: "P2026-0027", prod: "가이드북", nm: "목차·구성안", w: "E23011", sub: [], s: "2026-12-01", e: "2026-12-18", st: "진행", pr: 25 },
    { id: 12, pj: "P2026-0027", prod: "가이드북", nm: "본문 디자인", w: "C26003", sub: ["E23011"], s: "2026-12-21", e: "2027-01-29", st: "대기", pr: 0 },
  ];

  /* 연차·휴가 */
  const leaveTypes = [
    { cd: "ANNUAL", nm: "연차", deduct: 1 }, { cd: "HALF_AM", nm: "오전 반차", deduct: 0.5 }, { cd: "HALF_PM", nm: "오후 반차", deduct: 0.5 },
    { cd: "QUARTER", nm: "반반차", deduct: 0.25 }, { cd: "SUMMER", nm: "여름휴가", deduct: 0 }, { cd: "CONDOL", nm: "경조휴가", deduct: 0 },
    { cd: "SICK", nm: "병가", deduct: 0 }, { cd: "OFFICIAL", nm: "공가", deduct: 0 },
  ];
  const leaves = [
    { uid: "E22007", type: "연차", s: "2026-03-20", e: "2026-03-20", days: 1, st: "승인", doc: "AP-2603-0012" },
    { uid: "E22007", type: "여름휴가", s: "2026-08-03", e: "2026-08-05", days: 0, st: "승인", doc: "AP-2607-0040", note: "비차감 3일" },
    { uid: "E22007", type: "연차", s: "2026-08-06", e: "2026-08-07", days: 2, st: "승인", doc: "AP-2607-0041" },
    { uid: "E22007", type: "오후 반차", s: "2026-09-18", e: "2026-09-18", days: 0.5, st: "승인", doc: "AP-2609-0022" },
    { uid: "E22007", type: "연차", s: "2026-10-05", e: "2026-10-09", days: 5, st: "승인", doc: "AP-2609-0051" },
    { uid: "E22007", type: "반반차", s: "2026-11-27", e: "2026-11-27", days: 0.25, st: "승인", doc: "AP-2611-0063" },
    { uid: "E22007", type: "오전 반차", s: "2026-11-30", e: "2026-11-30", days: 0.5, st: "취소", doc: "AP-2611-0070" },
    { uid: "E22007", type: "연차", s: "2026-12-22", e: "2026-12-23", days: 2, st: "결재대기", doc: "AP-2612-0031" },
  ];
  /* 달력용 12월 휴가 */
  const decLeaves = [
    { uid: "E25004", s: "2026-12-03", e: "2026-12-04", type: "연차" },
    { uid: "C26003", s: "2026-12-08", e: "2026-12-08", type: "오후 반차" },
    { uid: "E23011", s: "2026-12-10", e: "2026-12-11", type: "연차" },
    { uid: "E20005", s: "2026-12-14", e: "2026-12-14", type: "공가" },
    { uid: "E19001", s: "2026-12-17", e: "2026-12-18", type: "연차" },
    { uid: "E22007", s: "2026-12-22", e: "2026-12-23", type: "연차", pend: true },
    { uid: "E21004", s: "2026-12-24", e: "2026-12-24", type: "오전 반차" },
    { uid: "E24002", s: "2026-12-28", e: "2026-12-31", type: "연차" },
    { uid: "E26001", s: "2026-12-29", e: "2026-12-29", type: "반반차" },
  ];
  const holidays = { "2026-12-25": "성탄절" };

  /* 근로기준법 연차 — 입사일 기준 */
  function annualGrant(hire) {
    const h = new Date(hire), t = new Date(TODAY);
    const years = (t - h) / (365.25 * 86400000);
    if (years < 1) return Math.min(11, Math.floor(years * 12));
    return Math.min(25, 15 + Math.floor((Math.floor(years) - 1) / 2));
  }
  const usedMap = { E15001: 6, E17002: 12, E19003: 10, E19001: 14, E20005: 9.5, E18006: 11, E21004: 8, E22007: 8.75, E23011: 7, E24002: 13, E25004: 4.5, E26001: 3, E26002: 0.5, C26003: 2.5, C25001: 3 };
  const pendMap = { E22007: 2, E21004: 0.5, E26001: 0.25 };

  /* 전자결재 */
  const docTypes = [
    { cd: "LEAVE", nm: "휴가" }, { cd: "LEAVE_CXL", nm: "휴가 취소" }, { cd: "PURCHASE", nm: "물품구입" },
    { cd: "HIRE", nm: "인원채용" }, { cd: "EXPENSE", nm: "경비처리" }, { cd: "PROJECT", nm: "프로젝트 기안", eOnly: true }, { cd: "GENERAL", nm: "일반 품의" },
  ];
  /* 기본 결재선 템플릿 (Q-70) — who: 역할 기반 */
  const lineTpl = {
    LEAVE: [{ k: "결재", who: "소속 팀장", req: true }, { k: "참조", who: "관리팀", req: true }],
    LEAVE_CXL: [{ k: "결재", who: "소속 팀장", req: true }, { k: "참조", who: "관리팀", req: true }],
    PURCHASE: [{ k: "결재", who: "소속 팀장", req: true }, { k: "합의", who: "관리팀장", req: true }, { k: "결재", who: "대표", req: false, cond: "100만 원 이상" }],
    EXPENSE: [{ k: "결재", who: "소속 팀장", req: true }, { k: "합의", who: "관리팀장", req: true }, { k: "결재", who: "대표", req: false, cond: "100만 원 이상" }],
    HIRE: [{ k: "검토", who: "소속 팀장", req: true }, { k: "합의", who: "관리팀장", req: true }, { k: "결재", who: "대표", req: true }],
    PROJECT: [{ k: "결재", who: "소속 팀장", req: true }, { k: "결재", who: "대표", req: true }],
    GENERAL: [{ k: "결재", who: "소속 팀장", req: true }],
  };
  const docs = [
    { no: "AP-2612-0031", type: "LEAVE", title: "연차 신청 (12.22~12.23, 2일)", by: "E22007", at: "2026-12-10 17:42", st: "진행",
      line: [["기안", "E22007", "상신", "12.10 17:42"], ["결재", "E19003", "대기"], ["참조", "E18006", "-"]],
      body: [["휴가 종류", "연차"], ["기간", "2026.12.22 (화) ~ 2026.12.23 (수) · 2일"], ["잔여 연차", "7.25일 → 신청 후 5.25일 (발생 16 · 사용 8.75)"], ["사유", "개인 사유"], ["업무 대행", "최유진 주임 (현장 운영 일정 조정 완료)"]] },
    { no: "AP-2612-0029", type: "PURCHASE", title: "디자인1팀 모니터 구입 (27인치 2대)", by: "E23011", at: "2026-12-09 10:05", st: "진행",
      line: [["기안", "E23011", "상신", "12.09 10:05"], ["결재", "E19003", "승인", "12.09 14:20"], ["합의", "E18006", "대기"], ["결재", "E15001", "-"]],
      body: [["품명", "27인치 QHD 모니터 × 2"], ["금액", "1,280,000원 (부가세 포함) — 100만 원 이상이라 대표 결재 자동 추가"], ["관련 프로젝트", "P2026-0027 더스페이스 VMD 가이드북"], ["구매처", "온라인 (견적서 첨부)"]] },
    { no: "AP-2612-0027", type: "EXPENSE", title: "한빛 팝업 현장 스태프 식대", by: "E22007", at: "2026-12-08 19:10", st: "완료",
      line: [["기안", "E22007", "상신", "12.08 19:10"], ["결재", "E19003", "승인", "12.09 09:12"], ["합의", "E18006", "승인", "12.09 11:30"]],
      body: [["금액", "320,000원"], ["관련 프로젝트", "P2026-0022"]] },
    { no: "AP-2612-0025", type: "LEAVE", title: "오후 반차 (12.08)", by: "C26003", at: "2026-12-05 09:30", st: "완료",
      line: [["기안", "C26003", "상신", "12.05 09:30"], ["결재", "E19001", "승인", "12.05 11:02"], ["참조", "E18006", "-"]], body: [] },
    { no: "AP-2612-0022", type: "HIRE", title: "공간연출팀 계약직원 채용 (1명)", by: "E20005", at: "2026-12-03 15:00", st: "반려",
      line: [["기안", "E20005", "상신", "12.03 15:00"], ["검토", "E17002", "승인", "12.03 17:40"], ["합의", "E18006", "반려", "12.04 10:15", "채용 기간·인건비 근거를 보완해 주세요."], ["결재", "E15001", "-"]], body: [] },
    { no: "AP-2612-0034", type: "LEAVE", title: "연차 신청 (12.28~12.31, 4일)", by: "E24002", at: "2026-12-11 09:20", st: "진행",
      line: [["기안", "E24002", "상신", "12.11 09:20"], ["결재", "E20005", "대기"], ["참조", "E18006", "-"]], body: [] },
    { no: "AP-2612-0033", type: "GENERAL", title: "디자인1팀 연말 워크숍 진행", by: "E26001", at: "2026-12-11 10:40", st: "진행",
      line: [["기안", "E26001", "상신", "12.11 10:40"], ["결재", "E19003", "대기"]], body: [] },
  ];

  /* 쪽지 (사내 쪽지함 — 메일함과 별도) */
  const msgs = [
    { id: 1, from: "E19003", to: ["E22007"], at: "12.11 10:12", title: "현장 운영 매뉴얼 검토 의견", body: "운영 매뉴얼 4쪽 동선도는 팝업 입구 기준으로 다시 정리해 주세요. 오늘 중 반영되면 내일 오전에 같이 보시죠.", read: { E22007: false } },
    { id: 2, from: "E21004", to: ["E22007", "E23011", "E26001"], at: "12.10 16:30", title: "12월 경비처리 마감 안내", body: "12월 경비처리 품의는 12.24(목)까지 상신해 주세요. 영수증 원본은 관리팀 보관함에 제출 바랍니다.", read: { E22007: false, E23011: true, E26001: true } },
    { id: 3, from: "E24002", to: ["E22007"], at: "12.10 09:05", title: "감리 일정 변경", body: "시공 감리를 12.12(토) 오전으로 옮겼습니다.", read: { E22007: true } },
    { id: 4, from: "E22007", to: ["E23011", "C26003"], at: "12.09 18:40", title: "실사 출력 데이터 최종본", body: "NAS /2026/한빛팝업/출력데이터/최종 경로에 올렸습니다.", read: { E23011: true, C26003: false } },
    { id: 5, from: "E22007", to: ["E19003"], at: "12.08 11:20", title: "연차 사용 계획 공유", body: "12.22~23 연차 예정입니다. 결재 올리겠습니다.", read: { E19003: true } },
  ];

  /* 메일함 (회사 메일 — 임직원·외부 주소, 첨부 가능) */
  const mails = [
    { id: 101, from: "E19003", to: ["E22007"], at: "2026-12-11 09:40", title: "[한빛 팝업] 운영 매뉴얼 1차 검토 요청",
      body: "박서연 대리님,\n\n첨부한 운영 매뉴얼 초안을 검토해 주세요. 입구 동선·스태프 배치 표는 내일 오전까지 의견 주시면 반영하겠습니다.\n\n감사합니다.\n김민재 드림",
      read: { E22007: false },
      files: [{ nm: "운영매뉴얼_v0.9.pdf", kind: "file", size: "2.4MB" }, { nm: "동선도_스케치.png", kind: "img", size: "860KB" }] },
    { id: 102, from: "ext:contact@demo-client.example", fromNm: "데모 고객 담당", to: ["E22007", "E19003"], at: "2026-12-10 18:05", title: "Re: 홀리데이 팝업 키비주얼 최종 컨펌",
      body: "안녕하세요.\n키비주얼 B안(골드 톤)으로 확정합니다. 인쇄용 원본은 내일 오전 중 공유 부탁드립니다.\n\n이채원 드림",
      read: { E22007: false, E19003: true },
      files: [{ nm: "KV_B_컨펌메모.pdf", kind: "file", size: "180KB" }] },
    { id: 103, from: "E21004", to: ["E22007"], at: "2026-12-10 11:20", title: "법인카드 영수증 스캔본 제출 안내",
      body: "12월 법인카드 사용분 영수증 스캔본을 메일로 보내 주세요. 파일명: 사번_날짜_업체.pdf",
      read: { E22007: true }, files: [] },
    { id: 104, from: "E22007", to: ["E23011", "ext:desk@demo-vendor.example"], toNm: { "ext:desk@demo-vendor.example": "데모 협력사" }, at: "2026-12-09 17:15", title: "한빛 팝업 실사 출력 데이터 (최종)",
      body: "실사 출력 데이터 최종본입니다. 재질·규격 시트 포함했습니다. 수령 확인 회신 부탁드립니다.",
      read: { E23011: true },
      files: [{ nm: "실사출력_최종.zip", kind: "file", size: "48MB" }, { nm: "규격시트.xlsx", kind: "file", size: "92KB" }] },
    { id: 105, from: "E24002", to: ["E22007"], at: "2026-12-08 14:02", title: "감리 현장 사진 공유",
      body: "어제 현장 사진입니다. 벽면 시공 상태 확인 부탁드려요.",
      read: { E22007: true },
      files: [{ nm: "현장_1207_01.jpg", kind: "img", size: "1.1MB" }, { nm: "현장_1207_02.jpg", kind: "img", size: "980KB" }] },
    { id: 106, from: "E23011", to: ["E22007"], at: "2026-12-09 09:10", title: "디자인1팀 주간 공유",
      body: "이번 주 디자인1팀 일정과 진행 중인 작업을 공유합니다.",
      read: { E22007: true }, files: [] },
    { id: 107, from: "ext:hello@demo-partner.example", fromNm: "데모 파트너", to: ["E22007"], at: "2026-12-07 16:40", title: "12월 일정 확인 요청",
      body: "12월 미팅 가능 일정을 알려 주시면 맞추겠습니다.",
      read: { E22007: false }, files: [] },
  ];

  /* 개인·업무 스케줄 (12.07 ~ 12.13 주) */
  const sched = [
    { uid: "E22007", d: "2026-12-11", t: "07:30", t2: "08:00", nm: "업무 통화(비공개)", kind: "개인", pub: false },
    { uid: "E22007", d: "2026-12-11", t: "10:00", t2: "11:00", nm: "한빛 팝업 주간 회의", kind: "개인", pub: true },
    { uid: "E22007", d: "2026-12-11", t: "14:00", t2: "15:30", nm: "더스페이스 시즌 그래픽 검수", kind: "개인", pub: true },
    { uid: "E22007", d: "2026-12-11", t: "17:00", t2: "18:00", nm: "개인 일정", kind: "개인", pub: false },
    { uid: "E22007", d: "2026-12-11", t: "18:00", t2: "18:30", nm: "팀 스탠드업 정리", kind: "개인", pub: true },
    { uid: "E22007", d: "2026-12-11", t: "19:00", t2: "20:00", nm: "개인 일정(비공개)", kind: "개인", pub: false },
    { uid: "E22007", d: "2026-12-09", t: "15:00", t2: "16:00", nm: "출력소 미팅", kind: "개인", pub: true },
    { uid: "E22007", d: "2026-12-12", t: "09:00", t2: "12:00", nm: "현장 시공 감리 동행", kind: "개인", pub: true },
    { uid: "E22007", d: "2026-12-16", t: "", nm: "작업 마감 · 시즌 그래픽 교체", kind: "작업" },
    { uid: "E22007", d: "2026-12-24", t: "", nm: "작업 마감 · 현장 운영 (2주)", kind: "작업" },
    { uid: "E22007", d: "2026-12-22", d2: "2026-12-23", t: "", nm: "연차 (결재대기)", kind: "휴가", pend: true },
  ];

  /* 게시판 */
  const notices = [
    { id: 41, pin: true, must: true, title: "2026 연말 연차 사용 촉진 안내 (근로기준법 제61조)", by: "E21004", at: "2026-12-01", period: "12.01 ~ 12.31", reads: 11, total: 15, popup: true },
    { id: 40, pin: true, must: false, title: "사무실 출입 보안카드 교체 일정", by: "E18006", at: "2026-11-28", period: "11.28 ~ 12.20", reads: 13, total: 15 },
    { id: 39, pin: false, must: true, title: "개인정보 보호 교육 이수 (12.18까지)", by: "E21004", at: "2026-11-25", period: "11.25 ~ 12.18", reads: 9, total: 15 },
    { id: 38, pin: false, must: false, title: "12월 전사 회의 — 2027 사업계획 공유", by: "E15001", at: "2026-11-20", reads: 14, total: 15 },
    { id: 37, pin: false, must: false, title: "법인카드 사용 기준 개정 (경비처리 품의 연계)", by: "E18006", at: "2026-11-12", reads: 15, total: 15 },
    { id: 36, pin: false, must: false, title: "그룹웨어 전자결재 오픈 안내", by: "E21004", at: "2026-11-02", reads: 15, total: 15 },
  ];
  /* 개인·요청 할 일 (자동 수집 외) */
  const todos = [
    { id: 1, owner: "E22007", req: "E19003", title: "팝업 운영 매뉴얼 초안 공유", due: "2026-12-12", st: "OPEN" },
    { id: 2, owner: "E19003", req: null, title: "12월 팀 주간 회의 아젠다 정리", due: "2026-12-13", st: "OPEN" },
    { id: 3, owner: "X26001", req: "E20005", title: "현장 촬영본 1차 전달", due: "2026-12-14", st: "OPEN" },
    { id: 4, owner: "E21004", req: "E18006", title: "세금신고 분류 엑셀 초안 검토", due: "2026-12-15", st: "OPEN" },
  ];

  const perf = [
    { id: 21, cat: "완료", title: "그린앤뷰티 브랜드 전시 부스", pj: "P2026-0018", cust: "(주)그린앤뷰티", at: "2026-12-10", by: "E20005", likes: 12, cmts: 4, pf: true, tone: 1 },
    { id: 20, cat: "수주", title: "더스페이스 VMD 가이드북 수주", pj: "P2026-0027", cust: "더스페이스리테일(주)", at: "2026-12-02", by: "E19003", likes: 9, cmts: 2, tone: 2 },
    { id: 19, cat: "수상", title: "2026 리테일 디자인 어워드 VMD 부문 입선", at: "2026-11-21", by: "E17002", likes: 21, cmts: 7, tone: 3 },
    { id: 18, cat: "작업 사례", title: "한빛 성수 팝업 키비주얼", pj: "P2026-0022", cust: "(주)한빛코스메틱", at: "2026-11-24", by: "E22007", likes: 15, cmts: 3, pf: true, tone: 4 },
    { id: 17, cat: "완료", title: "리빙페어 2026 부스 시공", cust: "서울리빙페어 조직위(예시)", at: "2026-11-02", by: "E24002", likes: 8, cmts: 1, tone: 5 },
    { id: 16, cat: "작업 사례", title: "그린앤뷰티 팝업 사인 시스템", cust: "(주)그린앤뷰티", at: "2026-10-18", by: "E25004", likes: 6, cmts: 0, tone: 6 },
  ];

  /* 홈페이지 문의함 — SAMPLE 마스킹 (연락처·이메일) · 대표메일 design@miws.co.kr */
  const inquiries = [
    { id: "IQ-2612-0008", at: "2026-12-11 09:42", st: "접수", type: "팝업스토어", co: "(주)샘플뷰티", nm: "김○○", phone: "010-****-4821", email: "k***@sample-beauty.example", budget: "3천만 – 5천만 원", hope: "2027년 3월 오픈", body: "성수 팝업 공간 기획·시공 문의드립니다. 브랜드 키비주얼과 VMD 가이드 포함 견적 가능할까요?", files: ["브랜드_브리프_SAMPLE.pdf"], owner: null, memo: "", replies: [] },
    { id: "IQ-2612-0005", at: "2026-12-09 14:18", st: "확인중", type: "VMD", co: "더○○리테일", nm: "이○○", phone: "010-****-1190", email: "lee***@sample-retail.example", budget: "협의", hope: "2027년 1분기", body: "강남점 VMD 리뉴얼 2차 구간 상담 요청. 기존 가이드북 유지 여부 확인 부탁드립니다.", files: [], owner: "E21004", memo: "기존 P2026-0024 연계 가능 — 고객사 동의 후 실적 공유", replies: [
      { at: "2026-12-09 16:05", by: "E21004", from: "design@miws.co.kr", to: "lee***@sample-retail.example", title: "Re: VMD 리뉴얼 문의 (IQ-2612-0005)", body: "문의 감사합니다. 담당 디자이너와 일정을 확인 중이며, 12월 중 미팅 후보를 안내드리겠습니다.", ok: true },
    ] },
    { id: "IQ-2611-0012", at: "2026-11-28 11:03", st: "답변완료", type: "전시", co: "(주)그린○○", nm: "박○○", phone: "010-****-7733", email: "park***@sample-green.example", budget: "5천만 원 이상", hope: "2026년 12월", body: "브랜드 전시 부스 추가 사이니지 문의.", files: ["도면_SAMPLE.png"], owner: "E18006", memo: "", replies: [
      { at: "2026-11-28 15:40", by: "E18006", from: "design@miws.co.kr", to: "park***@sample-green.example", title: "Re: 전시 부스 사이니지 문의", body: "접수 번호 IQ-2611-0012 기준으로 견적 초안을 메일로 보내 드렸습니다. 추가 질문은 본 메일로 회신해 주세요.", ok: true },
      { at: "2026-12-01 10:12", by: "E21004", from: "design@miws.co.kr", to: "park***@sample-green.example", title: "Re: 전시 부스 사이니지 — 수정 견적", body: "요청하신 조명 옵션을 반영한 수정 견적을 첨부합니다.", ok: true },
    ] },
    { id: "IQ-2611-0003", at: "2026-11-05 17:22", st: "보류", type: "기타", co: "", nm: "최○○", phone: "010-****-2208", email: "choi***@sample.example", budget: "1천만 원 미만", hope: "미정", body: "포트폴리오 열람·회사 소개 자료 요청.", files: [], owner: "E21004", memo: "내부 자료 준비 후 재연락 (보류)", replies: [] },
  ];

  /* 자산 관리 SAMPLE — 구입가 관리팀만 표시(시안에서는 마스킹) */
  const assetTypes = [
    { cd: "NB", nm: "노트북", lend: true },
    { cd: "MN", nm: "모니터", lend: true },
    { cd: "CM", nm: "카메라", lend: true },
    { cd: "SW", nm: "소프트웨어 라이선스", lend: false },
    { cd: "EQ", nm: "비품", lend: false },
  ];
  const assets = [
    { no: "NB26001", type: "NB", nm: "MacBook Pro 14 (SAMPLE)", serial: "SN-****-A01", buy: "2026-03-12", price: "****", vendor: "샘플테크", warranty: "2029-03-11", st: "지급", loc: "디자인1팀 · 김민수", user: "E22007", photo: true },
    { no: "NB26002", type: "NB", nm: "ThinkPad X1 (SAMPLE)", serial: "SN-****-B02", buy: "2026-06-01", price: "****", vendor: "샘플테크", warranty: "2029-05-31", st: "보관", loc: "관리팀 창고", user: null, photo: false },
    { no: "CM25003", type: "CM", nm: "미러리스 바디 (SAMPLE)", serial: "SN-****-C03", buy: "2025-08-20", price: "****", vendor: "샘플포토", warranty: "2027-08-19", st: "대여중", loc: "공간연출팀", user: "E24002", photo: true },
    { no: "MN24008", type: "MN", nm: "27인치 모니터 (SAMPLE)", serial: "SN-****-D08", buy: "2024-11-02", price: "****", vendor: "샘플테크", warranty: "2027-11-01", st: "지급", loc: "디자인2팀 · 서하늘", user: "E25004", photo: false },
    { no: "SW26003", type: "SW", nm: "Adobe Creative Cloud (SAMPLE)", serial: "—", buy: "2026-01-15", price: "****", vendor: "Adobe(예시)", warranty: "2027-01-14", st: "지급", loc: "라이선스", user: null, photo: false, seats: 12, used: 10 },
    { no: "EQ23011", type: "EQ", nm: "회의용 빔프로젝터 (SAMPLE)", serial: "SN-****-E11", buy: "2023-04-08", price: "****", vendor: "샘플AV", warranty: "2026-04-07", st: "수리중", loc: "외부 A/S", user: null, photo: false },
  ];
  const assetLends = [
    { id: 1, no: "CM25003", nm: "미러리스 바디 (SAMPLE)", by: "E24002", from: "2026-12-08", to: "2026-12-15", st: "대여중", note: "현장 촬영" },
    { id: 2, no: "NB26002", nm: "ThinkPad X1 (SAMPLE)", by: "E23011", from: "2026-12-14", to: "2026-12-20", st: "예약", note: "출장용" },
    { id: 3, no: "CM25003", nm: "미러리스 바디 (SAMPLE)", by: "E22007", from: "2026-11-20", to: "2026-11-27", st: "반납완료", note: "팝업 촬영" },
  ];
  const licenses = [
    { no: "SW26003", nm: "Adobe Creative Cloud (SAMPLE)", seats: 12, used: 10, expire: "2027-01-14", users: ["E22007", "E23011", "E19003", "E25004", "E26001", "C26003", "E24002", "E20005", "E19001", "E21004"], alert: "30일" },
    { no: "SW25001", nm: "폰트 라이선스 패키지 (SAMPLE)", seats: 5, used: 5, expire: "2026-12-20", users: ["E22007", "E23011", "E25004", "E26001", "E19003"], alert: "7일" },
  ];

  /* 감사 로그 SAMPLE — 공통 tb_audit_log 톤(ERP audit.html과 동일 행위 코드). 값은 저장하지 않음 */
  const auditAct = { LOGIN: "로그인", LOGIN_FAIL: "로그인 실패", LOGOUT: "로그아웃", VIEW_PI: "개인정보 조회", UNMASK: "마스킹 해제", DOWNLOAD: "다운로드", CREATE: "생성", UPDATE: "수정", DELETE: "삭제", PERM_CHG: "권한 변경", PW_RESET: "비번 초기화", ACCT_LOCK: "계정 잠금" };
  const auditLogs = [
    { at: "2026-12-11 18:05", user: "E21004", act: "DOWNLOAD", menu: "사원 관리", uri: "/gw/employees/excel", target: "EMP_XLS", tid: "2026-12", tuser: "", cols: "", reason: "월간 인사 현황", rows: 16, res: "SUCCESS", ip: "10.0.0.***" },
    { at: "2026-12-11 16:40", user: "E21004", act: "UNMASK", menu: "임직원 검색", uri: "/gw/directory/E23011", target: "USER", tid: "E23011", tuser: "E23011", cols: "phone", reason: "현장 연락", rows: 1, res: "SUCCESS", ip: "10.0.0.***" },
    { at: "2026-12-11 15:12", user: "E18006", act: "VIEW_PI", menu: "문의함", uri: "/gw/inquiry/IQ-2612-0008", target: "INQUIRY", tid: "IQ-2612-0008", tuser: "", cols: "phone,email", reason: "", rows: 1, res: "SUCCESS", ip: "10.0.0.***" },
    { at: "2026-12-11 11:28", user: "E22007", act: "LOGIN", menu: "로그인", uri: "/gw/**", target: "", tid: "", tuser: "", cols: "", reason: "", rows: null, res: "SUCCESS", ip: "10.0.1.***" },
    { at: "2026-12-10 21:55", user: "E21004", act: "VIEW_PI", menu: "사원 관리", uri: "/gw/employees/E25004", target: "USER", tid: "E25004", tuser: "E25004", cols: "", reason: "", rows: 1, res: "SUCCESS", ip: "10.0.0.***" },
    { at: "2026-12-10 14:02", user: "E19003", act: "UPDATE", menu: "전자결재", uri: "/gw/approval/AP-2612-0031", target: "DOC", tid: "AP-2612-0031", tuser: "", cols: "status", reason: "", rows: 1, res: "SUCCESS", ip: "10.0.1.***" },
    { at: "2026-12-09 08:40", user: "unknown", act: "LOGIN_FAIL", menu: "로그인", uri: "/login", target: "USER", tid: "admin", tuser: "", cols: "", reason: "", rows: null, res: "FAIL", ip: "203.0.113.***" },
    { at: "2026-12-09 10:18", user: "E21004", act: "PW_RESET", menu: "사원 관리", uri: "/gw/employees/C25001", target: "USER", tid: "C25001", tuser: "C25001", cols: "", reason: "임시 비밀번호 재발송", rows: 1, res: "SUCCESS", ip: "10.0.0.***" },
    { at: "2026-12-08 17:33", user: "E26001", act: "VIEW_PI", menu: "사원 관리", uri: "/gw/employees", target: "USER", tid: "", tuser: "", cols: "", reason: "", rows: null, res: "DENIED", ip: "10.0.1.***" },
    { at: "2026-12-05 13:20", user: "E21004", act: "CREATE", menu: "자산 관리", uri: "/gw/assets", target: "ASSET", tid: "NB26002", tuser: "", cols: "", reason: "신규 노트북 등록", rows: 1, res: "SUCCESS", ip: "10.0.0.***" },
    { at: "2026-12-03 09:05", user: "E18006", act: "UPDATE", menu: "홈페이지 CMS", uri: "/gw/cms/hero", target: "CMS", tid: "hero-1", tuser: "", cols: "overlay,on", reason: "", rows: 1, res: "SUCCESS", ip: "10.0.0.***" },
    { at: "2026-12-01 11:50", user: "E21004", act: "PERM_CHG", menu: "사원 관리", uri: "/gw/employees/E26002", target: "ROLE", tid: "E26002", tuser: "E26002", cols: "role", reason: "관리팀 역할 부여", rows: 1, res: "SUCCESS", ip: "10.0.0.***" },
  ];

  /* 홈페이지 CMS SAMPLE */
  const cms = {
    heroes: [
      { id: 1, title: "메인 히어로 A", order: 1, on: true, overlay: "Creating things that get attention — and meaning.", file: "hero-a_SAMPLE.jpg" },
      { id: 2, title: "메인 히어로 B", order: 2, on: true, overlay: "브랜드 공간 · VMD · 팝업", file: "hero-b_SAMPLE.jpg" },
      { id: 3, title: "메인 히어로 C (비노출)", order: 3, on: false, overlay: "", file: "hero-c_SAMPLE.jpg" },
    ],
    about: {
      slogan: "공간을 움직이는 아이디어",
      body: "㈜엠아이웍스는 브랜드 공간·VMD·팝업·전시를 기획하고 실현하는 크리에이티브 에이전시입니다. (시안 SAMPLE 문구)",
      overview: "설립 2015 · 본사 서울 서초구 방배중앙로 214 · 대표 디자인·시공 통합",
      history: [
        { y: "2026", t: "리테일 디자인 어워드 VMD 부문 입선 (SAMPLE)" },
        { y: "2024", t: "성수·강남 플래그십·팝업 다수 수행 (SAMPLE)" },
        { y: "2015", t: "회사 설립" },
      ],
    },
  };

  const dot = (s) => (s ? s.replaceAll("-", ".") : "");
  const md = (s) => s.slice(5).replace("-", ".");
  const d = (s) => new Date(s + "T00:00:00");
  const days = (a, b) => Math.round((d(b) - d(a)) / 86400000);
  const wk = (s) => "일월화수목금토"[d(s).getDay()];
  const late = (t) => t.st !== "완료" && t.e < TODAY;

  function todoList(role, me) {
    const items = [];
    const typeNm = (cd) => (docTypes.find((t) => t.cd === cd) || {}).nm || cd;
    const push = (o) => items.push(o);
    if (role !== "external") {
      docs.filter((d) => d.st === "진행" && d.line.some((l) => l[1] === me.id && l[2] === "대기")).forEach((d) => {
        const by = user(d.by);
        push({ cat: "결재", title: `[${typeNm(d.type)}] 결재 요청 — ${by.nm} · ${dept(by.dept).nm}`, due: d.at.slice(0, 10), href: `approval.html?doc=${d.no}`, erp: false, pri: 2 });
      });
      docs.filter((d) => d.by === me.id && d.st === "반려").forEach((d) => {
        push({ cat: "결재", title: `[${typeNm(d.type)}] 반려됨`, due: d.at.slice(0, 10), href: `approval.html?doc=${d.no}`, erp: false, pri: 2 });
      });
    }
    /* 견적 — 팀장 이하 그룹웨어, 관리팀·임원 금액 업무는 ERP 새 창 */
    if (role === "staff" || role === "contract") {
      projects.filter((p) => p.qst === "작성중" && p.lead === me.id).forEach((p) => {
        const left = days(TODAY, p.e);
        push({ cat: "견적", title: `견적 작성 — ${p.nm} · 종료예정일 D${left >= 0 ? "-" + left : "+" + (-left)}`, due: p.e, href: "biz-quote.html", erp: false, pri: 3 });
      });
    }
    if (role === "leader") {
      projects.filter((p) => (p.qst === "담당완료" || p.qst === "보완요청") && p.mgr === me.id).forEach((p) => {
        push({ cat: "견적", title: p.qst === "보완요청" ? `견적 보완 — ${p.nm}` : `견적 최종 입력 — ${p.nm}`, due: p.e, href: "biz-quote.html", erp: false, pri: 3 });
      });
      tasks.filter((t) => t.st === "검토요청").forEach((t) => {
        const p = project(t.pj);
        if (p && (p.mgr === me.id || p.members.includes(me.id))) {
          push({ cat: "일정", title: `작업 검토요청 — ${t.nm}`, due: t.e, href: "schedule.html", erp: false, pri: 4 });
        }
      });
    }
    if (role === "admin") {
      projects.filter((p) => p.qst === "팀장완료").forEach((p) => {
        push({ cat: "견적", title: `견적 검수 — ${p.nm}`, due: p.e, href: "../erp/inspect.html", erp: true, pri: 3 });
      });
      push({ cat: "리포트", title: "세금신고 분류 확인 (금액)", due: TODAY, href: "../erp/tax.html", erp: true, pri: 5 });
      push({ cat: "리포트", title: "일반/건축 매출 분석 (금액)", due: TODAY, href: "../erp/construction.html", erp: true, pri: 5 });
    }
    if (role !== "external") {
      tasks.filter((t) => (t.w === me.id || t.sub.includes(me.id)) && t.st !== "완료" && (late(t) || days(TODAY, t.e) <= 3)).forEach((t) => {
        push({ cat: "일정", title: `${late(t) ? "작업 지연" : "작업 마감 D-" + days(TODAY, t.e)} — ${t.nm}`, due: t.e, href: "schedule.html", erp: false, pri: 1 });
      });
      notices.filter((n) => n.must && n.reads < n.total && me.kind !== "X").forEach((n) => {
        push({ cat: "공지", title: `필독 공지 확인 — ${n.title}`, due: n.period ? "2026-" + n.period.slice(-5).replace(".", "-") : TODAY, href: `board.html?id=${n.id}`, erp: false, pri: 4 });
      });
    }
    todos.filter((t) => t.owner === me.id && t.st === "OPEN").forEach((t) => {
      push({ cat: "개인", title: t.title + (t.req ? ` (요청: ${user(t.req).nm})` : ""), due: t.due, href: "todo.html?tab=personal", erp: false, pri: 6 });
    });
    items.sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : a.pri - b.pri));
    return items;
  }

  return { TODAY, depts, dept, users, user, roles, kindName, businesses, business, bizActive, projects, project, projActive, quoteActive, tasks, leaveTypes, leaves, decLeaves, holidays, annualGrant, usedMap, pendMap,
    docTypes, lineTpl, docs, msgs, mails, sched, notices, todos, todoList, perf, inquiries, assetTypes, assets, assetLends, licenses, cms, auditAct, auditLogs, dot, md, d, days, wk, late };
})();
window.GWTodos = { list: (role, me) => GW.todoList(role, me), count: (role, me) => GW.todoList(role, me).length };
