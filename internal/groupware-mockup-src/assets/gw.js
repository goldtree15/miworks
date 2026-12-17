/* 그룹웨어 공통 레이아웃: 상단 바(역할 전환) + 좌측 메뉴(사원종류·역할별 권한) */
(function () {
  const G = window.GW;
  const qs = new URLSearchParams(location.search);
  const ROLES = Object.keys(G.roles);
  const GWU = ["staff", "leader", "admin", "contract"];
  const EMP = ["staff", "leader", "admin"];

  /* URL ?role= 만으로 관리·권한 화면이 열리지 않게 — 시연 토글(localStorage)만 인정 */
  if (qs.has("role")) {
    const url = new URL(location.href);
    url.searchParams.delete("role");
    history.replaceState(null, "", url.pathname + url.search + url.hash);
  }
  let role = localStorage.getItem("gw-role") || "staff";
  if (!ROLES.includes(role)) role = "staff";
  localStorage.setItem("gw-role", role);
  const me = G.user(G.roles[role].uid);

  const nav = [
    { h: "홈" },
    { k: "dashboard", t: "대시보드", ico: "▦", href: "dashboard.html", allow: ROLES },
    { k: "myinfo", t: "내 정보 · 스케줄", ico: "◉", href: "myinfo.html", allow: ROLES },
    { k: "todo", t: "To-Do", ico: "☑", href: "todo.html", allow: ROLES, cnt: () => (window.GWTodos ? GWTodos.count(role, me) : 0) },
    { k: "outsource", t: "외주 작업", ico: "⇄", allow: ["external"], later: true, off: true, pc: true },
    { h: "사업" },
    { k: "biz", t: "사업관리", ico: "◧", allow: GWU, kids: [
      { k: "biz-reg", t: "사업", href: "biz-reg.html", allow: GWU },
      { k: "biz-project", t: "프로젝트", href: "biz-project.html", allow: GWU },
      { k: "biz-quote", t: "견적", href: "biz-quote.html", allow: GWU },
    ] },
    { k: "approval", t: "전자결재", ico: "✎", href: "approval.html", allow: GWU, cnt: () => G.docs.filter((d) => d.st === "진행" && d.line.some((l) => l[1] === me.id && l[2] === "대기")).length },
    { k: "leave", t: "휴가", ico: "☀", href: "leave.html", allow: GWU },
    { k: "schedule", t: "일정관리", ico: "▤", href: "schedule.html", allow: GWU, pc: true },
    { h: "소통" },
    { k: "mail", t: "메일함", ico: "✉", href: "mail.html", allow: GWU, cnt: () => G.mails.filter((m) => m.to.includes(me.id) && !m.read[me.id]).length },
    { k: "messages", t: "쪽지함", ico: "💬", href: "messages.html", allow: GWU, cnt: () => G.msgs.filter((m) => m.to.includes(me.id) && !m.read[me.id]).length },
    { k: "inquiry", t: "문의함", ico: "☎", href: "inquiry.html", allow: ["admin"], cnt: () => (G.inquiries || []).filter((q) => q.st === "접수" || q.st === "확인중").length },
    { k: "board", t: "게시판", ico: "▥", href: "board.html", allow: GWU },
    { k: "org", t: "조직도", ico: "⌘", href: "org.html", allow: GWU, pc: true },
    { h: "관리" },
    { k: "employees", t: "사원 관리", ico: "◎", href: "employees.html", allow: ["admin"], pc: true },
    { k: "assets", t: "자산 관리", ico: "▣", href: "assets.html", allow: ["admin"], pc: true },
    { k: "cms", t: "홈페이지 CMS", ico: "⌂", href: "cms.html", allow: ["admin"], pc: true },
    { k: "audit", t: "감사 로그", ico: "☰", href: "audit.html", allow: ["admin"], pc: true },
  ];
  const findNav = (k) => {
    for (const n of nav) {
      if (n.k === k) return n;
      if (n.kids) { const c = n.kids.find((x) => x.k === k); if (c) return { ...c, parent: n }; }
    }
  };
  const allowed = (k) => { const n = findNav(k); return !n || n.allow.includes(role); };

  function shell(pageKey) {
    const msgN = allowed("messages") ? nav.find((n) => n.k === "messages").cnt() : 0;
    const bellN = msgN
      + (allowed("mail") ? nav.find((n) => n.k === "mail").cnt() : 0)
      + (allowed("approval") ? nav.find((n) => n.k === "approval").cnt() : 0);
    const top = `
      <header class="topbar">
        <button class="hamb" data-hamb aria-label="메뉴">☰</button>
        <a class="brand" href="dashboard.html"><img src="assets/logo-white.svg" alt="miworks"><span>GROUPWARE</span></a>
        <button type="button" class="search" data-dir-search title="임직원 검색">⌕ 임직원 검색</button>
        <div class="spacer"></div>
        <div class="role-toggle" title="시연 토글로만 역할이 바뀝니다. 주소창 ?role= 로는 권한이 바뀌지 않습니다.">
          <span class="demo-tag">시연</span><span class="lbl">역할 전환</span>
          <div class="seg">${ROLES.map((r) => `<button data-role="${r}" class="${r === role ? "on" : ""}">${G.roles[r].nm}</button>`).join("")}</div>
        </div>
        ${allowed("mail") || allowed("messages") ? `<a class="bell" href="mail.html" title="안 읽은 메일·쪽지·알림">🔔${bellN ? `<b>${bellN}</b>` : ""}</a>` : ""}
        ${allowed("messages") ? `<a class="msg-ico${msgN ? " has-unread" : ""}" href="messages.html" title="${msgN ? "안 읽은 쪽지 " + msgN + "건" : "쪽지"}" aria-label="${msgN ? "안 읽은 쪽지 " + msgN + "건" : "쪽지"}">💬${msgN ? `<b>${msgN}</b>` : ""}</a>` : ""}
        <div class="user"><div class="avatar">${me.nm[0]}</div><div>${me.nm} ${me.pos !== "-" ? me.pos : ""}<small>${me.kind === "X" ? me.org : G.dept(me.dept).nm} · ${G.kindName[me.kind]}${me.kind === "E" && me.role !== "등록자" ? " · " + me.role : ""}</small></div></div>
        <a class="btn sm" href="#" data-logout style="background:transparent;color:#bbb;border-color:#444">로그아웃</a>
      </header>`;
    const side = `<nav class="side">${nav.map((n) => {
      if (n.h) return `<h6 class="${n.h === "관리" ? "pc-item" : ""}">${n.h}</h6>`;
      if (!n.allow.includes(role)) return "";
      if (n.off) return `<span class="later off pc-item" aria-disabled="true" title="추후 메뉴 — 비활성"><span class="ico">${n.ico}</span>${n.t}<span class="tbd" style="margin-left:auto">비활성</span></span>`;
      if (n.kids) {
        const kidOn = n.kids.some((c) => c.k === pageKey);
        const stored = localStorage.getItem("gw-nav-" + n.k);
        const open = kidOn || stored !== "0";
        const kids = n.kids.filter((c) => c.allow.includes(role)).map((c) =>
          `<a href="${c.href}" class="${c.k === pageKey ? "on" : ""} ${c.later ? "later" : ""}"><span class="dot">·</span>${c.t}${c.later ? '<span class="tbd" style="margin-left:auto">추후</span>' : ""}</a>`
        ).join("");
        return `<div class="nav-group ${n.pc ? "pc-item" : ""} ${open ? "open" : ""}" data-nav-group="${n.k}"><button type="button" class="nav-parent ${kidOn ? "on" : ""}" data-nav-toggle="${n.k}" aria-expanded="${open}"><span class="ico">${n.ico}</span>${n.t}${n.later ? '<span class="tbd">추후</span>' : ""}<span class="chev" aria-hidden="true">${open ? "▾" : "▸"}</span></button><div class="nav-kids">${kids}</div></div>`;
      }
      if (n.later) return `<a href="#" data-later class="later pc-item"><span class="ico">${n.ico}</span>${n.t}<span class="tbd" style="margin-left:auto">추후</span></a>`;
      const c = n.cnt ? n.cnt() : 0;
      return `<a href="${n.href}" class="${n.k === pageKey ? "on" : ""} ${n.pc ? "pc-item" : ""}"><span class="ico">${n.ico}</span>${n.t}${c ? `<span class="cnt">${c}</span>` : ""}</a>`;
    }).join("").replace(/<h6[^>]*>[^<]*<\/h6>(?=<h6|$)/g, "")}
      ${EMP.includes(role) ? `<h6 class="pc-item">ERP</h6><a href="../erp-mockup-src/dashboard.html" class="erp-link pc-item" target="_blank" rel="noopener noreferrer"><span class="ico">↗</span>ERP 바로가기<span class="muted" style="margin-left:auto;font-size:10.5px">정직원</span></a>` : ""}
      <div class="side-note">${role === "external" ? "외부직원은 허용 메뉴만 표시됩니다 (To-Do · 외주 작업은 추후 비활성)." : role === "contract" ? "계약직원: 그룹웨어만 · ERP 메뉴 없음" : "메뉴 = 역할 권한 ∩ 사원종류 허용 범위"}</div>
    </nav>`;
    const cur = findNav(pageKey) || {};
    const tabs = [["dashboard", "홈", "▦"], ["approval", "결재", "✎"], ["leave", "휴가", "☀"], ["myinfo", "내 일정", "◉"], ["mail", "메일", "✉"]].filter(([k]) => allowed(k));
    const mtabs = `<nav class="mtabs">${tabs.map(([k, t, i]) => `<a href="${k}.html" class="${k === pageKey ? "on" : ""}"><span>${i}</span>${t}</a>`).join("")}</nav>`;
    const pcMsg = cur.pc ? `<div class="pc-only-msg"><div class="ic">🖥</div><h2>PC에서 이용해 주세요</h2><p><b>${cur.t}</b> 화면은 입력 항목이 많아 PC 전용입니다.</p>
      <p class="muted">모바일에서는 대시보드 · 휴가 신청 · 결재함·승인 · 임직원 검색·메일 · 내 일정 · 공지 조회 · 사업관리(진행 중 조회)를 사용할 수 있습니다. 쪽지는 PC·햄버거 메뉴에서.</p><a class="btn primary" href="dashboard.html">모바일 홈으로</a></div>` : "";
    if (cur.pc) document.body.classList.add("pc-only");
    const maskBanner = `<div class="mask-banner" role="status">시연 데이터는 마스킹·완화된 SAMPLE입니다. <b>실제 운영 사이트에는 마스킹이 없습니다(시안용)</b>.</div>`;
    document.body.insertAdjacentHTML("afterbegin", top + maskBanner + `<div class="layout">${side}<div class="side-bg" data-hamb></div><main class="main" id="main"></main>${pcMsg}</div>${mtabs}<div class="toast" id="toast"></div>`);
    document.querySelectorAll("[data-hamb]").forEach((b) => b.addEventListener("click", () => document.body.classList.toggle("nav-open")));
    document.querySelectorAll(".role-toggle button").forEach((b) => b.addEventListener("click", () => {
      localStorage.setItem("gw-role", b.dataset.role);
      const url = new URL(location.href);
      url.searchParams.delete("role");
      history.replaceState(null, "", url.pathname + url.search + url.hash);
      location.reload();
    }));
    document.querySelectorAll("[data-later]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); toast("이 메뉴는 추후 개발 범위입니다"); }));
    document.querySelectorAll("[data-nav-toggle]").forEach((b) => b.addEventListener("click", () => {
      const g = b.closest(".nav-group");
      const open = !g.classList.contains("open");
      g.classList.toggle("open", open);
      b.setAttribute("aria-expanded", open ? "true" : "false");
      b.querySelector(".chev").textContent = open ? "▾" : "▸";
      localStorage.setItem("gw-nav-" + b.dataset.navToggle, open ? "1" : "0");
    }));
    document.querySelector("[data-logout]").addEventListener("click", (e) => { e.preventDefault(); toast("시안: 로그아웃은 동작하지 않습니다"); });
    document.querySelectorAll("[data-dir-search]").forEach((b) => b.addEventListener("click", () => openDirSearch("")));
    if (qs.get("search") === "1" && GWU.includes(role)) setTimeout(() => openDirSearch(""), 0);
    if (!allowed(pageKey)) { deny(pageKey); return false; }
    return true;
  }

  function deny(pageKey) {
    const n = findNav(pageKey);
    const why = role === "external" ? "외부직원은 To-Do·외주 작업(추후 개발) 등 허용된 메뉴만 사용할 수 있습니다." : (pageKey === "employees" || pageKey === "assets" || pageKey === "cms" || pageKey === "inquiry" || pageKey === "audit") ? "사원·자산·홈페이지 CMS·문의함·감사 로그는 관리팀·관리자 역할만 사용할 수 있습니다." : "이 메뉴를 사용할 권한이 없습니다.";
    document.getElementById("main").innerHTML = `<div class="crumb">그룹웨어</div>
      <div class="deny panel"><div class="ic">🔒</div><h2>${n ? n.t : "이 화면"} — 접근 권한 없음 (403)</h2><p>${why}</p>
      <p class="muted">메뉴 숨김과 함께 서버에서도 사원종류·역할을 확인해 URL 직접 입력을 막습니다.</p><a class="btn primary" href="dashboard.html">홈으로</a></div>`;
  }

  let tt;
  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove("show"), 2200);
  }

  const avatar = (u, size = 36) => `<span class="ph t${(u.id.charCodeAt(5) % 6) + 1}" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.38)}px">${u.nm[0]}</span>`;
  const tbd = (t = "협의 중") => `<span class="tbd">${t}</span>`;
  const fixed = (t = "확정") => `<span class="fixed">✓ ${t}</span>`;

  /* 스케줄: 개인 일정 + 자동 일정(프로젝트 배정·작업 마감·승인 휴가) */
  function events(uid, self) {
    const ev = [];
    G.projects.filter((p) => p.members.includes(uid)).forEach((p) => ev.push({ d: p.s, d2: p.e, nm: p.nm, cls: "pj", lock: true, sub: "프로젝트 배정" }));
    G.tasks.filter((t) => (t.w === uid || t.sub.includes(uid)) && t.st !== "완료").forEach((t) => ev.push({ d: t.e, nm: "마감 · " + t.nm, cls: "task", lock: true, sub: "일정관리 작업" }));
    G.decLeaves.filter((l) => l.uid === uid).forEach((l) => ev.push({ d: l.s, d2: l.e, nm: self ? l.type + (l.pend ? " (결재대기)" : "") : "휴가", cls: "lv", lock: true, sub: "휴가 승인", pend: l.pend }));
    const mine = G.sched.filter((s) => s.uid === uid && s.kind === "개인");
    const gen = mine.length ? mine : [{ d: "2026-12-11", t: "10:00", t2: "11:00", nm: "팀 주간 회의", pub: true }, { d: "2026-12-09", t: "16:00", t2: "17:00", nm: "개인 일정", pub: false }];
    gen.forEach((s) => ev.push({ d: s.d, t: s.t, t2: s.t2, nm: s.pub || self ? s.nm : "개인 일정", cls: s.pub ? "" : "priv", priv: !s.pub, sub: s.pub ? "개인 일정 · 공개" : "개인 일정 · 비공개" }));
    return ev;
  }
  const on = (e, ds) => e.d <= ds && (e.d2 || e.d) >= ds;
  const fmt = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  const evHtml = (e) => `<div class="ev ${e.cls}" title="${e.nm} · ${e.sub}">${e.lock ? "🔒 " : ""}${e.t ? `<b>${e.t}</b>` : ""}${e.nm}</div>`;
  function dayRow(e) {
    return `<li><span class="m mono" style="width:78px">${e.t ? e.t + "~" + (e.t2 || "") : "종일"}</span><span class="t">${evHtml(e)}</span><span class="m">${e.lock ? "자동 · 수정 불가" : e.priv ? "비공개" : "공개"}</span></li>`;
  }
  function hourOf(e) {
    if (!e.t) return null;
    const h = parseInt(String(e.t).slice(0, 2), 10);
    return Number.isFinite(h) ? h : null;
  }
  function schedView(uid, self, mode) {
    const ev = events(uid, self);
    if (mode === "day") {
      const L = ev.filter((e) => on(e, G.TODAY));
      const allDay = L.filter((e) => !e.t).sort((a, b) => a.nm.localeCompare(b.nm));
      const timed = L.filter((e) => e.t);
      const before = timed.filter((e) => hourOf(e) < 8).sort((a, b) => a.t.localeCompare(b.t));
      const after = timed.filter((e) => hourOf(e) > 18 || (hourOf(e) === 18 && (e.t || "") > "18:00")).sort((a, b) => a.t.localeCompare(b.t));
      /* 08~18시 1시간 단위 고정 행 (08:00 … 18:00). 시작 시각이 해당 시에 속하는 일정 표시 */
      const slots = [];
      for (let h = 8; h <= 18; h++) {
        const label = String(h).padStart(2, "0") + ":00";
        const inSlot = timed.filter((e) => {
          const eh = hourOf(e);
          if (eh !== h) return false;
          if (h === 18) return (e.t || "").slice(0, 5) === "18:00"; /* 18:00만 고정행, 그 이후는 아래 */
          return true;
        }).sort((a, b) => a.t.localeCompare(b.t));
        slots.push(`<li class="day-slot${inSlot.length ? "" : " empty"}"><span class="m mono" style="width:78px">${label}</span><span class="t">${inSlot.length ? inSlot.map(evHtml).join("") : '<span class="muted">—</span>'}</span><span class="m">${inSlot.length ? inSlot.map((e) => (e.lock ? "자동" : e.priv ? "비공개" : "공개")).join(" · ") : ""}</span></li>`);
      }
      return `<ul class="list day-list">
        ${allDay.map(dayRow).join("")}
        ${before.length ? before.map(dayRow).join("") : ""}
        ${slots.join("")}
        ${after.length ? after.map(dayRow).join("") : ""}
      </ul>`;
    }
    if (mode === "week") {
      let h = "";
      for (let i = 0; i < 7; i++) { const dt = new Date(2026, 11, 7 + i), ds = fmt(dt);
        h += `<div class="${ds === G.TODAY ? "today" : ""} ${dt.getDay() === 0 ? "sun" : ""}"><div class="dh"><span>${dt.getMonth() + 1}.${dt.getDate()} (${"일월화수목금토"[dt.getDay()]})</span></div>${ev.filter((e) => on(e, ds)).map(evHtml).join("")}</div>`; }
      return `<div class="tbl-wrap"><div class="week" style="min-width:700px">${h}</div></div>`;
    }
    let h = "일월화수목금토".split("").map((w) => `<div class="wh">${w}</div>`).join("");
    for (let i = -1; i < 34; i++) { const dt = new Date(2026, 11, i), ds = fmt(dt), inM = dt.getMonth() === 11;
      const L = inM ? ev.filter((e) => on(e, ds) && (e.cls !== "pj" || ds === e.d || dt.getDay() === 1 || dt.getDate() === 1)) : [];
      h += `<div class="${inM ? "" : "out"} ${dt.getDay() === 0 ? "sun" : ""} ${G.holidays[ds] ? "hol" : ""} ${ds === G.TODAY ? "today" : ""}"><div class="dn"><span>${dt.getDate()}</span></div>${L.slice(0, 3).map(evHtml).join("")}${L.length > 3 ? `<div class="muted">+${L.length - 3}</div>` : ""}</div>`; }
    return `<div class="tbl-wrap"><div class="month" style="min-width:700px">${h}</div></div>`;
  }


  function matchUsers(q, showExt) {
    const qq = (q || "").trim().toLowerCase();
    return G.users.filter((u) => u.st !== "퇴사" && (showExt || u.kind !== "X") && (!qq || (u.nm + u.email + G.dept(u.dept).nm + u.pos + u.duty + (u.org || "")).toLowerCase().includes(qq)));
  }

  function openDirSearch(initial) {
    if (!GWU.includes(role)) { toast("외부직원은 임직원 검색을 사용할 수 없습니다"); return; }
    let q = initial || "";
    let showExt = false;
    const root = document.createElement("div");
    root.className = "dir-pop";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "임직원 검색");
    const paint = () => {
      const L = matchUsers(q, showExt).slice(0, 40);
      root.querySelector(".box-b").innerHTML = L.length
        ? L.map((u) => {
            const ext = u.kind === "X";
            const sub = esc(G.dept(u.dept).nm + (ext ? " · " + (u.org || "") : " · " + u.pos + (u.duty && u.duty !== "-" ? " · " + u.duty : "")));
            return `<div class="row dir-pop-row" data-uid="${u.id}" ${ext ? "data-ext=1" : ""}>${avatar(u, 36)}<button type="button" class="info" data-open="${u.id}" ${ext ? "data-ext=1" : ""}><span class="nm">${esc(u.nm)}${ext ? ' <span class="badge kind-X">외부</span>' : u.kind === "C" ? ' <span class="badge kind-C">계약</span>' : ""}</span><span class="sub">${sub}<br>${esc(u.email)}${ext ? "" : " · 내선 " + esc(u.ext)}</span></button><span class="dir-pop-acts"><button type="button" class="btn sm" data-mail="${u.id}" title="메일 보내기">✉ 메일</button>${ext ? "" : `<button type="button" class="btn sm" data-msg="${u.id}" title="쪽지 보내기">💬 쪽지</button>`}</span></div>`;
          }).join("")
        : `<div class="empty">${q ? "검색 결과가 없습니다" : "이름 · 부서 · 직급 · 이메일로 검색하세요"}</div>`;
    };
    root.innerHTML = `<div class="box"><div class="box-h"><input class="inp" id="dirPopQ" placeholder="이름 · 부서 · 직급 · 이메일" value="${esc(q)}" autocomplete="off"><label style="font-size:11.5px;white-space:nowrap;color:var(--muted)"><input type="checkbox" id="dirPopExt" style="accent-color:var(--ink)"> 외부</label><button type="button" class="close" data-close aria-label="닫기">×</button></div><div class="box-b"></div></div>`;
    document.body.appendChild(root);
    paint();
    const inp = root.querySelector("#dirPopQ");
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
    const close = () => root.remove();
    root.addEventListener("click", (e) => {
      if (e.target === root || e.target.closest("[data-close]")) return close();
      const mailBtn = e.target.closest("[data-mail]");
      if (mailBtn) {
        const u = G.user(mailBtn.dataset.mail);
        if (!u) return;
        if (u.kind === "X") location.href = `mail.html?compose=1&email=${encodeURIComponent(u.email)}&name=${encodeURIComponent(u.nm)}`;
        else location.href = `mail.html?compose=1&to=${u.id}`;
        return;
      }
      const msgBtn = e.target.closest("[data-msg]");
      if (msgBtn) { location.href = `messages.html?compose=1&to=${msgBtn.dataset.msg}`; return; }
      const open = e.target.closest("[data-open]");
      if (!open) return;
      if (open.dataset.ext) { toast("외부직원은 스케줄·쪽지 대상이 아닙니다. 메일은 ✉ 메일로 보내세요."); return; }
      location.href = `directory.html?id=${open.dataset.open}`;
    });
    root.querySelector("#dirPopExt").addEventListener("change", (e) => { showExt = e.target.checked; paint(); });
    inp.addEventListener("input", () => { q = inp.value; paint(); });
    root.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

    const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ESC[ch]);
  window.GWUI = { events, schedView, role: () => role, me, qs, esc, shell, toast, allowed, avatar, tbd, fixed, isEmp: () => EMP.includes(role), openDirSearch };
})();
