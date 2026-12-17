/* 시연용 SAMPLE 데이터. 실제 고객·개인정보·연락처 없음. 금액은 임의 시연 단위입니다. */
window.ERP = (function () {
  const TODAY = "2026-12-11";
  const CLOSE_DAYS = 7; // 마감 일수 — 추후 확정(협의 중) 예시값
  const SOON_DAYS = 7; // 마감일까지 남은 일수가 이 값 이하이면 '임박'

  const users = {
    kms: { id: "kms", nm: "김민수", pos: "대리", dept: "디자인1팀", role: "writer" },
    cyj: { id: "cyj", nm: "최유진", pos: "사원", dept: "디자인1팀", role: "writer" },
    hjh: { id: "hjh", nm: "한지호", pos: "과장", dept: "공간2팀", role: "writer" },
    ljh: { id: "ljh", nm: "이정훈", pos: "팀장", dept: "디자인1팀", role: "manager" },
    jde: { id: "jde", nm: "정다은", pos: "팀장", dept: "공간2팀", role: "manager" },
    psy: { id: "psy", nm: "박서연", pos: "과장", dept: "관리팀", role: "admin" },
  };
  const roleUser = { writer: "kms", manager: "ljh", admin: "psy" };
  const roleName = { writer: "담당자", manager: "팀장(관리담당)", admin: "관리팀" };
  const empKind = { E: "정직원", C: "계약직원", X: "외부직원" };
  /* ERP 사용 권한 할당 시연 데이터 (tb_user_module_auth) */
  const staff = [
    { id: "kms", nm: "김민수", pos: "대리", dept: "디자인1팀", kind: "E", erp: "Y", s: "2026-01-01", e: null, last: "2026-12-11", reason: "견적 담당자" },
    { id: "cyj", nm: "최유진", pos: "사원", dept: "디자인1팀", kind: "E", erp: "Y", s: "2026-03-01", e: null, last: "2026-12-10", reason: "견적 담당자" },
    { id: "hjh", nm: "한지호", pos: "과장", dept: "공간2팀", kind: "E", erp: "Y", s: "2026-01-01", e: null, last: "2026-12-09", reason: "건축 견적 담당" },
    { id: "ljh", nm: "이정훈", pos: "팀장", dept: "디자인1팀", kind: "E", erp: "Y", s: "2026-01-01", e: null, last: "2026-12-11", reason: "관리담당(팀장)" },
    { id: "jde", nm: "정다은", pos: "팀장", dept: "공간2팀", kind: "E", erp: "Y", s: "2026-01-01", e: null, last: "2026-11-02", reason: "관리담당(팀장)" },
    { id: "psy", nm: "박서연", pos: "과장", dept: "관리팀", kind: "E", erp: "Y", s: "2026-01-01", e: null, last: "2026-12-11", reason: "관리팀 검수·세금" },
    { id: "ksh", nm: "강서현", pos: "사원", dept: "디자인1팀", kind: "E", erp: "N", s: null, e: null, last: null, reason: "" },
    { id: "osh", nm: "오세훈", pos: "대리", dept: "영업팀", kind: "E", erp: "N", s: null, e: null, last: null, reason: "" },
    { id: "yji", nm: "윤지아", pos: "계약직", dept: "디자인1팀", kind: "C", erp: "Y", s: "2026-09-01", e: "2026-12-31", last: "2026-12-01", reason: "예외: 단기 견적 지원(계약 종료일 이내)" },
    { id: "ext1", nm: "외주·시연", pos: "프리랜서", dept: "외주", kind: "X", erp: "N", s: null, e: null, last: null, reason: "" },
  ];
  const authHist = [
    { at: "2026-12-01 09:12", act: "부여", user: "윤지아", kind: "C", by: "박서연", reason: "예외: 단기 견적 지원", period: "2026.09.01 ~ 2026.12.31" },
    { at: "2026-11-15 14:40", act: "회수", user: "강서현", kind: "E", by: "박서연", reason: "부서 이동·업무 불필요", period: "2026.01.01 ~ 2026.11.15" },
    { at: "2026-03-01 10:05", act: "부여", user: "최유진", kind: "E", by: "박서연", reason: "견적 담당자", period: "2026.03.01 ~ 무기한" },
    { at: "2026-01-01 09:00", act: "부여", user: "김민수", kind: "E", by: "박서연", reason: "견적 담당자", period: "2026.01.01 ~ 무기한" },
    { at: "2026-01-01 09:00", act: "부여", user: "박서연", kind: "E", by: "시스템(초기)", reason: "관리팀 일괄 할당", period: "2026.01.01 ~ 무기한" },
  ];
  const auditLogs = [
    { at: "2026-12-11 18:42", user: "psy", act: "DOWNLOAD", menu: "세금신고 분류", uri: "/erp/tax/excel", target: "TAX_XLS", tid: "2026-H2", tuser: "", cols: "", reason: "2기 부가세 신고용", rows: 17, res: "SUCCESS", ip: "10.0.0.***" },
    { at: "2026-12-11 17:05", user: "psy", act: "PERM_CHG", menu: "ERP 사용 권한", uri: "/erp/auth", target: "MODULE_AUTH", tid: "yji", tuser: "yji", cols: "end_date", reason: "계약 종료일 맞춤", rows: 1, res: "SUCCESS", ip: "10.0.0.***" },
    { at: "2026-12-11 16:22", user: "kms", act: "DOWNLOAD", menu: "견적서", uri: "/erp/quote/pdf", target: "QUOTE", tid: "P2026-0022", tuser: "", cols: "", reason: "고객 제출용 PDF", rows: 1, res: "SUCCESS", ip: "10.0.1.***" },
    { at: "2026-12-11 15:01", user: "osh", act: "LOGIN", menu: "로그인", uri: "/erp/**", target: "", tid: "", tuser: "", cols: "", reason: "", rows: null, res: "DENIED", ip: "10.0.2.***" },
    { at: "2026-12-11 11:18", user: "psy", act: "VIEW_PI", menu: "거래처 관리", uri: "/erp/customers/C000101", target: "CUST", tid: "C000101", tuser: "", cols: "", reason: "", rows: 1, res: "SUCCESS", ip: "10.0.0.***" },
    { at: "2026-12-10 22:14", user: "psy", act: "VIEW_PI", menu: "거래처 관리", uri: "/erp/customers/C000203", target: "CUST", tid: "C000203", tuser: "", cols: "", reason: "", rows: 1, res: "SUCCESS", ip: "10.0.0.***" },
    { at: "2026-12-10 09:30", user: "ljh", act: "UPDATE", menu: "견적서", uri: "/erp/quote/P2026-0022", target: "QUOTE", tid: "P2026-0022", tuser: "", cols: "status_cd", reason: "", rows: 1, res: "SUCCESS", ip: "10.0.1.***" },
    { at: "2026-12-09 08:55", user: "unknown", act: "LOGIN_FAIL", menu: "로그인", uri: "/login", target: "USER", tid: "admin", tuser: "", cols: "", reason: "", rows: null, res: "FAIL", ip: "203.0.113.***" },
    { at: "2026-12-08 13:40", user: "psy", act: "UNMASK", menu: "거래처 관리", uri: "/erp/customers/C000101", target: "CUST", tid: "C000101", tuser: "", cols: "ctel", reason: "담당자 연락 확인", rows: 1, res: "SUCCESS", ip: "10.0.0.***" },
    { at: "2026-12-01 09:12", user: "psy", act: "PERM_CHG", menu: "ERP 사용 권한", uri: "/erp/auth", target: "MODULE_AUTH", tid: "yji", tuser: "yji", cols: "grant", reason: "예외: 단기 견적 지원", rows: 1, res: "SUCCESS", ip: "10.0.0.***" },
  ];
  const auditAct = { LOGIN: "로그인", LOGIN_FAIL: "로그인 실패", LOGOUT: "로그아웃", VIEW_PI: "개인정보 조회", UNMASK: "마스킹 해제", DOWNLOAD: "다운로드", CREATE: "생성", UPDATE: "수정", DELETE: "삭제", PERM_CHG: "권한 변경", PW_RESET: "비번 초기화", ACCT_LOCK: "계정 잠금" };
  /* 홈택스 전자세금계산서 스텁 (세금신고 분류와 별개) */
  const taxInvoices = [
    { no: "TI-2612-0008", dir: "매출", pno: "P2026-0019", cust: "C000103", brn: "000-00-00103", supply: 50000000, vat: 5000000, issue: "2026-12-05", status: "국세청 전송완료", nts: "20261205-****-00001" },
    { no: "TI-2612-0007", dir: "매입", pno: "P2026-0010", cust: "C000203", brn: "000-00-00108", supply: 50000000, vat: 5000000, issue: "2026-12-03", status: "조회·수집", nts: "20261203-****-00088" },
    { no: "TI-2611-0012", dir: "매출", pno: "P2026-0011", cust: "C000105", brn: "000-00-00105", supply: 50000000, vat: 5000000, issue: "2026-11-20", status: "국세청 전송완료", nts: "20261120-****-00014" },
    { no: "TI-2611-0009", dir: "매출", pno: "P2026-0014", cust: "C000103", brn: "000-00-00103", supply: 50000000, vat: 5000000, issue: "2026-11-18", status: "발행 실패", nts: "" },
    { no: "TI-2610-0003", dir: "매출", pno: "P2026-0009", cust: "C000101", brn: "000-00-00101", supply: 50000000, vat: 5000000, issue: "2026-10-24", status: "국세청 전송완료", nts: "20261024-****-00003" },
  ];

  const customers = [
    { cd: "C000101", nm: "(주)한빛코스메틱", brn: "000-00-00101", ceo: "시연 대표", type: "제조업", item: "화장품", tel: "—", contact: "시연 담당", ctel: "—", email: "contact@demo-partner.example", addr: "시연용 주소", use: "Y", roles: ["대상회사", "매출처"], cnt: 4 },
    { cd: "C000102", nm: "더스페이스리테일(주)", brn: "000-00-00102", ceo: "시연 대표", type: "도소매", item: "의류·잡화", tel: "—", contact: "시연 담당", use: "Y", roles: ["대상회사", "매출처"], cnt: 3 },
    { cd: "C000103", nm: "(주)그린앤뷰티", brn: "000-00-00103", ceo: "시연 대표", type: "제조업", item: "생활용품", tel: "—", contact: "시연 담당", use: "Y", roles: ["대상회사", "매출처"], cnt: 2 },
    { cd: "C000104", nm: "(주)루미에르코리아", brn: "000-00-00104", ceo: "시연 대표", type: "도소매", item: "향수", tel: "—", contact: "시연 담당", use: "Y", roles: ["대상회사"], cnt: 1 },
    { cd: "C000105", nm: "서울리빙페어 조직위(예시)", brn: "000-00-00105", ceo: "시연 대표", type: "서비스", item: "전시기획", tel: "—", contact: "시연 담당", use: "Y", roles: ["대상회사", "매출처"], cnt: 2 },
    { cd: "C000201", nm: "스튜디오 모먼트", brn: "000-00-00106", ceo: "시연 대표", type: "서비스", item: "디자인", tel: "—", contact: "시연 담당", use: "Y", roles: ["매입처"], cnt: 6 },
    { cd: "C000202", nm: "(주)프린트원", brn: "000-00-00107", ceo: "시연 대표", type: "제조업", item: "인쇄·출력", tel: "—", contact: "시연 담당", use: "Y", roles: ["매입처"], cnt: 11 },
    { cd: "C000203", nm: "(주)대광목공", brn: "000-00-00108", ceo: "시연 대표", type: "제조업", item: "목공·집기", tel: "—", contact: "시연 담당", use: "Y", roles: ["매입처"], cnt: 8 },
    { cd: "C000204", nm: "에이치알플러스", brn: "000-00-00109", ceo: "시연 대표", type: "서비스", item: "인력공급", tel: "—", contact: "시연 담당", use: "Y", roles: ["매입처"], cnt: 5 },
    { cd: "C000205", nm: "에이치디렌탈", brn: "000-00-00110", ceo: "시연 대표", type: "운수업", item: "운송·설치", tel: "—", contact: "시연 담당", use: "Y", roles: ["매입처"], cnt: 9 },
    { cd: "C000206", nm: "한결조명", brn: "000-00-00111", ceo: "시연 대표", type: "제조업", item: "조명", tel: "—", contact: "시연 담당", use: "N", roles: ["매입처"], cnt: 1 },
  ];

  const businesses = [
    { no: "B2026-0009", nm: "루미에르 성수 플래그십 인테리어", cust: "C000104", s: "2026-11-01", e: "2027-04-30", amt: 200000000 },
    { no: "B2026-0008", nm: "더스페이스 매장 VMD 리뉴얼", cust: "C000102", s: "2026-10-01", e: "2027-02-28", amt: 200000000 },
    { no: "B2026-0007", nm: "한빛코스메틱 2026 팝업스토어", cust: "C000101", s: "2026-09-01", e: "2026-12-31", amt: 200000000 },
    { no: "B2026-0005", nm: "그린앤뷰티 브랜드 전시", cust: "C000103", s: "2026-06-01", e: "2026-12-20", amt: 150000000 },
    { no: "B2026-0004", nm: "한빛코스메틱 여름 팝업", cust: "C000101", s: "2026-06-01", e: "2026-08-31", amt: 100000000 },
    { no: "B2026-0002", nm: "더스페이스 봄 시즌 VMD", cust: "C000102", s: "2026-03-01", e: "2026-05-31", amt: 50000000 },
    { no: "B2026-0003", nm: "서울리빙페어 2026 부스", cust: "C000105", s: "2026-03-01", e: "2026-11-30", amt: 100000000 },
  ];

  const projects = [
    { no: "P2026-0022", biz: "B2026-0007", nm: "한빛 홀리데이 팝업 그래픽·운영", type: "일반", s: "2026-11-01", e: "2026-12-24", w: "kms", m: "ljh", st: "작성중", sales: 100000000, buy: 50000000 },
    { no: "P2026-0021", biz: "B2026-0007", nm: "한빛 성수 팝업 시공", type: "건축", s: "2026-10-01", e: "2026-12-15", w: "kms", m: "ljh", st: "담당완료", sales: 150000000, buy: 100000000 },
    { no: "P2026-0023", biz: "B2026-0007", nm: "한빛 팝업 영상 콘텐츠", type: "일반", s: "2026-11-15", e: "2026-12-31", w: "cyj", m: "ljh", st: "작성중", sales: 50000000, buy: 50000000 },
    { no: "P2026-0024", biz: "B2026-0008", nm: "더스페이스 강남점 VMD", type: "일반", s: "2026-10-15", e: "2026-12-20", w: "kms", m: "ljh", st: "팀장완료", sales: 50000000, buy: 50000000 },
    { no: "P2026-0027", biz: "B2026-0008", nm: "더스페이스 VMD 가이드북", type: "일반", s: "2026-12-01", e: "2027-02-15", w: "kms", m: "ljh", st: "팀장완료", sales: 50000000, buy: 50000000 },
    { no: "P2026-0025", biz: "B2026-0008", nm: "더스페이스 VMD 집기 제작", type: "건축", s: "2026-11-01", e: "2027-01-31", w: "cyj", m: "jde", st: "작성중", sales: 50000000, buy: 50000000 },
    { no: "P2026-0018", biz: "B2026-0005", nm: "그린앤뷰티 전시 부스 시공", type: "건축", s: "2026-09-01", e: "2026-12-10", w: "kms", m: "ljh", st: "보완요청", sales: 100000000, buy: 50000000 },
    { no: "P2026-0016", biz: "B2026-0005", nm: "그린앤뷰티 전시 영상", type: "일반", s: "2026-08-15", e: "2026-12-18", w: "cyj", m: "ljh", st: "팀장완료", sales: 50000000, buy: 50000000 },
    { no: "P2026-0020", biz: "B2026-0007", nm: "한빛 팝업 굿즈 제작", type: "일반", s: "2026-10-15", e: "2026-12-28", w: "hjh", m: "jde", st: "팀장완료", sales: 50000000, buy: 50000000 },
    { no: "P2026-0019", biz: "B2026-0005", nm: "그린앤뷰티 전시 그래픽", type: "일반", s: "2026-08-01", e: "2026-11-30", w: "cyj", m: "ljh", st: "검수완료", sales: 50000000, buy: 50000000, insp: "2026-11-21" },
    { no: "P2026-0026", biz: "B2026-0009", nm: "루미에르 성수 실내 공사", type: "건축", s: "2026-11-10", e: "2027-03-31", w: "hjh", m: "jde", st: "작성중", sales: 200000000, buy: 100000000 },
    { no: "P2026-0008", biz: "B2026-0004", nm: "한빛 여름 팝업 시공", type: "건축", s: "2026-06-01", e: "2026-08-20", w: "hjh", m: "jde", st: "검수완료", sales: 100000000, buy: 50000000, insp: "2026-08-14", taxDate: "2026-10-23" },
    { no: "P2026-0009", biz: "B2026-0004", nm: "한빛 여름 팝업 그래픽", type: "일반", s: "2026-06-01", e: "2026-08-31", w: "kms", m: "ljh", st: "검수완료", sales: 50000000, buy: 50000000, insp: "2026-08-27", taxDate: "2026-10-23" },
    { no: "P2026-0003", biz: "B2026-0002", nm: "더스페이스 봄 VMD 연출", type: "일반", s: "2026-03-01", e: "2026-05-31", w: "kms", m: "ljh", st: "검수완료", sales: 50000000, buy: 50000000, insp: "2026-05-25", taxDate: "2026-07-24" },
    { no: "P2026-0004", biz: "B2026-0003", nm: "리빙페어 사전 홍보물", type: "일반", s: "2026-03-02", e: "2026-05-29", w: "cyj", m: "ljh", st: "검수완료", sales: 50000000, buy: 50000000, insp: "2026-05-20", taxDate: "2026-07-24" },
    { no: "P2026-0006", biz: "B2026-0003", nm: "리빙페어 쇼룸 가설 공사", type: "건축", s: "2026-04-01", e: "2026-06-30", w: "hjh", m: "jde", st: "검수완료", sales: 50000000, buy: 50000000, insp: "2026-06-22", taxDate: "2026-07-24" },
    { no: "P2026-0012", biz: "B2026-0005", nm: "그린앤뷰티 팝업 사전 공사", type: "건축", s: "2026-06-15", e: "2026-08-31", w: "hjh", m: "jde", st: "검수완료", sales: 50000000, buy: 50000000, insp: "2026-08-25", taxDate: "2026-10-23" },
    { no: "P2026-0014", biz: "B2026-0005", nm: "그린앤뷰티 브랜드 키비주얼", type: "일반", s: "2026-06-01", e: "2026-09-15", w: "kms", m: "ljh", st: "검수완료", sales: 50000000, buy: 50000000, insp: "2026-09-08", taxDate: "2026-10-23" },
    { no: "P2026-0010", biz: "B2026-0003", nm: "리빙페어 부스 시공", type: "건축", s: "2026-09-01", e: "2026-11-20", w: "kms", m: "ljh", st: "검수완료", sales: 50000000, buy: 50000000, insp: "2026-11-12" },
    { no: "P2026-0011", biz: "B2026-0003", nm: "리빙페어 그래픽·인쇄", type: "일반", s: "2026-09-01", e: "2026-11-25", w: "cyj", m: "ljh", st: "검수완료", sales: 50000000, buy: 50000000, insp: "2026-11-18" },
  ];

  /* 항목 분류: 구분 › 대 › 중 › 소 › 항목 (코드 번호 체계는 추후 확정 — 예시값) */
  const tree = {
    매입: [
      ["외주비", [["디자인 외주", [["그래픽 디자인", [
        ["P-0101", "키비주얼 디자인 외주", "공통", "N", "건", 2500000],
        ["P-0102", "편집 디자인 외주", "공통", "N", "건", 1000000]]]]],
        ["영상 외주", [["촬영·편집", [
        ["P-0111", "영상 촬영", "공통", "N", "일", 1800000],
        ["P-0112", "영상 편집", "공통", "N", "건", 2000000]]]]]]],
      ["제작비", [["인쇄·출력", [["출력물", [
        ["P-0201", "대형 출력(실사)", "공통", "N", "㎡", 45000],
        ["P-0202", "인쇄물(리플릿·카탈로그)", "일반", "N", "부", 1200]]]]],
        ["집기·목공", [["목공 제작", [
        ["P-0211", "목공 집기 제작", "공통", "N", "개", 2800000],
        ["P-0212", "아크릴·금속 사인 제작", "공통", "N", "개", 650000]]]]]]],
      ["공사비", [["인테리어 공사", [["마감 공사", [
        ["P-0301", "목공사", "건축", "N", "식", null],
        ["P-0302", "도장공사", "건축", "N", "㎡", 32000],
        ["P-0303", "전기·조명공사", "건축", "N", "식", null]]]]],
        ["현장 관리", [["안전·인허가", [
        ["P-0311", "현장 안전관리비", "건축", "Y", "식", null],
        ["P-0312", "인허가 대행", "건축", "N", "건", 2000000]]]]]]],
      ["운영비", [["인력", [["운영 인력", [
        ["P-0401", "현장 운영 인력", "일반", "N", "일", 130000]]]]],
        ["물류·설치", [["운송", [
        ["P-0411", "운송·설치비", "공통", "N", "회", 850000],
        ["P-0412", "철거·폐기물 처리", "공통", "N", "식", null]]]]]]],
      ["관리비", [["일반관리", [["관리비", [
        ["P-0501", "일반관리비", "공통", "Y", "식", null],
        ["P-0502", "하자보수 충당", "건축", "Y", "식", null]]]]],
        ["보험", [["보험료", [
        ["P-0511", "영업배상 보험", "공통", "Y", "건", 380000]]]]]]],
    ],
    매출: [
      ["용역 매출", [["디자인 용역", [["그래픽", [
        ["S-0101", "키비주얼 디자인", "공통", "N", "식", null],
        ["S-0102", "BI·브랜딩", "일반", "N", "식", null]]]]],
        ["영상 용역", [["영상 제작", [
        ["S-0111", "영상 콘텐츠 제작", "일반", "N", "편", 6000000]]]]]]],
      ["제작 매출", [["제작·설치", [["팝업·부스", [
        ["S-0201", "팝업스토어 제작·설치", "공통", "N", "식", null],
        ["S-0202", "전시 부스 제작", "공통", "N", "식", null]]]]]]],
      ["공사 매출", [["인테리어", [["실내 공사", [
        ["S-0301", "실내 인테리어 공사", "건축", "N", "식", null]]]]]]],
      ["운영 매출", [["운영 대행", [["현장 운영", [
        ["S-0401", "팝업 운영 대행", "일반", "N", "식", null]]]]]]],
      ["기타 매출", [["관리", [["관리 용역", [
        ["S-0501", "프로젝트 관리비", "공통", "Y", "식", null]]]]]]],
    ],
  };

  const items = [];
  Object.keys(tree).forEach((kind) =>
    tree[kind].forEach(([l, ms]) => ms.forEach(([m, ss]) => ss.forEach(([s, its]) => its.forEach(([cd, nm, apply, mgr, unit, price]) =>
      items.push({ cd, nm, kind, l, m, s, apply, mgr, unit, price, vat: "과세", acct: kind === "매입" ? (l === "공사비" ? "외주공사비" : l === "관리비" ? "지급수수료" : "외주용역비") : "용역매출", use: cd === "P-0412" ? "N" : "Y" })))))
  );
  const item = (cd) => items.find((i) => i.cd === cd);

  /* 견적서 라인 — P2026-0022 (일반) */
  const quoteLines = [
    { k: "매출", cd: "S-0101", desc: "홀리데이 시즌 키비주얼", spec: "메인 1종 + 응용 2종", qty: 1, unit: "식", price: 50000000, cust: "C000101", slip: "AS-2612-0031", step: "w" },
    { k: "매출", cd: "S-0201", desc: "그래픽 월·사이니지 제작 설치", spec: "성수 팝업 12m × 3m", qty: 1, unit: "식", price: 50000000, cust: "C000101", slip: "", step: "w" },
    { k: "매출", cd: "S-0401", desc: "팝업 운영 대행 (2주)", spec: "12/12 ~ 12/25", qty: null, unit: "", price: null, amt: 50000000, cust: "C000101", slip: "", step: "w" },
    { k: "매출", cd: "S-0501", desc: "프로젝트 관리비", spec: "", qty: null, unit: "", price: null, amt: 50000000, cust: "C000101", slip: "", step: "m" },
    { k: "매입", cd: "P-0101", desc: "일러스트 작가 협업 키비주얼", spec: "3종", qty: 3, unit: "건", price: 50000000, cust: "C000201", slip: "PS-2612-0102", step: "w" },
    { k: "매입", cd: "P-0201", desc: "그래픽 월 실사 출력", spec: "1,200 × 2,400mm", qty: 36, unit: "㎡", price: 50000000, cust: "C000202", slip: "PS-2612-0117", step: "w" },
    { k: "매입", cd: "P-0211", desc: "디스플레이 테이블·월 프레임", spec: "W1800 · 6조", qty: 6, unit: "개", price: 50000000, cust: "C000203", slip: "", step: "w" },
    { k: "매입", cd: "P-0401", desc: "운영 스태프 4명 × 14일", spec: "", qty: null, unit: "", price: null, amt: 50000000, cust: "C000204", slip: "", step: "w" },
    { k: "매입", cd: "P-0411", desc: "설치·철수 운송", spec: "5톤 윙바디", qty: 2, unit: "회", price: 50000000, cust: "C000205", slip: "", step: "w" },
    { k: "매입", cd: "P-0501", desc: "일반관리비", spec: "", qty: null, unit: "", price: null, amt: 50000000, cust: "", slip: "", step: "m" },
    { k: "매입", cd: "P-0511", desc: "영업배상 보험", spec: "행사 기간", qty: 1, unit: "건", price: 50000000, cust: "", slip: "", step: "m" },
  ];

  /* 라인별 세부목록 (엑셀 업로드 결과 예시) — 양식 8열 중 순번 제외 [품명/내용, 규격, 수량, 단위, 단가, 금액, 비고]. 세부 합계 = 라인 공급가액 */
  const lineDetails = {
    "S-0201": { file: "한빛성수팝업_제작설치_세부.xlsx", by: "김민수", at: "2026.12.08 14:12",
      history: [{ file: "한빛성수팝업_제작설치_세부_초안.xlsx", by: "김민수", at: "2026.12.05 17:30", rows: 5, total: 41200000 }], rows: [
      ["그래픽 월 프레임 제작", "W12,000 × H3,000", 1, "식", 12800000, 12800000, "목공·도장 포함"],
      ["실사 출력·시공", "1,200 × 2,400mm", 36, "㎡", 95000, 3420000, ""],
      ["LED 사이니지", "55인치", 4, "대", 2450000, 9800000, "렌탈 2주"],
      ["디스플레이 테이블", "W1800", 6, "개", 1650000, 9900000, ""],
      ["조명 설치", "레일 조명", 1, "식", 4280000, 4280000, ""],
      ["설치·철수 인건비", "8명 × 2일", 16, "인일", 350000, 5600000, "야간 작업"],
      ["현장 소모품", "", 1, "식", 200000, 200000, ""],
    ] },
    "P-0211": { file: "한빛성수_목공집기_세부.xlsx", by: "김민수", at: "2026.12.09 10:40", history: [], rows: [
      ["테이블 상판", "W1800 · 오크 무늬목", 6, "개", 1900000, 11400000, ""],
      ["월 프레임", "H2400", 6, "개", 1800000, 10800000, ""],
      ["도장·마감", "", 1, "식", 2400000, 2400000, "운송 별도"],
    ] },
  };
  /* 업로드 미리보기 더미 (실제 파싱 대신) — 8번째 값은 검증 결과 */
  const detailPreview = [
    ["그래픽 월 프레임 제작", "W12,000 × H3,000", 1, "식", 12800000, 12800000, "목공·도장 포함", null],
    ["실사 출력·시공", "1,200 × 2,400mm", 40, "㎡", 95000, 3800000, "면적 변경", null],
    ["LED 사이니지", "55인치", 4, "대", 2450000, 9800000, "렌탈 2주", null],
    ["디스플레이 테이블", "W1800", "6개", "개", 1650000, null, "", "수량은 숫자만 입력 (\"6개\")"],
    ["조명 설치", "레일 조명", 1, "식", 4280000, 4280000, "", null],
    ["설치·철수 인건비", "8명 × 2일", 16, "", 350000, 5600000, "야간 작업", "단위 누락"],
    ["현장 소모품", "", 1, "식", 200000, 200000, "", null],
    ["포토존 소품", "아크릴 · 3종", 3, "개", 300000, 950000, "", "!금액이 수량 × 단가(900,000)와 다름 → 900,000으로 계산"],
  ];

  /* helpers */
  const d = (s) => new Date(s + "T00:00:00");
  const days = (a, b) => Math.round((d(b) - d(a)) / 86400000);
  const addDays = (s, n) => { const x = d(s); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const won = (n) => (n == null || n === "" ? "" : Math.round(n).toLocaleString("ko-KR"));
  const dot = (s) => s.replaceAll("-", ".");
  const closeDate = (p) => addDays(p.e, -CLOSE_DAYS);
  function deadline(p) {
    if (p.st === "검수완료") return { cls: "dd-done", label: "검수완료", left: null };
    const left = days(TODAY, closeDate(p));
    if (left < 0) return { cls: "dd-over", label: "D+" + -left + " 초과", left };
    if (left <= SOON_DAYS) return { cls: "dd-soon", label: "D-" + left + " 임박", left };
    return { cls: "dd-ok", label: "D-" + left, left };
  }
  const stCls = { 작성중: "st-draft", 담당완료: "st-wdone", 팀장완료: "st-mdone", 검수완료: "st-insp", 보완요청: "st-suppl" };
  const badgeSt = (s) => `<span class="badge ${stCls[s]}">${s}</span>`;
  const badgeTy = (t) => `<span class="badge ${t === "건축" ? "ty-arch" : t === "일반" ? "ty-gen" : "ty-com"}">${t}</span>`;
  const badgeDd = (p) => { const x = deadline(p); return `<span class="badge dd ${x.cls}">${x.label}</span>`; };
  const cust = (cd) => customers.find((c) => c.cd === cd) || { nm: "" };
  const biz = (no) => businesses.find((b) => b.no === no);
  const tbd = (t) => `<span class="tbd" title="추후 확정 항목 — 예시값">${t || "협의 중"}</span>`;

  /* 일반/건축 매출 구성 — 집계 기준(견적 범위·기간 기준)은 협의 중 */
  function mix(projs, onlyInsp) {
    const ps = projs.filter((p) => !onlyInsp || p.st === "검수완료");
    const gen = ps.filter((p) => p.type === "일반").reduce((a, p) => a + p.sales, 0);
    const arch = ps.filter((p) => p.type === "건축").reduce((a, p) => a + p.sales, 0);
    const total = gen + arch;
    return { gen, arch, total, ratio: total ? (arch / total) * 100 : 0, n: ps.length, nArch: ps.filter((p) => p.type === "건축").length };
  }
  const bizMix = (no, onlyInsp) => mix(projects.filter((p) => p.biz === no), onlyInsp);
  /* 기준일(확정)
     사업일자: 목록 검색은 사업 기간 겹침(사업 시작일 <= 검색 종료일 AND 사업 종료일 >= 검색 시작일).
              금액 집계는 완료일(사업 종료일)이 검색 기간 안인 사업만 전액 합산 — 완료 후 대금 수령 구조, 안분·중복 없음
     신고일자: 관리팀이 세금신고 후 입력하는 프로젝트(견적서)별 세금신고일자 taxDate — 미입력이면 제외 */
  const periods = {
    q4: { nm: "이번 분기", sub: "2026년 4분기", s: "2026-10-01", e: "2026-12-31" },
    q3: { nm: "직전 분기", sub: "2026년 3분기", s: "2026-07-01", e: "2026-09-30" },
    h1: { nm: "2026 상반기", sub: "2026.01 ~ 06", s: "2026-01-01", e: "2026-06-30" },
    y: { nm: "올해", sub: "2026년", s: "2026-01-01", e: "2026-12-31" },
  };
  const overlaps = (b, s, e) => b.s <= e && b.e >= s;
  const doneIn = (b, s, e) => b.e >= s && b.e <= e;
  const inRange = (s, e, basis = "biz") => basis === "tax"
    ? projects.filter((p) => p.taxDate && p.taxDate >= s && p.taxDate <= e)
    : projects.filter((p) => doneIn(biz(p.biz), s, e));
  const inPeriod = (k, basis = "biz") => inRange(periods[k].s, periods[k].e, basis);
  const fixed = (t) => `<span class="fixed" title="확정 사항">✓ ${t || "확정"}</span>`;
  const DONE_LABEL = { true: "완료건만", false: "진행 중 포함" };
  const pct = (r) => r.toFixed(1) + "%";
  function donut(ratio, size = 120, sub = "건축 비율") {
    const r = 42, c = 2 * Math.PI * r, a = (c * ratio) / 100;
    return `<svg class="donut" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${sub} ${pct(ratio)}">
      <circle cx="50" cy="50" r="${r}" fill="none" stroke="#e4e4e4" stroke-width="12"/>
      <circle cx="50" cy="50" r="${r}" fill="none" stroke="#0a0a0a" stroke-width="12" stroke-dasharray="${a} ${c - a}" transform="rotate(-90 50 50)"/>
      <text x="50" y="50" text-anchor="middle" font-size="17" font-weight="700" fill="#0a0a0a" font-family="Pretendard, sans-serif">${pct(ratio)}</text>
      <text x="50" y="64" text-anchor="middle" font-size="8.5" fill="#8a8a8a" font-family="Pretendard, sans-serif">${sub}</text></svg>`;
  }
  const ratioBar = (ratio, w = 90) => `<span class="ratio-bar" style="width:${w}px"><i style="width:${ratio}%"></i></span>`;

  return { TODAY, CLOSE_DAYS, SOON_DAYS, users, roleUser, roleName, empKind, staff, authHist, auditLogs, auditAct, taxInvoices, customers, businesses, projects, tree, items, item, quoteLines, lineDetails, detailPreview,
    days, addDays, won, dot, closeDate, deadline, stCls, badgeSt, badgeTy, badgeDd, cust, biz, tbd, mix, bizMix, periods, inPeriod, inRange, overlaps, doneIn, fixed, DONE_LABEL, pct, donut, ratioBar };
})();
