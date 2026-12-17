const ok = GWUI.shell("directory");
const G = GW, me = GWUI.me, qs = GWUI.qs;
let sel = G.users.some(u => u.id === qs.get("id")) ? qs.get("id") : null;
if (!sel) { location.replace("dashboard.html?search=1"); }
else {
let smode = ["day", "week", "month"].includes(qs.get("sched")) ? qs.get("sched") : "week";
let compose = qs.get("msg") === "1";
let q = "", fDept = "전체", showExt = qs.get("ext") === "1";

const pjOf = u => G.projects.filter(p => p.members.includes(u.id) && p.e >= G.TODAY);
function card(u) {
  const ext = u.kind === "X";
  return `<div class="ecard ${ext ? "ext" : ""} ${u.id === sel ? "on" : ""}" data-id="${u.id}">
    <div class="hd">${GWUI.avatar(u, 48)}<div><div class="nm">${u.nm} ${ext ? '<span class="badge kind-X">외부</span>' : `<span class="muted" style="font-weight:500;font-size:12px">${u.pos}</span>`}${u.duty === "팀장" || u.duty === "본부장" ? `<span class="badge lead">${u.duty}</span>` : ""}${u.kind === "C" ? '<span class="badge kind-C">계약</span>' : ""}</div>
      <div class="sub">${G.dept(u.dept).nm}${ext ? " · " + u.org : ""}</div></div></div>
    <dl>${ext ? "" : `<dt>휴대폰</dt><dd>${u.priv.phone ? '<i class="priv">비공개 · 내선 ' + u.ext + "</i>" : u.phone}</dd><dt>내선</dt><dd>${u.ext}</dd>`}
      <dt>이메일</dt><dd>${u.email}</dd>${ext ? "" : `<dt>생일</dt><dd>${u.priv.bday ? '<i class="priv">비공개</i>' : u.bday.replace("-", "월 ") + "일"}${u.bday === G.TODAY.slice(5) ? " 🎂" : ""}</dd>`}
      <dt>프로젝트</dt><dd class="pj">${pjOf(u).map(p => `<span class="chip">${p.nm}</span>`).join("") || '<span class="muted">-</span>'}</dd></dl>
    <div class="acts">${ext
      ? `<a class="btn sm" href="mail.html?compose=1&email=${encodeURIComponent(u.email)}&name=${encodeURIComponent(u.nm)}">✉ 메일</a><span class="muted" style="font-size:11px">스케줄·쪽지 대상 아님</span>`
      : `<a class="btn sm" href="mail.html?compose=1&to=${u.id}">✉ 메일</a><button class="btn sm" data-msg="${u.id}">💬 쪽지</button><button class="btn sm" data-sch="${u.id}">스케줄</button>`}</div></div>`;
}
function detail() {
  const u = G.user(sel);
  const ext = u.kind === "X";
  return `<aside class="drawer dir-detail"><div class="panel-head"><h2>${u.nm} ${u.pos}</h2><button class="close" data-close>×</button></div>
    <div class="panel-body"><div style="display:flex;gap:14px;align-items:center">${GWUI.avatar(u, 64)}<div><div style="font-size:16px;font-weight:700">${u.nm} <span class="muted" style="font-size:12px;font-weight:500">${u.pos} · ${u.duty}</span></div>
      <div class="muted" style="font-size:12px">${G.dept(u.dept).nm} · ${u.email}</div><div class="muted" style="font-size:12px">${u.priv.phone ? "휴대폰 비공개" : u.phone} · 내선 ${u.ext}</div></div></div>
    ${compose ? `<div class="compose"><div class="k">쪽지 보내기 → <b>${u.nm}</b></div><input class="inp" placeholder="제목" value="자료 요청드립니다" style="width:100%"><textarea class="inp" rows="3" style="width:100%;margin-top:6px">가이드북 목차안 공유 부탁드립니다.</textarea>
      <div style="display:flex;gap:6px;justify-content:flex-end;margin-top:6px"><button class="btn sm" data-msg-cancel>취소</button><button class="btn sm primary" data-send>보내기</button></div></div>`
      : `<div style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap">
          <a class="btn sm primary" href="${ext ? `mail.html?compose=1&email=${encodeURIComponent(u.email)}&name=${encodeURIComponent(u.nm)}` : `mail.html?compose=1&to=${u.id}`}">✉ 메일 보내기</a>
          ${ext ? "" : `<button class="btn sm" data-msg="${u.id}">💬 쪽지 보내기</button><a class="btn sm" href="messages.html?to=${u.id}">쪽지함에서 여러 명에게</a>`}
        </div>`}
    <div class="sch-head"><h3 class="sec-h" style="margin:0">스케줄</h3><span class="seg-tabs">${[["day", "당일"], ["week", "주간"], ["month", "월간"]].map(([k, t]) => `<button data-smode="${k}" class="${smode === k ? "on" : ""}">${t}</button>`).join("")}</span></div>
    ${GWUI.schedView(u.id, false, smode)}
    <div class="hint" style="margin-top:8px">🔒 자동 일정(프로젝트 배정·작업 마감·휴가)은 수정 불가 · 비공개 일정은 "개인 일정"과 시간만 · 휴가는 사유 없이 "휴가"</div></div></aside>`;
}
function render() {
  const L = G.users.filter(u => u.st !== "퇴사" && (showExt || u.kind !== "X") && (fDept === "전체" || G.dept(u.dept).nm === fDept) && (!q || (u.nm + u.email + G.dept(u.dept).nm + u.pos).includes(q)));
  document.getElementById("main").innerHTML = `<div class="crumb">그룹웨어 › 임직원 검색</div>
  <div class="page-head"><div><h1>임직원 검색</h1><div class="desc">사진·이름·직급·연락처·이메일·생일·수행 중인 프로젝트 · 메일·쪽지·스케줄 바로가기</div></div></div>
  <div class="filters">
    <label class="grow">검색 <input class="inp" id="inpQ" value="${GWUI.esc(q)}" placeholder="이름 · 부서 · 직급 · 이메일" style="width:100%;max-width:280px"></label>
    <label>부서 <select class="sel" id="selDept" style="width:130px"><option>전체</option>${G.depts.filter(d => d.lv === 3).map(d => `<option ${d.nm === fDept ? "selected" : ""}>${d.nm}</option>`).join("")}</select></label>
    <label><input type="checkbox" id="chkExt" ${showExt ? "checked" : ""} style="accent-color:var(--ink)"> 외부직원 포함</label>
    <span class="muted" style="font-size:11px">표시 항목은 설정으로 추가 가능 ${GWUI.tbd("EMP_CARD_ITEM")}</span></div>
  <div class="${sel ? "split wide" : ""}"><div><div class="muted" style="font-size:12px;margin-bottom:8px">${L.length}명</div><div class="cards">${L.map(card).join("")}</div></div>${sel ? detail() : ""}</div>`;
}
if (ok) {
  const main = document.getElementById("main");
  main.addEventListener("click", e => {
    const c = s => e.target.closest(s);
    if (c("[data-msg]")) { sel = c("[data-msg]").dataset.msg; compose = true; return render(); }
    if (c("[data-sch]")) { sel = c("[data-sch]").dataset.sch; compose = false; return render(); }
    if (c("[data-close]")) { location.href = "dashboard.html"; return; }
    if (c("[data-smode]")) { smode = c("[data-smode]").dataset.smode; return render(); }
    if (c("[data-msg-cancel]")) { compose = false; return render(); }
    if (c("[data-send]")) { compose = false; render(); return GWUI.toast("쪽지를 보냈습니다 — 상대 상단 알림에 표시 (시안)"); }
    const cd = c(".ecard[data-id]"); if (cd && G.user(cd.dataset.id).kind !== "X") { sel = cd.dataset.id; compose = false; return render(); }
  });
  main.addEventListener("change", e => {
    if (e.target.id === "inpQ") { q = e.target.value.trim(); render(); }
    if (e.target.id === "selDept") { fDept = e.target.value; render(); }
    if (e.target.id === "chkExt") { showExt = e.target.checked; render(); }
  });
  render();
}
}
