// Screenshots each demo at a phone held upright (390x844), a phone held
// sideways (844x390) and a desktop (1440x900), first screen and whole page,
// and runs the repo's font-fallback check (tests/visual/font-fallback.ts).
// Each page is wrapped in the skeleton the Artifact host adds (doctype,
// viewport-fit=cover, no body margin). Run from the repo root:
//   npx tsx .coordinator-shots/site-demos/tools/shoot.ts [demo...] [--out dir]
import { createServer } from "node:http";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import {
  fontFallbacks,
  describeFallback,
} from "../../../tests/visual/font-fallback.ts";

const here = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const outAt = args.indexOf("--out");
const out = outAt >= 0 ? args.splice(outAt, 2)[1] : path.join(here, "shots");
const demos = args.length ? args : ["cinematic", "sticker", "roster", "store"];
const SIZES = [
  ["phone", 390, 844],
  ["landscape", 844, 390],
  ["desktop", 1440, 900],
] as const;
const TYPES: Record<string, string> = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
};
const skeleton = (body: string) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>${body}</html>`;

const server = createServer((req, res) => {
  const rel = decodeURIComponent((req.url ?? "/").split("?")[0]).replace(
    /\/$/,
    "/index.html",
  );
  const file = path.join(here, rel);
  if (!file.startsWith(here) || !existsSync(file))
    return res.writeHead(404).end(`not found: ${rel}`);
  const ext = path.extname(file);
  const body = readFileSync(file);
  res.writeHead(200, {
    "content-type": TYPES[ext] ?? "application/octet-stream",
  });
  res.end(ext === ".html" ? skeleton(body.toString()) : body);
}).listen(0);
const port = (server.address() as { port: number }).port;

mkdirSync(out, { recursive: true });
// The repo pins its own Playwright: use the cloud container's Chromium (CLAUDE.md, "Running tests quickly").
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
let failed = false;
for (const demo of demos) {
  for (const [size, width, height] of SIZES) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`http://localhost:${port}/${demo}/`, {
      waitUntil: "networkidle",
    });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(2800); // the hero's entrance
    await page.screenshot({ path: `${out}/${demo}-${size}.png` });
    const full = await page.evaluate(
      () => document.documentElement.scrollHeight,
    );
    for (let y = 0; y < full; y += height) {
      await page.evaluate((top) => scrollTo(0, top), y);
      await page.waitForTimeout(80);
    }
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForLoadState("networkidle");
    await page.screenshot({
      path: `${out}/${demo}-${size}-full.png`,
      fullPage: true,
    });
    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    const fallbacks = await fontFallbacks(page);
    const problems = [
      ...errors.map((e) => `script error: ${e}`),
      ...(sideways > 0 ? [`scrolls sideways by ${sideways}px`] : []),
      ...fallbacks.map((f) => `font fallback: ${describeFallback(f)}`),
    ];
    if (problems.length) failed = true;
    console.log(
      `${demo} ${size} ${width}x${height}: page ${full}px, ${problems.length ? problems.join("; ") : "ok (no fallback, no sideways scroll, no errors)"}`,
    );
    await page.close();
  }
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
