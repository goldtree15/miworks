BizCtxApi.startGw("biz-project");
if (window.BizCtx && /groupware-mockup-src/.test(location.pathname)) {
  BizCtx.paths.customers = "../erp-mockup-src/customers.html";
  BizCtx.paths.inspect = "../erp-mockup-src/inspect.html";
}
