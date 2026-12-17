// Usage: node shoot.js <outdir> [only-file.png] [lang]   (lang: "ko" default, "en" captures ./en/*.html)
const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const OUT = process.argv[2] || path.join(__dirname, "shots");
const only = process.argv[3] && process.argv[3] !== "all" ? process.argv[3] : null;
const SRC = process.argv[4] === "en" ? path.join(__dirname, "en") : __dirname;
const pages = [
  ["index.html", "01-main.png"],
  ["about.html", "02-about.png"],
  ["capabilities.html", "03-capabilities.png"],
  ["partners.html", "04-partners.png"],
  ["contact.html", "05-contact.png"],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: "/usr/local/bin/google-chrome" });
  const shoot = async (file, out, viewport, scale) => {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: scale });
    const page = await ctx.newPage();
    await page.goto("file://" + path.join(SRC, file), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    // Sticky header would repeat in full-page stitching; pin it to the top for capture.
    await page.addStyleTag({ content: ".site-header{position:relative!important}" });
    await page.screenshot({ path: path.join(OUT, out), fullPage: true });
    await ctx.close();
  };
  for (const [file, out] of pages) {
    if (!only || only === out) await shoot(file, out, { width: 1440, height: 900 }, 1);
  }
  if (!only || only === "01-main-mobile.png") await shoot("index.html", "01-main-mobile.png", { width: 390, height: 844 }, 2);
  await browser.close();
})();
