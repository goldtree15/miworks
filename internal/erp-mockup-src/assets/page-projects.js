(function () {
  if (!window.BizCtx) return;
  const E = ERP, C = BizCtx, role = C.role;
  let drawer = C.qs.get("new") === "1";
  const f = { biz: "B2026-0007", nm: "한빛 연말 VIP 초청 행사", type: "일반", s: "2026-12-01", e: "2027-01-15", w: "kms", m: "ljh" };
  const wc = C.writeClass ? ` ${C.writeClass}` : "";

  function check() {
    const b = E.biz(f.biz);
    if (!f.s || !f.e) return { ok: false, msg: "예정 기간을 입력하세요." };
    if (f.s > f.e) return { ok: false, msg: "시작예정일이 종료예정일보다 늦습니다." };
    if (f.s < b.s) return { ok: false, msg: `시작예정일이 사업 시작일(${E.dot(b.s)})보다 빠릅니다.` };
    if (f.e > b.e) return { ok: false, msg: `종료예정일이 사업 종료일(${E.dot(b.e)})을 넘습니다. 사업 기간 안으로 입력하세요.` };
    return { ok: true, msg: `사업 기간(${E.dot(b.s)} ~ ${E.dot(b.e)}) 안에 있습니다.` };
  }

  function bar() {
    const b = E.biz(f.biz), total = E.days(b.s, b.e) || 1;
    const pos = (x) => Math.max(-4, Math.min(104, E.days(b.s, x) / total * 100));
    const l = pos(f.s), r = pos(f.e), c = check();
    return `<div style="position:relative;height:40px;margin-top:6px">
    <div style="position:absolute;left:0;right:0;top:22px;height:10px;background:#eee;border-radius:5px"></div>
    <div style="position:absolute;left:${l}%;width:${Math.max(1, r - l)}%;top:22px;height:10px;border-radius:5px;background:${c.ok ? "var(--ink)" : "var(--over)"};opacity:.85"></div>
    <div style="position:absolute;left:0;top:-2px;font-size:10.5px" class="muted">사업 시작 ${E.dot(b.s)}</div>
    <div style="position:absolute;right:0;top:-2px;font-size:10.5px" class="muted">사업 종료 ${E.dot(b.e)}</div>
  </div>`;
  }

  function formHtml() {
    const c = check(), b = E.biz(f.biz);
    const ws = Object.values(E.users).filter((u) => u.role === "writer"), ms = Object.values(E.users).filter((u) => u.role === "manager");
    return `<aside class="drawer">
    <div class="panel-head"><h2>프로젝트 등록</h2><button type="button" class="close" data-close-drawer>×</button></div>
    <div class="panel-body">
      <div class="form-grid">
        <label>사업<span class="req">*</span></label>
        <select class="sel" data-f="biz">${E.businesses.map((x) => `<option value="${x.no}" ${x.no === f.biz ? "selected" : ""}>${x.no} · ${x.nm}</option>`).join("")}</select>
        <label>대상회사</label><input class="inp" value="${E.cust(b.cust).nm}" readonly>
        <label>프로젝트 번호</label><div><input class="inp mono" value="P2026-0028" readonly style="width:140px"> ${E.tbd("번호 체계 협의 중")}</div>
        <label>프로젝트명<span class="req">*</span></label><input class="inp" data-f="nm" value="${f.nm}">
        <label>분류<span class="req">*</span></label>
        <div><div class="radio-group">${["일반", "건축"].map((t) => `<label class="${f.type === t ? "on" : ""}"><input type="radio" name="ty" data-type="${t}" ${f.type === t ? "checked" : ""}>${t}</label>`).join("")}</div>
          <div class="hint">세금신고 분류 기준. 저장 후 관리팀은 변경할 수 없습니다.</div></div>
        <label style="align-self:start;padding-top:6px">예정 기간<span class="req">*</span></label>
        <div><div class="row"><input class="inp mono ${c.ok ? "okb" : "err"}" data-f="s" value="${E.dot(f.s)}" placeholder="YYYY.MM.DD"> ~ <input class="inp mono ${c.ok ? "okb" : "err"}" data-f="e" value="${E.dot(f.e)}" placeholder="YYYY.MM.DD"></div>
          ${bar()}
          <div class="hint ${c.ok ? "ok" : "err"}">${c.ok ? "✓" : "⚠"} ${c.msg}</div>
          <div class="hint">마감일(검수완료 기한): ${f.e ? E.dot(E.addDays(f.e, -E.CLOSE_DAYS)) : "-"} ${E.tbd("종료예정일 −" + E.CLOSE_DAYS + "일 예시")}</div></div>
        <label>담당자(작성자)<span class="req">*</span></label>
        <select class="sel">${ws.map((u) => `<option ${u.id === f.w ? "selected" : ""}>${u.nm} ${u.pos} · ${u.dept}</option>`).join("")}</select>
        <label>관리담당(팀장)<span class="req">*</span></label>
        <div><select class="sel" style="width:100%">${ms.map((u) => `<option ${u.id === f.m ? "selected" : ""}>${u.nm} ${u.pos} · ${u.dept}</option>`).join("")}</select>
          <div class="hint">팀장 판단 기준(부서장 / 직책코드) ${E.tbd()}</div></div>
      </div>
      <div class="notice info" style="margin-top:14px"><div>저장하면 이 프로젝트의 견적(1:1)이 <b>작성중</b> 상태로 함께 만들어집니다.</div></div>
    </div>
    <div class="panel-foot"><button type="button" class="btn" data-close-drawer>취소</button>
      <button type="button" class="btn primary" data-save-proj ${c.ok ? "" : "disabled"}>저장</button></div>
  </aside>`;
  }

  function render() {
    const amtHead = C.showAmtCols && !drawer ? `<th class="num">매출</th><th class="num">예상 이익</th>` : "";
    document.getElementById("main").innerHTML = `
  <div class="crumb">${C.crumbRoot} › 프로젝트</div>
  <div class="page-head">
    <div><h1>프로젝트</h1><div class="desc">사업 안의 프로젝트. 프로젝트마다 견적 1건(1:1)이 있습니다.${C.mode === "gw" ? " 목록 금액 컬럼은 그룹웨어에서 숨깁니다." : ""}</div></div>
    <div class="actions">${role === "admin" ? `<span class="muted">관리팀은 조회만 가능합니다</span>` : `<button type="button" class="btn primary${wc}" data-open-drawer>+ 프로젝트 등록</button>`}</div>
  </div>
  ${C.mobileNote ? `<div class="notice info m-only" style="margin-bottom:14px"><div>등록·할당은 <b>PC에서</b> 이용해 주세요. 모바일에서는 목록 조회 중심으로 이용합니다.</div></div>` : ""}
  <div class="filters">
    <label>사업 <select class="sel" style="width:250px"><option>전체</option>${E.businesses.map((b) => `<option>${b.nm}</option>`).join("")}</select></label>
    <label>분류 <select class="sel" style="width:90px"><option>전체</option><option>일반</option><option>건축</option></select></label>
    <label>견적 상태 <select class="sel" style="width:110px"><option>전체</option><option>작성중</option><option>담당완료</option><option>팀장완료</option><option>보완요청</option><option>검수완료</option></select></label>
    <label>담당자 <select class="sel" style="width:100px"><option>전체</option>${Object.values(E.users).filter((u) => u.role === "writer").map((u) => `<option>${u.nm}</option>`).join("")}</select></label>
    <label class="grow"><input type="checkbox" style="accent-color:#000"> 마감 임박·초과만</label>
    <button type="button" class="btn">조회</button>
  </div>
  <div class="${drawer ? "split wide" : ""}">
    <section class="panel">
      <div class="panel-head"><h2>프로젝트 목록 <small>${E.projects.length}건</small></h2><div class="actions"><span class="badge dd dd-soon">임박</span><span class="badge dd dd-over">초과</span></div></div>
      <div class="tbl-wrap"><table class="grid cardify">
        <thead><tr><th>프로젝트</th>${drawer ? "" : "<th>사업</th>"}<th>분류</th><th>예정 기간</th><th>담당 / 팀장</th>${amtHead}<th>견적 상태</th><th>마감</th></tr></thead>
        <tbody>${E.projects.map((p) => {
          const amtTd = C.showAmtCols && !drawer ? `<td data-label="매출" class="num">${E.won(p.sales)}</td><td data-label="예상 이익" class="num">${E.won(p.sales - p.buy)}</td>` : "";
          return `<tr class="clickable" data-goto-quote>
          <td data-label="프로젝트"><a class="link" href="${C.paths.quote}">${p.nm}</a><span class="path">${p.no}${drawer ? " · " + E.biz(p.biz).nm : ""}</span></td>
          ${drawer ? "" : `<td data-label="사업">${E.biz(p.biz).nm}</td>`}<td data-label="분류">${E.badgeTy(p.type)}</td>
          <td data-label="기간" class="mono" style="white-space:nowrap">${E.dot(p.s).slice(2)} ~ ${E.dot(p.e).slice(2)}</td><td data-label="담당 / 팀장" style="white-space:nowrap">${E.users[p.w].nm} / ${E.users[p.m].nm}</td>
          ${amtTd}<td data-label="견적">${E.badgeSt(p.st)}</td><td data-label="마감">${E.badgeDd(p)}</td></tr>`;
        }).join("")}</tbody>
      </table></div>
    </section>
    ${drawer ? formHtml() : ""}
  </div>`;
  }

  const main = document.getElementById("main");
  main.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-drawer]")) { drawer = true; return render(); }
    if (e.target.closest("[data-close-drawer]")) { drawer = false; return render(); }
    if (e.target.closest("[data-save-proj]")) return C.toast("저장했습니다 (시안)");
    const ty = e.target.closest("[data-type]");
    if (ty) { f.type = ty.dataset.type; return render(); }
    if (e.target.closest("[data-goto-quote]") && !e.target.closest("a")) {
      location.href = C.paths.quote;
    }
  });
  main.addEventListener("change", (e) => {
    const el = e.target;
    if (el.matches("[data-f=biz]")) { f.biz = el.value; return render(); }
    if (el.matches("[data-f=s]")) { f.s = el.value.trim().replaceAll(".", "-"); return render(); }
    if (el.matches("[data-f=e]")) { f.e = el.value.trim().replaceAll(".", "-"); return render(); }
  });
  main.addEventListener("input", (e) => {
    if (e.target.matches("[data-f=nm]")) f.nm = e.target.value;
  });
  render();
})();
