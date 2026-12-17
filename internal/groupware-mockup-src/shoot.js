// Usage: NODE_PATH=<dir with playwright-core> node shoot.js <outdir> [only-file.png]
const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const OUT = process.argv[2] || path.join(__dirname, "shots");
const only = process.argv[3] || null;
const desktop = [
  ["dashboard.html?role=staff", "01-dashboard.png"],
  ["biz-reg.html?role=staff", "20-biz-reg.png"],
  ["biz-project.html?role=staff", "21-biz-project.png"],
  ["biz-quote.html?role=staff", "22-biz-quote.png"],
  ["todo.html?role=staff", "23-todo-staff.png"],
  ["todo.html?role=admin", "24-todo-admin.png"],
  ["employees.html?role=admin&new=1", "02-employees.png"],
  ["employees.html?role=admin&id=C25001&tab=appt", "03-employee-appoint.png"],
  ["leave.html?role=staff&tab=req", "04-leave.png"],
  ["leave.html?role=admin&tab=status", "05-leave-status.png"],
  ["leave.html?role=staff&tab=cal", "06-leave-calendar.png"],
  ["approval.html?role=staff&mode=new", "07-approval-draft.png"],
  ["approval.html?role=leader", "08-approval-box.png"],
  ["approval.html?role=leader&doc=AP-2612-0031", "09-approval-detail.png"],
  ["schedule.html?role=leader", "10-schedule-gantt.png"],
  ["dashboard.html?role=staff&search=1", "11-directory.png"],
  ["directory.html?role=staff&id=E19003", "12-directory-detail.png"],
  ["messages.html?role=staff", "13-messages.png"],
  ["myinfo.html?role=staff", "14-myinfo-schedule.png"],
  ["org.html?role=admin", "15-organization.png"],
  ["board.html?role=admin", "16-board-notice.png"],
  ["board.html?role=staff&tab=perf&id=21", "17-board-performance.png"],
  ["dashboard.html?role=external", "18-role-external.png"],
  ["dashboard.html?role=contract", "19-role-contract.png"],
  ["inquiry.html?role=admin", "29-inquiry-list.png"],
  ["inquiry.html?role=admin&id=IQ-2612-0005&reply=1", "30-inquiry-reply.png"],
  ["cms.html?role=admin&tab=hero", "31-cms-hero.png"],
  ["cms.html?role=admin&tab=about", "32-cms-about.png"],
  ["assets.html?role=admin&tab=ledger", "33-assets-ledger.png"],
  ["assets.html?role=admin&tab=lend", "34-assets-lend.png"],
  ["assets.html?role=admin&tab=license", "35-assets-license.png"],
  ["audit.html?role=admin", "36-audit-log.png"],
  ["audit.html?role=admin&tab=month", "37-audit-month.png"],
];
const mobile = [
  ["dashboard.html?role=staff", "m-01-dashboard.png"],
  ["leave.html?role=staff&tab=req", "m-02-leave-request.png"],
  ["approval.html?role=leader", "m-03-approval-box.png"],
  ["approval.html?role=leader&doc=AP-2612-0022", "m-04-approval-detail.png"],
  ["dashboard.html?role=staff&search=1", "m-05-directory.png"],
  ["messages.html?role=staff", "m-06-messages.png"],
  ["myinfo.html?role=staff", "m-07-my-schedule.png"],
  ["board.html?role=staff", "m-08-notice.png"],
  ["biz-reg.html?role=staff", "m-09-biz-reg.png"],
  ["biz-project.html?role=staff", "m-10-biz-project.png"],
  ["biz-quote.html?role=staff", "m-11-biz-quote.png"],
  ["todo.html?role=staff", "m-12-todo.png"],
  ["employees.html?role=admin", "m-pc-only.png"],
];

async function shoot(browser, url, out, viewport) {
  if (only && only !== out) return;
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const [file, query] = url.split("?");
  const role = new URLSearchParams(query || "").get("role") || "staff";
  await page.addInitScript((r) => { localStorage.setItem("gw-role", r); }, role);
  await page.goto("file://" + path.join(__dirname, file) + (query ? "?" + query : ""), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  if ((query || "").includes("search=1")) {
    await page.waitForSelector(".dir-pop", { timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
  await page.screenshot({ path: path.join(OUT, out), fullPage: true });
  if (errors.length) console.error(out, "ERRORS:", errors);
  else console.log("ok", out);
  await ctx.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: "/usr/local/bin/google-chrome" });
  for (const [url, out] of desktop) await shoot(browser, url, out, { width: 1440, height: 900 });
  for (const [url, out] of mobile) await shoot(browser, url, out, { width: 360, height: 780 });
  await browser.close();
})();
