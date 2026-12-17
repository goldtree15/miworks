(function () {
  if (!window.BizCtx) return;
  const E = ERP, C = BizCtx;
  let selected = "B2026-0007";
  let drawer = C.qs.get("new") === "1";
  let onlyInsp = false;
  let fs = "2026-12-01", fe = "2026-12-31";
  const wc = C.writeClass ? ` ${C.writeClass}` : "";

  function mixPanel(sel, projs) {
    if (!C.showMix) return "";
    const m = E.bizMix(sel.no, onlyInsp);
    const ps = projs.filter((p) => !onlyInsp || p.st === "검수완료").sort((a, b) => (a.type < b.type ? -1 : 1));
    return `<section class="panel">
    <div class="panel-head"><h2>일반/건축 매출 구성 <small>사업 전체 매출 중 건축 비중</small></h2>
      <div class="actions"><span class="seg-tabs">${[[true, "완료건만"], [false, "진행 중 포함"]].map(([v, t]) => `<button type="button" data-basis="${v}" class="${onlyInsp === v ? "on" : ""}">${t}</button>`).join("")}</span>${E.fixed("집계 범위 확정")}</div></div>
    <div class="mix">
      <div>${E.donut(m.ratio, 132)}</div>
      <div>
        <div class="mix-nums">
          <div><div class="k">매출 합계</div><div class="v">${E.won(m.total)}<small>원</small></div></div>
          <div><div class="k"><span class="sw gen"></span>일반</div><div class="v">${E.won(m.gen)}<small>원</small></div></div>
          <div><div class="k"><span class="sw arch"></span>건축</div><div class="v">${E.won(m.arch)}<small>원</small></div></div>
          <div><div class="k">건축 비율</div><div class="v">${E.pct(m.ratio)}</div></div>
        </div>
        ${m.total ? `<div class="stack">${ps.map((p) => `<span class="${p.type === "건축" ? "arch" : "gen"}" style="width:${p.sales / m.total * 100}%;${p.type === "일반" ? "border-right:1px solid #ccc" : ""}" title="${p.nm} ${E.won(p.sales)}원">${p.nm}</span>`).join("")}</div>
        <div class="hint">프로젝트별 매출(견적 매출 공급가액) · 건축 ${m.nArch}건 / 전체 ${m.n}건 · ${onlyInsp ? "완료건 = 검수완료 견적" : "진행 중 견적 포함 (금액 변동 가능)"} · 분류 기준: 프로젝트 단위 일반/건축 ${E.fixed()}</div>` : `<div class="hint">집계할 견적이 없습니다.</div>`}
      </div>
    </div>
  </section>`;
  }

  function render() {
    const shown = E.businesses.filter((b) => E.overlaps(b, fs, fe)), hidden = E.businesses.filter((b) => !E.overlaps(b, fs, fe));
    if (!shown.find((b) => b.no === selected) && shown.length) selected = shown[0].no;
    const sel = E.biz(selected);
    const projs = E.projects.filter((p) => p.biz === selected);
    const ratioTh = C.showMix ? "<th>건축 비율</th>" : "";
    document.getElementById("main").innerHTML = `
  <div class="crumb">${C.crumbRoot} › 사업</div>
  <div class="page-head">
    <div><h1>사업 목록</h1><div class="desc">엠아이웍스가 수주한 사업. 사업 1건에 프로젝트 여러 건을 등록합니다.${C.mode === "gw" ? " 매출 구성·건축 비율은 ERP(관리팀)에서만 표시합니다." : ""}</div></div>
    <div class="actions"><button type="button" class="btn${wc}" data-excel>엑셀 다운로드</button><button type="button" class="btn primary${wc}" data-open-drawer>+ 사업 등록</button></div>
  </div>
  ${C.mobileNote ? `<div class="notice info m-only" style="margin-bottom:14px"><div>등록·수정은 <b>PC에서</b> 이용해 주세요. 모바일에서는 진행·목록 조회 중심으로 이용합니다.</div></div>` : ""}
  <div class="filters">
    <label>사업 기간 <input class="inp mono" id="fS" value="${E.dot(fs)}" style="width:100px"> ~ <input class="inp mono" id="fE" value="${E.dot(fe)}" style="width:100px"></label>
    <label>대상회사 <select class="sel" style="width:180px"><option>전체</option>${E.customers.filter((c) => c.roles.includes("대상회사")).map((c) => `<option>${c.nm}</option>`).join("")}</select></label>
    <label>진행 <select class="sel" style="width:110px"><option>진행중</option><option>종료</option><option>전체</option></select></label>
    <label class="grow">검색 <input class="inp" placeholder="사업번호 · 사업명" style="width:240px"></label>
    <button type="button" class="btn" id="btnSearch">조회</button>
    <div style="flex-basis:100%;font-size:11.5px" class="muted">ⓘ 사업 기간이 검색 기간과 <b style="color:var(--ink)">겹치는</b> 사업을 조회합니다. ${E.fixed()}</div>
  </div>
  <div class="${drawer ? "split" : ""}">
    <div>
      <section class="panel">
        <div class="panel-head"><h2 style="white-space:nowrap">사업 목록 <small>${shown.length}건 (집계 ${shown.filter((b) => E.doneIn(b, fs, fe)).length} · 미집계 ${shown.filter((b) => !E.doneIn(b, fs, fe)).length})${hidden.length ? ` · 기간 밖 ${hidden.length}건 제외` : ""}</small></h2><span class="muted">번호 체계 ${E.tbd("B+연도+순번 예시")}</span></div>
        <div class="tbl-wrap"><table class="grid cardify">
          <thead><tr><th>사업번호</th><th>사업명</th><th>대상회사(거래처)</th><th>사업 기간</th>${C.showAmtCols ? '<th class="num">계약 금액</th>' : ""}<th>프로젝트</th>${ratioTh}${drawer ? "" : "<th>견적 진행</th>"}</tr></thead>
          <tbody>${shown.map((b) => {
            const ps = E.projects.filter((p) => p.biz === b.no), done = ps.filter((p) => p.st === "검수완료").length;
            const ratioTd = C.showMix ? `<td data-label="건축 비율" style="white-space:nowrap">${E.ratioBar(E.bizMix(b.no).ratio, 56)} <b>${E.pct(E.bizMix(b.no).ratio)}</b></td>` : "";
            const amtTd = C.showAmtCols ? `<td data-label="계약 금액" class="num">${E.won(b.amt)}</td>` : "";
            return `<tr class="clickable ${b.no === selected ? "sel-row" : ""}" data-pick="${b.no}">
              <td data-label="사업번호" class="mono">${b.no}</td><td data-label="사업명"><b>${b.nm}</b></td><td data-label="대상회사">${E.cust(b.cust).nm}</td>
              <td data-label="기간" class="mono">${E.dot(b.s)} ~ ${E.dot(b.e)}${E.doneIn(b, fs, fe) ? "" : '<br><span class="uncounted">완료일 기간 외(미집계)</span>'}</td>${amtTd}
              <td data-label="프로젝트">${ps.length}건</td>${ratioTd}${drawer ? "" : `<td data-label="견적 진행"><span class="mini-bar"><i style="width:${ps.length ? done / ps.length * 100 : 0}%"></i></span> <span class="muted">검수 ${done}/${ps.length}</span></td>`}</tr>`;
          }).join("")}</tbody>
        </table></div>
      </section>
      ${mixPanel(sel, projs)}
      <section class="panel">
        <div class="panel-head"><h2>${sel.nm} 프로젝트 <small>${sel.no} · ${E.cust(sel.cust).nm} · ${E.dot(sel.s)} ~ ${E.dot(sel.e)}</small></h2>
          <a class="btn sm primary${wc}" href="${C.paths.projects}?new=1">+ 이 사업에 프로젝트 등록</a></div>
        <div class="tbl-wrap"><table class="grid cardify">
          <thead><tr><th>프로젝트 번호</th><th>프로젝트명</th><th>분류</th><th>예정 기간</th><th>담당자</th><th>관리담당(팀장)</th><th>견적 상태</th><th>마감</th></tr></thead>
          <tbody>${projs.map((p) => `<tr><td data-label="번호" class="mono">${p.no}</td><td data-label="프로젝트명"><a class="link" href="${C.paths.quote}">${p.nm}</a></td><td data-label="분류">${E.badgeTy(p.type)}</td>
            <td data-label="기간" class="mono">${E.dot(p.s)} ~ ${E.dot(p.e)}</td><td data-label="담당자">${E.users[p.w].nm}</td><td data-label="관리담당">${E.users[p.m].nm}</td><td data-label="견적">${E.badgeSt(p.st)}</td><td data-label="마감">${E.badgeDd(p)}</td></tr>`).join("")}</tbody>
        </table></div>
      </section>
    </div>
    ${drawer ? `<aside class="drawer">
      <div class="panel-head"><h2>사업 등록</h2><button type="button" class="close" data-close-drawer>×</button></div>
      <div class="panel-body">
        <div class="form-grid">
          <label>사업번호</label><div><input class="inp mono" value="B2026-0010" readonly style="width:140px"> <span class="muted">자동</span> ${E.tbd("번호 체계 협의 중")}</div>
          <label>사업명<span class="req">*</span></label><input class="inp" value="한빛코스메틱 2027 상반기 브랜드 캠페인">
          <label>대상회사<span class="req">*</span></label>
          <div><div class="row"><select class="sel" style="flex:1">${E.customers.filter((c) => c.roles.includes("대상회사")).map((c) => `<option ${c.cd === "C000101" ? "selected" : ""}>${c.nm} (${c.brn})</option>`).join("")}</select><a class="btn sm${wc}" href="${C.paths.customers}?new=1"${C.mode === "gw" ? ' target="_blank" rel="noopener"' : ""}>+ 거래처</a></div>
            <div class="hint">대상회사는 거래처 마스터에서 선택합니다.${C.mode === "gw" ? " 신규 등록은 ERP에서 합니다." : ""}</div></div>
          <label>사업 기간<span class="req">*</span></label>
          <div><div class="row"><input class="inp mono" value="2027.01.02" style="width:120px"> ~ <input class="inp mono" value="2027.06.30" style="width:120px"></div>
            <div class="hint ok">✓ 시작일 ≤ 종료일 · 180일</div></div>
          <label>계약 금액</label><div class="row"><input class="inp num" value="350,000,000" style="width:160px"> 원 <span class="muted">(선택)</span></div>
          <label style="align-self:start;padding-top:6px">비고</label><textarea class="inp" rows="3">상반기 캠페인 키비주얼 · 팝업 2회 포함 예정</textarea>
        </div>
        <div class="notice info" style="margin-top:16px">사업 기간을 줄일 때 이미 등록된 프로젝트의 예정 기간이 벗어나면 저장하지 않고 해당 프로젝트를 알려 줍니다.</div>
      </div>
      <div class="panel-foot"><button type="button" class="btn" data-close-drawer>취소</button><button type="button" class="btn primary" data-save-biz>저장</button></div>
    </aside>` : ""}
  </div>`;
  }

  const main = document.getElementById("main");
  main.addEventListener("click", (e) => {
    if (e.target.closest("#btnSearch")) {
      const v = (id) => document.getElementById(id).value.trim().replaceAll(".", "-");
      if (/^\d{4}-\d{2}-\d{2}$/.test(v("fS"))) fs = v("fS");
      if (/^\d{4}-\d{2}-\d{2}$/.test(v("fE"))) fe = v("fE");
      return render();
    }
    const b = e.target.closest("[data-basis]");
    if (b) { onlyInsp = b.dataset.basis === "true"; return render(); }
    const pick = e.target.closest("[data-pick]");
    if (pick) { selected = pick.dataset.pick; return render(); }
    if (e.target.closest("[data-open-drawer]")) { drawer = true; return render(); }
    if (e.target.closest("[data-close-drawer]")) { drawer = false; return render(); }
    if (e.target.closest("[data-excel]")) return C.toast("시안: 엑셀 파일은 생성되지 않습니다");
    if (e.target.closest("[data-save-biz]")) { C.toast("저장했습니다 (시안)"); drawer = false; return render(); }
  });
  render();
})();
