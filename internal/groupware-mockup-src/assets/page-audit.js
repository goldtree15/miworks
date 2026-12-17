const ok = GWUI.shell("audit");
const G = GW;
let actF = "all", resF = "all";
let tab = GWUI.qs.get("tab") === "month" ? "month" : "logs";

const uname = (id) => {
  if (!id || id === "unknown") return id === "unknown" ? "unknown" : "—";
  const u = G.user(id);
  return u ? u.nm : id;
};

function filtered() {
  return (G.auditLogs || []).filter((l) => {
    if (actF !== "all" && l.act !== actF) return false;
    if (resF !== "all" && l.res !== resF) return false;
    return true;
  });
}

function monthly() {
  const logs = G.auditLogs || [];
  const pi = logs.filter((l) => l.act === "VIEW_PI" || l.act === "UNMASK" || l.act === "DOWNLOAD");
  const byUser = {};
  pi.forEach((l) => { byUser[l.user] = (byUser[l.user] || 0) + 1; });
  const top = Object.entries(byUser).sort((a, b) => b[1] - a[1]);
  const off = logs.filter((l) => {
    const h = +l.at.split(" ")[1].split(":")[0];
    return (l.act === "VIEW_PI" || l.act === "UNMASK") && (h < 9 || h >= 19);
  });
  const perm = logs.filter((l) => l.act === "PERM_CHG" || l.act === "PW_RESET");
  const denied = logs.filter((l) => l.res === "DENIED");
  return { top, off, perm, denied };
}

function resBadge(res) {
  const cls = res === "SUCCESS" ? "st-insp" : res === "DENIED" ? "st-leave" : "st-out";
  return `<span class="badge ${cls}">${res}</span>`;
}

function render() {
  const list = filtered();
  const m = monthly();
  document.getElementById("main").innerHTML = `
  <div class="crumb">그룹웨어 › 관리 › 감사 로그</div>
  <div class="page-head">
    <div><h1>감사 로그 조회</h1><div class="desc">로그인·개인정보 조회·마스킹 해제·다운로드·변경·권한 변경을 조회합니다. 값은 저장하지 않으며 추가만 가능합니다. 관리팀·관리자. ${GWUI.fixed()}</div></div>
    <div class="actions"><button type="button" class="btn sm" data-toast="시안: 엑셀 없음">점검용 엑셀</button></div>
  </div>
  <div class="notice info" style="margin-bottom:14px">공통 감사 로그(ERP와 동일 테이블 톤). 보관 권장 2년. 월 1회 「개인정보 조회·다운로드 상위」「근무시간 외 조회」「권한·비번 변경」을 확인하고 점검 기록을 남깁니다. 쪽지·비공개 일정 본문은 관리자도 열람 불가.</div>
  <section class="panel">
    <div class="tabs">
      <button type="button" class="${tab === "logs" ? "on" : ""}" data-tab="logs">로그 검색</button>
      <button type="button" class="${tab === "month" ? "on" : ""}" data-tab="month">월간 점검</button>
    </div>
    ${tab === "logs" ? `
    <div class="filters" style="border:0;border-radius:0;margin:0;border-bottom:1px solid var(--line)">
      <label>기간 <input class="inp mono" value="2026.12.01" style="width:100px"> ~ <input class="inp mono" value="2026.12.11" style="width:100px"></label>
      <label>행위 <select class="sel" id="f-act" style="width:140px">
        <option value="all">전체</option>
        ${Object.keys(G.auditAct).map((k) => `<option value="${k}" ${actF === k ? "selected" : ""}>${G.auditAct[k]}</option>`).join("")}
      </select></label>
      <label>결과 <select class="sel" id="f-res" style="width:110px">
        <option value="all" ${resF === "all" ? "selected" : ""}>전체</option>
        <option value="SUCCESS" ${resF === "SUCCESS" ? "selected" : ""}>성공</option>
        <option value="FAIL" ${resF === "FAIL" ? "selected" : ""}>실패</option>
        <option value="DENIED" ${resF === "DENIED" ? "selected" : ""}>거부</option>
      </select></label>
      <label class="grow">수행자 <input class="inp" placeholder="이름 · 사번" style="width:140px"></label>
      <button type="button" class="btn sm" data-toast="시안: 필터는 행위·결과만 동작">조회</button>
    </div>
    <div class="tbl-wrap"><table class="grid cardify">
      <thead><tr><th>일시</th><th>수행자</th><th>행위</th><th>메뉴</th><th>대상</th><th>정보주체</th><th>사유·컬럼</th><th>건수</th><th>결과</th><th>IP</th></tr></thead>
      <tbody>${list.map((l) => `<tr>
        <td data-label="일시" class="mono" style="white-space:nowrap">${l.at}</td>
        <td data-label="수행자">${uname(l.user)}<span class="path">${l.user}</span></td>
        <td data-label="행위"><span class="code">${l.act}</span> ${G.auditAct[l.act] || ""}</td>
        <td data-label="메뉴">${l.menu || "—"}</td>
        <td data-label="대상">${l.target ? `<span class="code">${l.target}</span> ${l.tid}` : "—"}</td>
        <td data-label="정보주체">${l.tuser ? uname(l.tuser) : '<span class="muted">—</span>'}</td>
        <td data-label="사유·컬럼" style="max-width:200px">${[l.reason, l.cols ? "컬럼:" + l.cols : ""].filter(Boolean).join(" · ") || '<span class="muted">—</span>'}</td>
        <td data-label="건수" class="num">${l.rows != null ? l.rows : "—"}</td>
        <td data-label="결과">${resBadge(l.res)}</td>
        <td data-label="IP" class="mono">${l.ip}</td>
      </tr>`).join("")}</tbody>
    </table></div>
    <div class="footnote" style="padding:0 16px 14px">${list.length}건 · 값은 로그에 없고 컬럼명·사유만 표시합니다. ERP 감사 로그와 동일 행위 코드.</div>` : ""}
    ${tab === "month" ? `
    <div class="panel-body">
      <div class="page-head" style="margin-bottom:12px"><div><h2 style="font-size:16px;margin:0">2026년 12월 점검 리포트</h2><div class="desc">시연용 SAMPLE 집계 · 그룹웨어</div></div>
        <button type="button" class="btn primary" data-toast="시안: 점검 기록 저장 없음">점검 완료 기록</button></div>
      <div class="grid2" style="margin-bottom:14px">
        <div class="panel"><div class="panel-head"><h2>개인정보 조회·다운로드 상위</h2></div>
          <table class="grid"><thead><tr><th>수행자</th><th class="num">건수</th></tr></thead>
          <tbody>${m.top.map(([u, n]) => `<tr><td>${uname(u)} <span class="path">${u}</span></td><td class="num">${n}</td></tr>`).join("") || '<tr><td colspan="2" class="muted">없음</td></tr>'}</tbody></table>
        </div>
        <div class="panel"><div class="panel-head"><h2>근무시간 외 조회 (09시 전·19시 후)</h2></div>
          <table class="grid"><thead><tr><th>일시</th><th>수행자</th><th>행위</th></tr></thead>
          <tbody>${m.off.map((l) => `<tr><td class="mono">${l.at}</td><td>${uname(l.user)}</td><td>${G.auditAct[l.act]}</td></tr>`).join("") || '<tr><td colspan="3" class="muted">없음</td></tr>'}</tbody></table>
        </div>
      </div>
      <div class="grid2">
        <div class="panel"><div class="panel-head"><h2>권한·비번 변경</h2></div>
          <table class="grid"><thead><tr><th>일시</th><th>수행자</th><th>행위</th><th>대상</th><th>사유</th></tr></thead>
          <tbody>${m.perm.map((l) => `<tr><td class="mono">${l.at}</td><td>${uname(l.user)}</td><td>${G.auditAct[l.act]}</td><td>${l.tuser ? uname(l.tuser) : l.tid}</td><td>${l.reason || "—"}</td></tr>`).join("")}</tbody></table>
        </div>
        <div class="panel"><div class="panel-head"><h2>접근 거부 (DENIED)</h2></div>
          <table class="grid"><thead><tr><th>일시</th><th>수행자</th><th>경로</th></tr></thead>
          <tbody>${m.denied.map((l) => `<tr><td class="mono">${l.at}</td><td>${uname(l.user)}</td><td class="mono">${l.uri}</td></tr>`).join("") || '<tr><td colspan="3" class="muted">없음</td></tr>'}</tbody></table>
        </div>
      </div>
    </div>` : ""}
  </section>
  <div class="footnote">· 감사 로그 저장 실패 시 개인정보 조회·다운로드도 실패(운영). · UPDATE/DELETE 권한 없음. · ERP 감사 로그 화면과 톤·행위 코드 맞춤.</div>`;
}

if (ok) {
  const main = document.getElementById("main");
  main.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab]");
    if (t) { tab = t.dataset.tab; return render(); }
    const toast = e.target.closest("[data-toast]");
    if (toast) return GWUI.toast(toast.dataset.toast);
  });
  main.addEventListener("change", (e) => {
    if (e.target.id === "f-act") { actF = e.target.value; render(); }
    if (e.target.id === "f-res") { resF = e.target.value; render(); }
  });
  render();
}
