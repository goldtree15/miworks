const ok = GWUI.shell("assets");
const G = GW;
let tab = ["ledger", "lend", "license"].includes(GWUI.qs.get("tab")) ? GWUI.qs.get("tab") : "ledger";
let sel = GWUI.qs.get("no") || null;

const stBadge = (s) => {
  const cls = { "보관": "st-on", "지급": "lead", "대여중": "st-leave", "수리중": "st-leave", "폐기": "st-out", "분실": "st-out", "예약": "lead", "반납완료": "st-out" }[s] || "";
  return `<span class="badge ${cls}">${s}</span>`;
};

function ledger() {
  const L = G.assets || [];
  const cur = L.find((a) => a.no === sel) || L[0];
  if (!sel && cur) sel = cur.no;
  return `<div class="split wide">
    <section class="panel"><div class="panel-head"><h2>자산 대장 <small>${L.length}건</small></h2>
      <button type="button" class="btn sm primary" data-toast="자산 등록 화면은 시안입니다">+ 등록</button></div>
      <div class="tbl-wrap"><table class="grid cardify"><thead><tr><th>자산번호</th><th>유형</th><th>명칭</th><th>상태</th><th>위치·사용자</th><th>구입일</th></tr></thead>
      <tbody>${L.map((a) => {
        const t = (G.assetTypes || []).find((x) => x.cd === a.type);
        const u = a.user ? G.user(a.user) : null;
        return `<tr class="clickable ${a.no === sel ? "sel-row" : ""}" data-no="${a.no}">
          <td data-label="자산번호" class="mono"><b>${a.no}</b></td>
          <td data-label="유형">${t ? t.nm : a.type}</td>
          <td data-label="명칭">${GWUI.esc(a.nm)}</td>
          <td data-label="상태">${stBadge(a.st)}</td>
          <td data-label="위치">${GWUI.esc(a.loc)}${u ? `<span class="path">${u.nm}</span>` : ""}</td>
          <td data-label="구입일" class="mono">${G.dot(a.buy)}</td></tr>`;
      }).join("")}</tbody></table></div>
      <div class="panel-body"><p class="hint">자산번호 = 유형 접두어 + 연도 2자리 + 순번 3자리 (예 NB26001) · 구입가·시리얼은 SAMPLE 마스킹 ${GWUI.fixed()}</p></div>
    </section>
    ${cur ? detail(cur) : ""}
  </div>`;
}

function detail(a) {
  const t = (G.assetTypes || []).find((x) => x.cd === a.type);
  const u = a.user ? G.user(a.user) : null;
  return `<aside class="drawer"><div class="panel-head"><h2>${a.no}</h2><button type="button" class="close" data-clear>×</button></div>
    <div class="panel-body"><div class="form-grid">
      <label>명칭</label><div><b>${GWUI.esc(a.nm)}</b></div>
      <label>유형</label><div>${t ? t.nm : a.type}</div>
      <label>시리얼</label><div class="mono">${GWUI.esc(a.serial)}</div>
      <label>구입일·가</label><div class="mono">${G.dot(a.buy)} · ${GWUI.esc(a.price)} <span class="muted">(관리팀)</span></div>
      <label>구입처</label><div>${GWUI.esc(a.vendor)}</div>
      <label>보증 만료</label><div class="mono">${G.dot(a.warranty)}</div>
      <label>상태</label><div>${stBadge(a.st)}</div>
      <label>위치</label><div>${GWUI.esc(a.loc)}</div>
      <label>사용자</label><div>${u ? u.nm + " · " + G.dept(u.dept).nm : '<span class="muted">—</span>'}</div>
      ${a.seats != null ? `<label>좌석</label><div>${a.used}/${a.seats}</div>` : ""}
    </div>
    <div class="notice warn" style="margin-top:12px"><div>자산 위치에 집 주소는 넣지 않습니다. 시리얼·구입가는 시안 마스킹입니다.</div></div>
    </div>
    <div class="panel-foot"><button type="button" class="btn" data-toast="지급·회수 시안">지급/회수</button><button type="button" class="btn primary" data-toast="저장 시안">저장</button></div></aside>`;
}

function lend() {
  const L = G.assetLends || [];
  return `<section class="panel"><div class="panel-head"><h2>공용 장비 대여</h2>
    <button type="button" class="btn sm primary" data-toast="대여 예약 시안">+ 예약</button></div>
    <div class="tbl-wrap"><table class="grid cardify"><thead><tr><th>자산</th><th>대여자</th><th>기간</th><th>상태</th><th>비고</th></tr></thead>
    <tbody>${L.map((r) => {
      const u = G.user(r.by);
      return `<tr>
        <td data-label="자산"><b class="mono">${r.no}</b><span class="path">${GWUI.esc(r.nm)}</span></td>
        <td data-label="대여자">${u ? u.nm : r.by}</td>
        <td data-label="기간" class="mono">${G.dot(r.from)} ~ ${G.dot(r.to)}</td>
        <td data-label="상태">${stBadge(r.st)}</td>
        <td data-label="비고">${GWUI.esc(r.note || "")}</td></tr>`;
    }).join("")}</tbody></table></div>
    <div class="panel-body"><p class="hint">승인 없이 예약 확정(기간 겹치면 불가) · 수령·반납은 관리팀 확인 · 연체 알림 ${GWUI.fixed()}</p></div>
  </section>`;
}

function license() {
  const L = G.licenses || [];
  return `<section class="panel"><div class="panel-head"><h2>라이선스</h2></div>
    <div class="tbl-wrap"><table class="grid cardify"><thead><tr><th>자산번호</th><th>명칭</th><th>좌석</th><th>만료</th><th>알림</th><th>배정</th></tr></thead>
    <tbody>${L.map((r) => `<tr>
      <td data-label="자산번호" class="mono"><b>${r.no}</b></td>
      <td data-label="명칭">${GWUI.esc(r.nm)}</td>
      <td data-label="좌석">${r.used}/${r.seats}</td>
      <td data-label="만료" class="mono">${G.dot(r.expire)}</td>
      <td data-label="알림"><span class="badge ${r.alert === "7일" ? "st-leave" : "lead"}">${r.alert} 전</span></td>
      <td data-label="배정">${(r.users || []).slice(0, 4).map((id) => G.user(id).nm).join(", ")}${(r.users || []).length > 4 ? " 외 " + ((r.users || []).length - 4) : ""}</td>
    </tr>`).join("")}</tbody></table></div>
    <div class="panel-body"><p class="hint">구독 1건 = 자산 1건 · 좌석 배정·회수 · 만료 30일·7일 전 관리팀 알림 · 비밀번호·전체 키는 저장하지 않음 ${GWUI.fixed()}</p></div>
  </section>`;
}

function render() {
  document.getElementById("main").innerHTML = `<div class="crumb">그룹웨어 › 자산 관리</div>
  <div class="page-head"><div><h1>자산 관리</h1><div class="desc">자산 대장 · 공용 장비 대여 · 소프트웨어 라이선스 (관리팀 · PC 전용)</div></div>
    <div class="actions"><button type="button" class="btn sm" data-toast="등록 대기(품의 연계) 시안">등록 대기 0</button></div></div>
  <div class="tabs">${[["ledger", "자산 대장"], ["lend", "대여"], ["license", "라이선스"]].map(([k, t]) => `<button type="button" data-tab="${k}" class="${tab === k ? "on" : ""}">${t}</button>`).join("")}</div>
  ${tab === "ledger" ? ledger() : tab === "lend" ? lend() : license()}`;
}

if (ok) {
  const main = document.getElementById("main");
  main.addEventListener("click", (e) => {
    const c = (s) => e.target.closest(s);
    if (c("[data-tab]")) { tab = c("[data-tab]").dataset.tab; return render(); }
    if (c("[data-no]")) { sel = c("[data-no]").dataset.no; return render(); }
    if (c("[data-clear]")) { sel = null; return render(); }
    if (c("[data-toast]")) return GWUI.toast(c("[data-toast]").dataset.toast);
  });
  render();
}
