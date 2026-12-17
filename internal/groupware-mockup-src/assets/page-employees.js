const ok = GWUI.shell("employees");
const G = GW, qs = GWUI.qs;
let sel = G.users.some(u => u.id === qs.get("id")) ? qs.get("id") : (qs.get("new") ? null : "E25004");
let mode = qs.get("new") ? "new" : "edit";
let tab = ["info", "appt"].includes(qs.get("tab")) ? qs.get("tab") : "info";
let fKind = "전체", fSt = "재직·휴직";
let nf = { kind: "E", hire: "2026-12-14", dept: "D110" };
let appt = ["부서이동", "승진", "휴직", "복직", "퇴사"].includes(qs.get("appt")) ? qs.get("appt") : "휴직";

const POS = ["사원", "주임", "대리", "과장", "차장", "부장", "이사", "대표"];
const DUTY = ["팀원", "파트장", "팀장", "본부장", "대표"];
const ROLE = ["등록자", "팀장", "관리팀", "관리자"];
const stBadge = s => `<span class="badge ${s === "재직" ? "st-on" : s === "휴직" ? "st-leave" : "st-out"}">${s}</span>`;
function nextNo(kind, hire) {
  const yy = hire.slice(2, 4);
  const n = G.users.filter(u => u.id[0] === kind && u.id.slice(1, 3) === yy).map(u => +u.id.slice(3));
  return kind + yy + String((n.length ? Math.max(...n) : 0) + 1).padStart(3, "0");
}
const hist = {
  E25004: [["입사", "2025.02.03", "디자인2팀 · 사원 · 정직원"], ["부서이동", "2025.09.01", "디자인1팀 → 디자인2팀 (재배치)"]],
  C25001: [["입사", "2025.05.12", "공간연출팀 · 사원 · 계약직원"], ["승진", "2026.05.01", "사원 → 주임"], ["휴직", "2026.11.02", "개인 휴직 2026.11.02 ~ 2027.01.31 (연차 비례 감소, 관리팀 조정)"]],
  E21009: [["입사", "2021.05.03", "디자인2팀 · 사원"], ["승진", "2023.03.01", "사원 → 대리"], ["퇴사", "2026.10.31", "개인 사유 · 로그인 차단, 기록 보존"]],
};

function list() {
  const L = G.users.filter(u => (fKind === "전체" || G.kindName[u.kind] === fKind) && (fSt === "전체" || (fSt === "재직·휴직" ? u.st !== "퇴사" : u.st === fSt)));
  return `<section class="panel"><div class="panel-head"><h2>사원 목록 <small>${L.length}명</small></h2><span class="muted" style="font-size:11px">사번 = 사원종류(E·C·X) + 입사 연도 2자리 + 순번 3자리 ${GWUI.fixed()}</span></div>
    <div class="tbl-wrap"><table class="grid cardify"><thead><tr><th>사번</th><th>이름</th><th>사원종류</th><th>부서</th><th>직급</th><th>직책</th><th>입사일</th><th>역할</th><th>상태</th></tr></thead>
    <tbody>${L.map(u => `<tr class="clickable ${u.id === sel && mode === "edit" ? "sel-row" : ""}" data-id="${u.id}">
      <td data-label="사번" class="mono"><b>${u.id}</b></td><td data-label="이름"><span style="display:inline-flex;gap:8px;align-items:center">${GWUI.avatar(u, 24)}${u.nm}</span></td>
      <td data-label="사원종류"><span class="badge kind-${u.kind}">${G.kindName[u.kind]}</span></td><td data-label="부서">${u.kind === "X" ? `${G.dept(u.dept).nm}<span class="path">${u.org}</span>` : G.dept(u.dept).nm}</td>
      <td data-label="직급">${u.pos}</td><td data-label="직책">${u.duty === "팀장" || u.duty === "본부장" || u.duty === "대표" ? `<span class="badge lead">${u.duty}</span>` : u.duty}</td>
      <td data-label="입사일" class="mono">${G.dot(u.hire)}</td><td data-label="역할">${u.kind === "X" ? '<span class="muted">허용 메뉴만</span>' : u.role}</td><td data-label="상태">${stBadge(u.st)}</td></tr>`).join("")}</tbody></table></div></section>`;
}

function newForm() {
  const no = nextNo(nf.kind, nf.hire);
  return `<aside class="drawer"><div class="panel-head"><h2>사원 등록</h2><button class="close" data-close>×</button></div>
    <div class="panel-body"><div class="form-grid">
      <label>사원종류<span class="req">*</span></label><div class="radio-group">${["E", "C", "X"].map(k => `<label class="${nf.kind === k ? "on" : ""}"><input type="radio" name="kind" value="${k}" ${nf.kind === k ? "checked" : ""} data-kind>${G.kindName[k]}</label>`).join("")}</div>
      <label>입사일<span class="req">*</span></label><input class="inp mono" id="inpHire" value="${G.dot(nf.hire)}" placeholder="YYYY.MM.DD">
      <label>사번</label><div><input class="inp mono" value="${no}" readonly style="width:110px;font-weight:700"> <span class="muted">자동 채번 — 저장 시 확정</span>
        <div class="hint">${nf.kind}(사원종류) + ${nf.hire.slice(2, 4)}(입사 연도) + 순번 3자리 · 종류 변경 시 사번 유지 · 재입사는 새 사번</div></div>
      <label>이름<span class="req">*</span></label><input class="inp" value="정하람">
      <label>부서<span class="req">*</span></label><select class="sel">${G.depts.filter(d => d.lv === 3).map(d => `<option ${d.cd === nf.dept ? "selected" : ""}>${d.nm}</option>`).join("")}</select>
      ${nf.kind === "X" ? `<label>소속 회사</label><input class="inp" value="프리랜서 (일러스트)">` : `
      <label>직급<span class="req">*</span></label><div class="row"><select class="sel">${POS.map(p => `<option ${p === "사원" ? "selected" : ""}>${p}</option>`).join("")}</select><span class="muted">직책</span><select class="sel">${DUTY.map(p => `<option>${p}</option>`).join("")}</select></div>`}
      <label>역할</label><div>${nf.kind === "X" ? '<span class="muted">외부직원은 허용 메뉴만 (To-Do 추후 개발 · 외주 작업 비활성)</span>' : `<select class="sel" style="width:100%">${ROLE.map(r => `<option>${r}</option>`).join("")}</select>
        <div class="hint">${nf.kind === "C" ? "계약직원은 역할과 관계없이 <b>ERP 불가</b> — 그룹웨어만" : "정직원만 ERP 사용 (역할에 따라)"}</div>`}</div>
      <label>이메일<span class="req">*</span></label><input class="inp" value="${no.toLowerCase()}@miws.example">
      <label>휴대폰</label><input class="inp mono" value="—">
      <label>연차</label><div class="muted" style="font-size:12px">${nf.kind === "X" ? "발생하지 않음 · 휴가 메뉴 없음" : "입사일 기준 자동 발생 (1년 미만 월 1일)"}</div>
    </div>
    <div class="notice info" style="margin-top:14px"><div>저장하면 <b>임시 비밀번호</b>를 이메일로 보내고, 첫 로그인 때 비밀번호 변경을 강제합니다.</div></div></div>
    <div class="panel-foot"><button class="btn" data-close>취소</button><button class="btn primary" data-save>저장 · 임시 비밀번호 발송</button></div></aside>`;
}

function editForm() {
  const u = G.user(sel), h = hist[sel] || [["입사", G.dot(u.hire), `${G.dept(u.dept).nm} · ${u.pos}`]];
  const tabs = `<div class="tabs">${[["info", "기본 정보"], ["appt", "인사 발령"]].map(([k, t]) => `<button data-tab="${k}" class="${tab === k ? "on" : ""}">${t}</button>`).join("")}</div>`;
  const info = `<div class="panel-body"><div class="form-grid">
      <label>사번</label><div><input class="inp mono" value="${u.id}" readonly style="width:110px;font-weight:700"> <span class="badge kind-${u.kind}">${G.kindName[u.kind]}</span></div>
      <label>이름</label><input class="inp" value="${u.nm}">
      <label>사원종류</label><div><select class="sel" style="width:100%">${["E", "C", "X"].map(k => `<option ${k === u.kind ? "selected" : ""}>${G.kindName[k]}</option>`).join("")}</select><div class="hint">바꿔도 사번은 유지 · 바꾸면 세션을 끊어 권한을 다시 계산</div></div>
      <label>부서</label><select class="sel">${G.depts.filter(d => d.lv === 3).map(d => `<option ${d.cd === u.dept ? "selected" : ""}>${d.nm}</option>`).join("")}</select>
      <label>직급 · 직책</label><div class="row"><select class="sel">${POS.map(p => `<option ${p === u.pos ? "selected" : ""}>${p}</option>`).join("")}</select><select class="sel">${DUTY.map(p => `<option ${p === u.duty ? "selected" : ""}>${p}</option>`).join("")}</select></div>
      <label>역할</label><select class="sel">${ROLE.map(r => `<option ${r === u.role ? "selected" : ""}>${r}</option>`).join("")}</select>
      <label>입사일</label><input class="inp mono" value="${G.dot(u.hire)}">
      <label>이메일</label><input class="inp" value="${u.email}">
      <label>휴대폰</label><input class="inp mono" value="${u.phone}">
      <label>상태</label><div>${stBadge(u.st)} <span class="muted" style="font-size:11px">상태 변경은 인사 발령으로</span></div>
    </div></div>
    <div class="panel-foot"><button class="btn" data-reset>임시 비밀번호 재발송</button><button class="btn primary" data-save>저장</button></div>`;
  const extra = appt === "휴직" ? `<label>휴직 종류</label><select class="sel"><option>개인 휴직 (연차 비례 감소)</option><option>육아휴직 (출근 간주)</option><option>업무상 질병 (출근 간주)</option></select>
      <label>휴직 기간</label><div class="row"><input class="inp mono" value="2027.01.04"><span>~</span><input class="inp mono" value="2027.03.31"></div>`
    : appt === "부서이동" ? `<label>이동 부서</label><select class="sel">${G.depts.filter(d => d.lv === 3).map(d => `<option>${d.nm}</option>`).join("")}</select>`
    : appt === "승진" ? `<label>새 직급</label><select class="sel">${POS.map(p => `<option>${p}</option>`).join("")}</select>`
    : appt === "퇴사" ? `<label>퇴사 사유</label><input class="inp" value="개인 사유">` : `<label>복직일</label><input class="inp mono" value="2027.04.01">`;
  const ap = `<div class="panel-body"><div class="form-grid">
      <label>발령 구분</label><div class="seg-tabs" style="flex-wrap:wrap">${["부서이동", "승진", "휴직", "복직", "퇴사"].map(t => `<button data-appt="${t}" class="${appt === t ? "on" : ""}">${t}</button>`).join("")}</div>
      <label>발령일</label><div><input class="inp mono" value="2027.01.04" style="width:120px"> <span class="hint">미래 날짜는 예약 — 발령일 새벽에 반영</span></div>
      ${extra}
      <label>비고</label><input class="inp" placeholder="발령 사유·메모">
    </div>
    ${appt === "퇴사" ? `<div class="notice alert" style="margin-top:12px"><div><b>퇴사 처리</b> — 발령일부터 로그인 차단, 기록(견적·결재·휴가)은 보존합니다. 담당 중인 ERP 프로젝트가 있으면 담당자 변경을 먼저 요구합니다. 재입사 시 새 사번 발급.</div></div>` : ""}
    ${appt === "휴직" ? `<div class="notice warn" style="margin-top:12px"><div>법정 휴직(육아·출산·업무상 질병)은 <b>출근 간주</b>, 개인 휴직은 <b>기간 비례로 연차 감소</b> — 1차는 관리팀이 조정 발생으로 입력 ${GWUI.fixed()}</div></div>` : ""}
    <div style="margin-top:12px;text-align:right"><button class="btn primary" data-appt-save>발령 등록</button></div>
    <h3 class="sec-h">발령 이력</h3><ul class="hist" style="margin-top:8px">${h.slice().reverse().map(x => `<li class="${x[0] === "퇴사" ? "red" : ""}"><b>${x[0]}</b> · ${x[2]}<div class="when">${x[1]}</div></li>`).join("")}</ul></div>`;
  return `<aside class="drawer"><div class="panel-head"><h2>${u.nm} <span style="font-weight:500;color:#bbb;font-size:12px">${u.id}</span></h2><button class="close" data-close>×</button></div>${tabs}${tab === "info" ? info : ap}</aside>`;
}

function render() {
  const open = mode === "new" || sel;
  document.getElementById("main").innerHTML = `
  <div class="crumb">그룹웨어 › 관리 › 사원 관리</div>
  <div class="page-head"><div><h1>사원 관리</h1><div class="desc">사원 등록·수정·인사 발령(부서이동·승진·휴직·복직·퇴사). 관리팀·관리자 전용.</div></div>
    <div class="actions"><button class="btn">엑셀 다운로드</button><button class="btn primary" data-new>+ 사원 등록</button></div></div>
  <div class="filters">
    <label>사원종류 <span class="seg-tabs">${["전체", "정직원", "계약직원", "외부직원"].map(t => `<button data-fkind="${t}" class="${fKind === t ? "on" : ""}">${t}</button>`).join("")}</span></label>
    <label>상태 <span class="seg-tabs">${["재직·휴직", "재직", "휴직", "퇴사", "전체"].map(t => `<button data-fst="${t}" class="${fSt === t ? "on" : ""}">${t}</button>`).join("")}</span></label>
    <label class="grow">검색 <input class="inp" placeholder="이름 · 사번 · 이메일" style="width:100%;max-width:240px"></label>
  </div>
  <div class="${open ? "split wide" : ""}">${list()}${mode === "new" ? newForm() : sel ? editForm() : ""}</div>`;
}

if (ok) {
  const main = document.getElementById("main");
  main.addEventListener("click", e => {
    const t = e.target, c = s => t.closest(s);
    if (c("tr[data-id]")) { sel = c("tr[data-id]").dataset.id; mode = "edit"; tab = "info"; return render(); }
    if (c("[data-new]")) { mode = "new"; sel = null; return render(); }
    if (c("[data-close]")) { mode = "edit"; sel = null; return render(); }
    if (c("[data-tab]")) { tab = c("[data-tab]").dataset.tab; return render(); }
    if (c("[data-appt]")) { appt = c("[data-appt]").dataset.appt; return render(); }
    if (c("[data-fkind]")) { fKind = c("[data-fkind]").dataset.fkind; return render(); }
    if (c("[data-fst]")) { fSt = c("[data-fst]").dataset.fst; return render(); }
    if (c("[data-save]")) return GWUI.toast(mode === "new" ? `${nextNo(nf.kind, nf.hire)} 등록 — 임시 비밀번호를 이메일로 보냈습니다 (시안)` : "저장했습니다 (시안)");
    if (c("[data-reset]")) return GWUI.toast("임시 비밀번호를 다시 보냈습니다 (시안)");
    if (c("[data-appt-save]")) return GWUI.toast(`${appt} 발령을 등록했습니다 — 발령일에 반영 (시안)`);
  });
  main.addEventListener("change", e => {
    if (e.target.matches("[data-kind]")) { nf.kind = e.target.value; render(); }
    if (e.target.id === "inpHire") { const v = e.target.value.trim().replaceAll(".", "-"); if (/^\d{4}-\d{2}-\d{2}$/.test(v)) { nf.hire = v; render(); } }
  });
  render();
}
