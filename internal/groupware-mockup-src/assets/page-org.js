const ok = GWUI.shell("org");
const G = GW, role = GWUI.role(), qs = GWUI.qs;
let cur = G.depts.some(d => d.cd === qs.get("dept")) ? qs.get("dept") : "D110";
let showExt = false;
const admin = role === "admin";
const members = cd => G.users.filter(u => u.dept === cd && u.st !== "퇴사" && (showExt || u.kind !== "X"));
const allUnder = cd => [cd, ...G.depts.filter(d => d.up === cd).flatMap(d => allUnder(d.cd))];

function tree() {
  const node = d => `<div class="node l${d.lv} ${d.cd === cur ? "on" : ""}" data-dept="${d.cd}"><span class="tw">${G.depts.some(x => x.up === d.cd) ? "▾" : ""}</span>${d.nm}<span class="cnt muted">${allUnder(d.cd).reduce((a, c) => a + members(c).length, 0)}</span></div>` + G.depts.filter(x => x.up === d.cd).map(node).join("");
  return `<section class="panel"><div class="panel-head"><h2>부서 트리</h2>${admin ? '<button class="btn sm" data-edit="add">+ 부서</button>' : ""}</div><div class="tree">${node(G.depts[0])}</div>
    <div class="panel-body" style="border-top:1px solid var(--line);padding:10px 14px"><label style="font-size:12px"><input type="checkbox" id="chkExt" ${showExt ? "checked" : ""} style="accent-color:var(--ink)"> 외부직원 표시 <span class="muted">(기본 숨김)</span></label></div></section>`;
}
function chart() {
  const top = G.depts[0], l2 = G.depts.filter(d => d.up === top.cd);
  const nd = (d, cls = "") => { const L = d.leader ? G.user(d.leader) : null; return `<div class="onode ${cls} ${d.cd === cur ? "on" : ""}" data-dept="${d.cd}"><b>${d.nm}</b><small>${L ? L.nm + " " + L.duty : "부서장 공석"} · ${members(d.cd).length}명</small></div>`; };
  return `<div class="orgchart">${nd(top, "top")}<div class="ovl"></div><div class="orow">${l2.map(d => `<div class="ocol">${nd(d)}${G.depts.some(x => x.up === d.cd) ? `<div class="ovl"></div><div class="orow">${G.depts.filter(x => x.up === d.cd).map(x => `<div class="ocol">${nd(x)}</div>`).join("")}</div>` : ""}</div>`).join("")}</div></div>`;
}
function detail() {
  const d = G.dept(cur), L = d.leader ? G.user(d.leader) : null, M = members(cur);
  return `<section class="panel"><div class="panel-head"><h2>${d.nm} <small>${d.up ? G.dept(d.up).nm + " 하위" : "최상위"} · ${d.lv}단계${d.mgmt ? " · 관리팀 구분" : ""}</small></h2>
      ${admin ? `<div class="actions"><button class="btn sm" data-edit="leader">부서장 지정</button><button class="btn sm" data-edit="move">부서이동 발령</button><button class="btn sm" data-edit="merge">통합</button><button class="btn sm danger" data-edit="close">폐지</button></div>` : '<span class="muted" style="font-size:11px">조회 전용 — 편집은 관리팀·관리자</span>'}</div>
    <div class="panel-body"><div class="kv" style="margin-bottom:14px"><div>부서장</div><div>${L ? `<b>${L.nm}</b> ${L.pos} <span class="badge lead">${L.duty}</span> <span class="muted" style="font-size:11.5px">결재선 '소속 팀장'·견적 관리담당 기준</span>` : '<span class="muted">공석 — 결재선은 상위 부서장으로 올라감</span>'}</div>
      <div>사용 기간</div><div class="mono">2019.01.01 ~ <span class="muted">(사용 중)</span></div></div>
      <div class="cards">${M.map(u => `<div class="ecard ${u.kind === "X" ? "ext" : ""}"><div class="hd">${GWUI.avatar(u, 40)}<div><div class="nm">${u.nm} ${u.id === d.leader ? '<span class="badge lead">부서장</span>' : ""}${u.kind === "X" ? '<span class="badge kind-X">외부</span>' : u.kind === "C" ? '<span class="badge kind-C">계약</span>' : ""}</div><div class="sub">${u.kind === "X" ? u.org : u.pos + " · " + u.duty}${u.st === "휴직" ? " · 휴직" : ""}</div></div></div>
        <dl><dt>이메일</dt><dd>${u.email}</dd>${u.kind === "X" ? "" : `<dt>내선</dt><dd>${u.ext}</dd>`}</dl>
        ${u.kind === "X"
          ? `<div class="acts"><a class="btn sm" href="mail.html?compose=1&email=${encodeURIComponent(u.email)}&name=${encodeURIComponent(u.nm)}">✉ 메일</a></div>`
          : `<div class="acts"><a class="btn sm" href="mail.html?compose=1&to=${u.id}">✉ 메일</a><a class="btn sm" href="directory.html?id=${u.id}&msg=1">💬 쪽지</a><a class="btn sm" href="directory.html?id=${u.id}">스케줄</a></div>`}</div>`).join("") || '<div class="muted">소속 인원 없음 (하위 부서 확인)</div>'}</div></div></section>`;
}
function render() {
  document.getElementById("main").innerHTML = `<div class="crumb">그룹웨어 › 조직도</div>
  <div class="page-head"><div><h1>조직도${admin ? " · 조직관리" : ""}</h1><div class="desc">부서 트리(최대 3단계) · 부서장 · 인원 카드 — 겸직 불허(1인 1부서), 부서 이동은 인사 발령으로</div></div>
    ${admin ? `<div class="actions"><button class="btn" data-edit="codes">직급·직책 코드</button><button class="btn" data-edit="hist">변경 이력</button></div>` : ""}</div>
  <section class="panel" style="margin-bottom:14px"><div class="panel-head"><h2>조직도</h2><span class="muted" style="font-size:11px">상자를 누르면 아래에 부서 상세</span></div>${chart()}</section>
  <div class="grid-3-2" style="grid-template-columns:260px minmax(0,1fr)">${tree()}${detail()}</div>`;
}
if (ok) {
  const main = document.getElementById("main");
  main.addEventListener("click", e => {
    const c = s => e.target.closest(s);
    if (c("[data-dept]")) { cur = c("[data-dept]").dataset.dept; return render(); }
    if (c("[data-edit]")) return GWUI.toast({ add: "부서 등록 — 상위부서·정렬·시작일 (시안)", leader: "부서장 지정 — 직책 '팀장' 자동 제안 (시안)", move: "부서이동 발령 — 사원 관리의 인사 발령으로 기록 (시안)", merge: "통합 — 흡수 부서 지정 시 소속 인원 일괄 부서이동 발령 (시안)", close: "폐지 — 소속 인원·하위 부서가 없을 때만 가능합니다", codes: "직급(POSITION)·직책(DUTY) 코드 관리 (시안)", hist: "부서 변경 이력 (시안)" }[c("[data-edit]").dataset.edit]);
  });
  main.addEventListener("change", e => { if (e.target.id === "chkExt") { showExt = e.target.checked; render(); } });
  render();
}
