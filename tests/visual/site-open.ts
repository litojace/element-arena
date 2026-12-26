import type { Page } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The website (apps/site, docs/website.md): static files apart from the
// game. The harness serves the game, so these tests serve the site from the
// repo by routing an address of its own to the files on disk.
export const SITE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../apps/site",
);
export const HOME = "https://site.test/";
/** The live site's Content-Security-Policy (docs/website.md, "Hosting"). */
export const CSP =
  "default-src 'self'; img-src 'self' data:; style-src 'self'; style-src-attr 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
export const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
};

/** Script errors and CSP refusals on the page under test. */
let errors: string[] = [];
/** This page's script errors and CSP refusals so far. */
export const siteErrors = () => errors;

export async function openSite(
  page: Page,
  hash = "",
  /** Rewrites the stylesheets on their way to the page (a browser without a feature). */
  css?: (text: string) => string,
) {
  errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  // Anything the live headers would block (a style, script or video), and
  // any file the page asks for that is not there.
  page.on("console", (m) => {
    if (
      /Content Security Policy|Refused to|Failed to load resource/i.test(
        m.text(),
      )
    )
      errors.push(m.text());
  });
  await page.route(`${HOME}**`, async (route) => {
    const url = new URL(route.request().url());
    let file = path.join(SITE, decodeURIComponent(url.pathname));
    if (file.endsWith("/")) file = path.join(file, "index.html");
    // config.js is written at deploy (tools/write-config.mjs): without its
    // values, as here, the site's pages run without accounts or counting.
    if (url.pathname === "/config.js" && !existsSync(file))
      return route.fulfill({
        body: "window.EA_CONFIG = {};",
        headers: { "content-type": "text/javascript" },
      });
    if (!file.startsWith(SITE) || !existsSync(file))
      return route.fulfill({ status: 404, body: "" });
    const headers = {
      "content-type": TYPES[path.extname(file)] ?? "application/octet-stream",
      "content-security-policy": CSP,
    };
    // Every stylesheet of the page (site.css, polish.css, backdrop.css).
    if (css && file.endsWith(".css"))
      return route.fulfill({
        body: css(readFileSync(file, "utf8")),
        headers,
      });
    await route.fulfill({
      path: file,
      headers: {
        "content-type": TYPES[path.extname(file)] ?? "application/octet-stream",
        "content-security-policy": CSP,
      },
    });
  });
  await page.goto(HOME + hash);
}
