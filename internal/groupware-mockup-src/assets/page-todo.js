const ok = GWUI.shell("todo");
const G = GW, me = GWUI.me, role = GWUI.role(), qs = GWUI.qs;
let tab = qs.get("tab") === "personal" ? "personal" : "all";
let filter = "전체";

function items() {
  const all = G.todoList(role, me);
  if (tab === "personal") return all.filter((x) => x.cat === "개인");
  if (filter === "전체") return all;
  return all.filter((x) => x.cat === filter);
}

function render() {
  const all = G.todoList(role, me);
  const cats = ["전체", "결재", "견적", "일정", "공지", "리포트", "개인"];
  const list = items();
  document.getElementById("main").innerHTML = `<div class="crumb">그룹웨어 › To-Do</div>
  <div class="page-head"><div><h1>To-Do</h1><div class="desc">내가 처리할 업무를 모아 바로가기로 엽니다. 팀장 이하는 그룹웨어, 관리팀·임원의 금액 업무는 ERP(새 창)입니다.</div></div>
    <div class="actions"><span class="muted">총 ${all.length}건</span></div></div>
  <div class="panel" style="margin-bottom:14px"><div class="tabs">
    <button type="button" data-tab="all" class="${tab === "all" ? "on" : ""}">자동 수집 · 전체</button>
    <button type="button" data-tab="personal" class="${tab === "personal" ? "on" : ""}">개인 · 요청 할 일</button>
  </div></div>
  ${tab === "all" ? `<div class="filters"><span class="seg-tabs">${cats.map((c) => `<button type="button" data-filter="${c}" class="${filter === c ? "on" : ""}">${c}</button>`).join("")}</span></div>` : ""}
  <section class="panel"><div class="panel-head"><h2>${tab === "personal" ? "개인 · 요청 할 일" : "할 일 목록"} <small>${list.length}건</small></h2>
    ${role !== "external" ? "" : '<span class="muted">외부직원: 개인·요청 할 일만</span>'}</div>
    <ul class="list todo-list">${list.map((x) => `<li class="clickable" data-href="${x.href}" data-erp="${x.erp ? "1" : "0"}">
      <span class="chip">${x.cat}</span>
      <span class="t">${x.title}${x.erp ? ' <span class="badge kind-C">ERP</span>' : ""}<span class="path">${x.erp ? "새 창 · ERP" : "그룹웨어"} · 기한 ${G.dot(x.due)}</span></span>
      <span class="m">${x.erp ? "↗" : "→"}</span></li>`).join("") || '<li class="muted">처리할 할 일이 없습니다</li>'}</ul>
    <div class="panel-body" style="padding-top:0"><p class="hint">권한이 없는 화면의 업무는 수집하지 않습니다. PC 전용 화면은 휴대폰에서 열면 안내가 표시됩니다.</p></div>
  </section>`;
}

if (ok) {
  const main = document.getElementById("main");
  main.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab]");
    if (t) { tab = t.dataset.tab; filter = "전체"; return render(); }
    const f = e.target.closest("[data-filter]");
    if (f) { filter = f.dataset.filter; return render(); }
    const row = e.target.closest("[data-href]");
    if (!row) return;
    if (row.dataset.erp === "1") window.open(row.dataset.href, "_blank", "noopener");
    else location.href = row.dataset.href;
  });
  render();
}
