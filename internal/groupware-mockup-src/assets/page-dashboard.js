GWUI.shell("dashboard");
const G = GW, me = GWUI.me, role = GWUI.role();
const main = document.getElementById("main");

function externalHome() {
  const pjs = G.projects.filter(p => p.members.includes(me.id));
  return `<div class="crumb">그룹웨어 › 홈</div>
  <div class="page-head"><div><h1>안녕하세요, ${me.nm} 님</h1><div class="desc">외부직원(${me.org}) · 사번 <span class="mono">${me.id}</span> · 허용된 메뉴만 사용할 수 있습니다.</div></div></div>
  <div class="notice warn" style="margin-bottom:14px"><div><b>외부직원 메뉴 제한</b> — 전자결재·휴가·임직원 검색·메일·쪽지·게시판·조직도·ERP는 열리지 않습니다. To-Do에서 개인·요청 할 일을 처리하세요. 외주 작업은 <b>추후 메뉴(비활성)</b>입니다. ${GWUI.fixed()}</div></div>
  <div class="dash">
    <section class="panel span2"><div class="panel-head"><h2>To-Do <small>${G.todoList(role, me).length}건</small></h2><a class="btn sm primary" href="todo.html">전체 보기</a></div>
      <ul class="list">${G.todoList(role, me).slice(0, 5).map((x) => `<li><span class="chip">${x.cat}</span><span class="t">${x.erp ? `<a href="#" data-erp-href="${x.href}">${x.title}</a>` : `<a href="${x.href}">${x.title}</a>`}<span class="path">${G.md(x.due)}${x.erp ? " · ERP" : ""}</span></span></li>`).join("") || '<li class="muted">할 일 없음</li>'}</ul></section>
    <section class="panel"><div class="panel-head"><h2>내 정보</h2></div>
      <div class="panel-body" style="display:flex;gap:12px;align-items:center">${GWUI.avatar(me, 48)}<div><b>${me.nm}</b> <span class="badge kind-X">외부</span><div class="muted" style="font-size:12px">${me.email}</div><a class="btn sm" href="myinfo.html" style="margin-top:8px">내 정보 · 비밀번호 변경</a></div></div></section>
    <section class="panel span2"><div class="panel-head"><h2>참여 프로젝트 <small>프로젝트명·기간만</small></h2></div>
      <ul class="list">${pjs.map(p => `<li><span class="t"><b>${p.nm}</b></span><span class="m mono">${G.dot(p.s)} ~ ${G.dot(p.e)}</span></li>`).join("")}</ul></section>
    <section class="panel"><div class="panel-head"><h2>담당자 연락처</h2></div>
      <ul class="list">${[G.user("E20005"), G.user("E24002")].map(u => `<li>${GWUI.avatar(u, 28)}<span class="t">${u.nm} ${u.pos}<span class="path">${G.dept(u.dept).nm}</span></span><span class="m">${u.ext}</span></li>`).join("")}</ul></section>
  </div>`;
}

function home() {
  const waits = G.docs.filter(d => d.st === "진행" && d.line.some(l => l[1] === me.id && l[2] === "대기"));
  const mine = G.docs.filter(d => d.by === me.id && d.st === "진행");
  const tasks = G.tasks.filter(t => (t.w === me.id || t.sub.includes(me.id)) && t.st !== "완료");
  const today = G.sched.filter(s => s.uid === me.id && s.d === G.TODAY);
  const autoToday = G.projects.filter(p => p.members.includes(me.id) && p.s <= G.TODAY && p.e >= G.TODAY);
  const inbox = G.mails.filter(m => m.to.includes(me.id)).slice().sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 6);
  const unreadMail = G.mails.filter(m => m.to.includes(me.id) && !m.read[me.id]).length;
  const lateCnt = tasks.filter(G.late).length;
  const mailFrom = (m) => String(m.from).startsWith("ext:") ? (m.fromNm || m.from.slice(4)) : G.user(m.from).nm;
  const schedRows = [
    ...autoToday.map(p => `<li><span class="lock">🔒</span><span class="t">${p.nm}<span class="path">프로젝트 배정 · 자동 일정</span></span><span class="m">~${G.md(p.e)}</span></li>`),
    ...today.map(s => `<li><span class="m mono">${s.t || "종일"}</span><span class="t">${s.nm}${s.pub === false ? ' <span class="chip">비공개</span>' : ""}</span></li>`),
  ].join("") || '<li class="muted">오늘 일정 없음</li>';
  return `<div class="crumb">그룹웨어 › 홈</div>
  <div class="page-head"><div><h1>안녕하세요, ${me.nm} 님</h1><div class="desc">${G.dot(G.TODAY)} (${G.wk(G.TODAY)}) · ${G.dept(me.dept).nm} · ${G.kindName[me.kind]}${me.kind === "C" ? " — ERP 메뉴 없음, 프로젝트 금액 정보 숨김" : ""}</div></div>
    ${role !== "external" ? `<div class="actions dir-search-act"><div class="dir-search"><input class="inp" id="dashDirQ" placeholder="임직원 검색 — 이름 · 부서 · 직급 · 이메일" readonly></div></div>` : ""}</div>
  <div class="banner"><span class="tag">공지</span><span>2026 연말 연차 사용 촉진 안내 — 잔여 연차 사용 계획을 12.18까지 제출해 주세요</span><span class="dots">● ○ ○</span></div>
  <div class="dash home">
    <section class="panel"><div class="panel-head"><h2>내 기안 진행 <small>${mine.length}건${waits.length ? ` · 결재 대기 ${waits.length}` : ""}</small></h2><div class="actions"><a class="btn sm" href="approval.html">결재함</a><a class="btn sm primary" href="approval.html?mode=new">+ 기안 작성</a></div></div>
      <ul class="list">${mine.map(d => `<li><span class="doc-st 진행">진행</span><span class="t"><a href="approval.html?doc=${d.no}">${d.title}</a><span class="path">${G.user(d.by).nm} · ${G.docTypes.find(t => t.cd === d.type).nm}</span></span><span class="m">${d.at.slice(5, 10).replace("-", ".")}</span></li>`).join("") || '<li class="muted">진행 중인 기안 없음</li>'}</ul></section>
    <section class="panel"><div class="panel-head"><h2>내 작업 <small>${tasks.length}건${lateCnt ? ` · <span style="color:var(--over)">지연 ${lateCnt}</span>` : ""}</small></h2><a class="btn sm" href="schedule.html">일정관리</a></div>
      <ul class="list">${tasks.map(t => `<li><span class="tst ${G.late(t) ? "지연" : t.st}">${G.late(t) ? "지연" : t.st}</span><span class="t">${t.nm}<span class="path">${G.project(t.pj).nm} · ${t.prod}</span></span><span class="m">~${G.md(t.e)}</span></li>`).join("") || '<li class="muted">배정된 작업 없음</li>'}</ul></section>
    <section class="panel me-card"><div class="panel-head"><h2>내 정보</h2><a class="btn sm" href="myinfo.html">내 정보 · 스케줄</a></div>
      <div class="panel-body"><div class="me-sum">${GWUI.avatar(me, 48)}<div><div class="nm">${me.nm} <span class="badge kind-${me.kind}">${G.kindName[me.kind]}</span></div>
        <div class="muted">${G.dept(me.dept).nm} · ${me.pos}${me.duty && me.duty !== "-" ? " · " + me.duty : ""}</div><div class="muted mono">사번 ${me.id}</div></div></div>
        <div class="me-sched"><div class="me-sched-h">오늘 스케줄 <small>${G.md(G.TODAY)} (${G.wk(G.TODAY)})</small></div>
          <ul class="list">${schedRows}</ul></div></div></section>
    <section class="panel span2"><div class="panel-head"><h2>전사 공지 <small>고정 2 · 필독 미확인 1</small></h2><a class="btn sm" href="board.html">전체 보기</a></div>
      <ul class="list">${G.notices.slice(0, 6).map(n => `<li class="${n.must && n.id === 41 ? "unread" : ""}">${n.pin ? '<span class="pin">고정</span>' : ""}${n.must ? '<span class="must">필독</span>' : ""}<span class="t">${n.title}</span><span class="m">${G.md(n.at)}</span></li>`).join("")}</ul></section>
    <section class="panel mail-card"><div class="panel-head"><h2>나의 메일 <small>최신 ${inbox.length}건${unreadMail ? ` · 안 읽음 ${unreadMail}` : ""}</small></h2><a class="btn sm" href="mail.html">메일함</a></div>
      <ul class="list">${inbox.map(m => { const unread = !m.read[me.id]; return `<li class="${unread ? "unread" : "read"}"><span class="t">${unread ? '<span class="dot-new"></span>' : ""}${m.title}${(m.files || []).length ? " 📎" : ""}<span class="path">${mailFrom(m)}</span></span><span class="m">${unread ? "안 읽음" : "읽음"} · ${m.at.slice(5, 10).replace("-", ".")}</span></li>`; }).join("") || '<li class="muted">받은 메일 없음</li>'}</ul></section>
    <section class="panel span-all"><div class="panel-head"><h2>MIWS NEW <small>최근 게시</small></h2><a class="btn sm" href="board.html?tab=perf">갤러리</a></div>
      <div class="panel-body"><div class="gallery g4">${G.perf.slice(0, 4).map(p => `<div class="gcard"><div class="gimg g${p.tone}"><span class="cat">${p.cat}</span>${p.cust || ""}</div><div class="gbody"><b>${p.title}</b><div class="m">${G.dot(p.at)} · ${G.user(p.by).nm}</div></div></div>`).join("")}</div></div></section>
  </div>`;
}
main.innerHTML = role === "external" ? externalHome() : home();
const dq = document.getElementById("dashDirQ");
if (dq) dq.addEventListener("click", () => GWUI.openDirSearch(dq.value));
if (dq) dq.addEventListener("focus", () => GWUI.openDirSearch(dq.value));
main.addEventListener("click", (e) => {
  const a = e.target.closest("[data-erp-href]");
  if (!a) return;
  e.preventDefault();
  window.open(a.getAttribute("data-erp-href"), "_blank", "noopener");
});
