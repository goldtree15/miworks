// Usage: NODE_PATH=<dir with playwright-core> node shoot.js <outdir> [only-file.png]
const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const OUT = process.argv[2] || path.join(__dirname, "shots");
const only = process.argv[3] || null;
const shots = [
  ["index.html", "01-login.png", null],
  ["dashboard.html?role=writer", "02-dashboard.png", null],
  ["business.html?role=writer&new=1", "03-business.png", null],
  ["projects.html?role=manager&new=1", "04-projects.png", null],
  ["quote.html?role=writer", "05-quote-writer.png", null],
  ["quote.html?role=manager", "06-quote-manager.png", null],
  ["quote.html?role=admin", "07-quote-admin.png", null],
  ["inspect.html?role=admin", "08-inspect.png", null],
  ["tax.html?role=admin", "09-tax-classification.png", null],
  ["items.html?role=admin&upload=1", "10-item-codes.png", null],
  ["customers.html?role=admin", "11-customers.png", null],
  ["construction.html?role=admin", "12-construction-ratio.png", null],
  ["quote.html?role=admin&status=검수완료", "13-quote-tax-date.png", null],
  ["customers.html?role=admin", "14-customer-detail.png", { el: ".drawer", scale: 2 }],
  ["quote.html?role=writer&dl=S-0201&preview=1", "15-quote-line-excel.png", null],
  ["permissions.html", "16-erp-permissions.png", null],
  ["audit.html", "17-audit-log.png", null],
  ["tax-invoice.html", "18-tax-invoice.png", null],
  ["dashboard.html", "19-pc-only-mobile.png", { mobile: true }],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: "/usr/local/bin/google-chrome" });
  for (const [url, out, opt] of shots) {
    if (only && only !== out) continue;
    const mobile = opt && opt.mobile;
    const ctx = await browser.newContext({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      deviceScaleFactor: (opt && opt.scale) || 1,
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => localStorage.setItem("erp-role", "admin"));
    await page.goto("file://" + path.join(__dirname, url.split("?")[0]) + (url.includes("?") ? "?" + url.split("?")[1] : ""), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    if (!mobile) await page.addStyleTag({ content: ".topbar{position:relative!important}.drawer{position:relative!important;top:0!important}" });
    if (opt && opt.el) await page.locator(opt.el).first().screenshot({ path: path.join(OUT, out) });
    else await page.screenshot({ path: path.join(OUT, out), fullPage: !mobile });
    if (errors.length) console.error(out, "ERRORS:", errors);
    else console.log("ok", out);
    await ctx.close();
  }
  await browser.close();
})();
