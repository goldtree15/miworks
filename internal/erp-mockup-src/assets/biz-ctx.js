/* 사업·프로젝트·견적 화면 공유 컨텍스트 (ERP / 그룹웨어) */
(function () {
  function applyDemoStatus(role) {
    const demo = (window.ERP.projects || []).find((p) => p.no === "P2026-0022");
    if (demo) demo.st = { writer: "작성중", manager: "담당완료", admin: "팀장완료" }[role] || demo.st;
  }

  function startErp(pageKey) {
    if (!window.ERPUI) throw new Error("ERPUI missing");
    ERPUI.shell(pageKey);
    const role = ERPUI.role();
    applyDemoStatus(role);
    window.BizCtx = {
      mode: "erp",
      role,
      showMix: role === "admin",
      showAmtCols: true,
      crumbRoot: "ERP",
      titleQuote: "견적서",
      writeClass: "",
      mobileNote: false,
      paths: {
        business: "business.html",
        projects: "projects.html",
        quote: "quote.html",
        customers: "customers.html",
        inspect: "inspect.html",
      },
      toast: (m) => ERPUI.toast(m),
      qs: ERPUI.qs,
    };
    return true;
  }

  function startGw(pageKey, erpRoleMap) {
    if (!window.GWUI || !window.ERP) throw new Error("GWUI/ERP missing");
    const ok = GWUI.shell(pageKey);
    if (!ok) return false;
    const gwRole = GWUI.role();
    const role = (erpRoleMap && erpRoleMap[gwRole]) || { staff: "writer", leader: "manager", admin: "admin", contract: "writer", external: "writer" }[gwRole] || "writer";
    applyDemoStatus(role);
    // ERPUI stub so shared pages can call toast/role/qs
    window.ERPUI = {
      role: () => role,
      qs: GWUI.qs,
      toast: (m) => GWUI.toast(m),
      shell: () => {},
      user: () => ERP.users[ERP.roleUser[role]],
    };
    window.BizCtx = {
      mode: "gw",
      role,
      showMix: false,
      showAmtCols: false,
      crumbRoot: "그룹웨어 › 사업관리",
      titleQuote: "견적",
      writeClass: "pc-item",
      mobileNote: true,
      paths: {
        business: "biz-reg.html",
        projects: "biz-project.html",
        quote: "biz-quote.html",
        customers: "../erp/customers.html",
        inspect: "../erp/inspect.html",
      },
      toast: (m) => GWUI.toast(m),
      qs: GWUI.qs,
    };
    return true;
  }

  window.BizCtxApi = { startErp, startGw, applyDemoStatus };
})();
