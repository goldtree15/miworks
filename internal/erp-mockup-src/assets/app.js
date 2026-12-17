/* 공통 레이아웃: 상단 바(역할 전환 토글) + 좌측 메뉴 */
(function () {
  const E = window.ERP;
  const qs = new URLSearchParams(location.search);
  const ROLES = ["writer", "manager", "admin"];

  function getRole() {
    /* URL ?role= 만으로 관리자 화면이 열리지 않게 — 시연 토글(localStorage)만 인정 */
    if (qs.has("role")) {
      const url = new URL(location.href);
      url.searchParams.delete("role");
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
    const r = localStorage.getItem("erp-role") || "writer";
    return ROLES.includes(r) ? r : "writer";
  }
  let role = getRole();
  localStorage.setItem("erp-role", role);
  const ADMIN_ONLY = ["inspect", "tax", "tax-invoice", "construction", "permissions", "audit"];
  // 시연용: 대표 견적서(P2026-0022)는 현재 역할이 처리할 단계로 보여 준다.
  const demo = E.projects.find((p) => p.no === "P2026-0022");
  if (demo) demo.st = { writer: "작성중", manager: "담당완료", admin: "팀장완료" }[role];

  const nav = [
    { h: "사업" },
    { k: "dashboard", t: "대시보드", ico: "▦", href: "dashboard.html" },
    { k: "business", t: "사업관리", ico: "◧", href: "business.html" },
    { k: "projects", t: "프로젝트", ico: "▤", href: "projects.html" },
    { k: "quote", t: "견적서", ico: "✎", href: "quote.html" },
    { h: "관리팀" },
    { k: "inspect", t: "견적서 검수", ico: "✓", href: "inspect.html", cnt: () => E.projects.filter((p) => p.st === "팀장완료").length },
    { k: "tax", t: "세금신고 분류", ico: "▥", href: "tax.html" },
    { k: "tax-invoice", t: "전자세금계산서", ico: "📄", href: "tax-invoice.html" },
    { h: "리포트" },
    { k: "construction", t: "일반/건축 매출 분석", ico: "◔", href: "construction.html" },
    { h: "기준정보" },
    { k: "items", t: "매입·매출 항목 코드", ico: "⌗", href: "items.html" },
    { k: "customers", t: "거래처 관리", ico: "◎", href: "customers.html" },
    { h: "시스템" },
    { k: "permissions", t: "ERP 사용 권한", ico: "🔑", href: "permissions.html" },
    { k: "audit", t: "감사 로그", ico: "☰", href: "audit.html" },
  ];

  function shell(pageKey) {
    const u = E.users[E.roleUser[role]];
    const top = `
      <header class="topbar">
        <a class="brand" href="dashboard.html"><img src="assets/logo-white.svg" alt="miworks"><span>ERP</span></a>
        <div class="search">⌕&nbsp; 사업·프로젝트·견적번호 검색</div>
        <div class="spacer"></div>
        <div class="role-toggle" title="시연 토글로만 역할이 바뀝니다. 주소창 ?role= 로는 권한이 바뀌지 않습니다.">
          <span class="demo-tag">시연</span><span class="lbl">시연용 역할 전환</span>
          <div class="seg">${ROLES.map((r) => `<button data-role="${r}" class="${r === role ? "on" : ""}">${E.roleName[r]}</button>`).join("")}</div>
        </div>
        <div class="user"><div class="avatar">${u.nm[0]}</div><div>${u.nm} ${u.pos}<small>${u.dept} · ${E.roleName[role]}</small></div></div>
        <a class="btn sm" href="index.html" style="background:transparent;color:#bbb;border-color:#444">로그아웃</a>
      </header>`;
    const side = `<nav class="side">${nav.map((n) => {
      if (n.h) {
        if (n.h === "관리팀" || n.h === "리포트" || n.h === "시스템") return role === "admin" ? `<h6>${n.h}</h6>` : "";
        return `<h6>${n.h}</h6>`;
      }
      if (ADMIN_ONLY.includes(n.k) && role !== "admin") return "";
      return `<a href="${n.href}" class="${n.k === pageKey ? "on" : ""}"><span class="ico">${n.ico}</span>${n.t}${n.cnt && role === "admin" ? `<span class="cnt">${n.cnt()}</span>` : ""}</a>`;
    }).join("")}
      <h6 style="margin-top:18px">그룹웨어</h6>
      <a href="../gw/dashboard.html" target="_blank" rel="noopener"><span class="ico">↗</span>그룹웨어 시안</a>
      <div class="side-note" style="padding:10px 16px;font-size:11px;color:var(--muted);line-height:1.45">금액·거래처·연락처는 시연용 SAMPLE입니다. 역할은 상단 토글만 적용되며 URL로는 바뀌지 않습니다. ERP는 PC 전용(최소 1280px)입니다.</div>
    </nav>`;
    const maskBanner = `<div class="mask-banner" role="status">시연 데이터는 마스킹·완화된 SAMPLE입니다. <b>실제 운영 사이트에는 마스킹이 없습니다(시안용)</b>.</div>`;
    const pcGate = `<div class="erp-pc-gate" role="dialog" aria-label="PC 전용 안내">
      <div class="erp-pc-gate-card">
        <div class="ic">🖥</div>
        <h2>PC에서 이용해 주세요</h2>
        <p>ERP는 <b>PC 전용</b>입니다. 최소 화면 폭 <b>1280px</b>에서 이용해 주세요.</p>
        <p class="muted">휴대폰·좁은 화면에서는 제공하지 않습니다. 그룹웨어의 간단 업무만 모바일에서 이용할 수 있습니다.</p>
        <div class="actions" style="justify-content:center;margin-top:16px">
          <button class="btn" type="button" onclick="ERPUI.toast('시안: 메일 발송은 없습니다')">내 메일로 링크 보내기</button>
          <a class="btn primary" href="../gw/dashboard.html">그룹웨어로</a>
        </div>
      </div>
    </div>`;
    document.body.insertAdjacentHTML("afterbegin", top + maskBanner + `<div class="layout">${side}<main class="main" id="main"></main></div>${pcGate}<div class="toast" id="toast"></div>`);
    const denyLabel = (pageKey === "permissions" || pageKey === "audit") ? "관리자" : "관리팀";
    if (ADMIN_ONLY.includes(pageKey) && role !== "admin") {
      document.getElementById("main").innerHTML = `<div class="crumb">ERP</div>
        <div class="deny panel" style="text-align:center;padding:48px 24px"><div class="ic" style="font-size:36px">🔒</div>
        <h2>${denyLabel} 전용 화면</h2><p>이 메뉴는 시연에서 <b>관리팀</b> 역할일 때만 열립니다${pageKey === "permissions" || pageKey === "audit" ? " (운영에서는 관리자 전용)" : ""}.</p>
        <p class="muted">주소창에 역할을 넣어도 권한이 바뀌지 않습니다. 상단 「시연용 역할 전환」에서 관리팀을 선택하세요.</p>
        <a class="btn primary" href="dashboard.html">대시보드</a></div>`;
      return false;
    }
    document.querySelectorAll(".role-toggle button").forEach((b) => b.addEventListener("click", () => {
      localStorage.setItem("erp-role", b.dataset.role);
      const url = new URL(location.href);
      url.searchParams.delete("role");
      history.replaceState(null, "", url.pathname + url.search + url.hash);
      location.reload();
    }));
    return true;
  }

  let tt;
  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove("show"), 2200);
  }

  window.ERPUI = { role: () => role, qs, shell, toast, user: () => E.users[E.roleUser[role]] };
})();
