import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fontFallbacks } from "./font-fallback";

/**
 * The font-fallback check itself (font-fallback.ts): it must see a
 * Vietnamese letter drawn in the system's font when only a font's Latin
 * half is loaded (the 20-heritage post, 8 Dec), and stay quiet when both
 * halves are, for Spanish, and for CJK and emoji, which the phone's fonts
 * draw by design (docs/localization.md, "Fonts").
 */

const FONTS: Record<string, string> = {
  "archivo-latin":
    "apps/client/public/assets/fonts/archivo-latin-wght-normal.woff2",
  "archivo-vi":
    "apps/client/src/themes/poster/fonts/archivo-vietnamese-wght-normal.woff2",
  "anton-latin": "apps/client/public/assets/fonts/anton-latin-400-normal.woff2",
  "anton-vi":
    "apps/client/src/themes/poster/fonts/anton-vietnamese-400-normal.woff2",
};
const VI_RANGE =
  "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB";
const LATIN_RANGE =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";

async function page(p: Page, halves: string[], body: string) {
  await p.route("https://fonts.test/**", (route) => {
    const file = FONTS[route.request().url().split("/").pop()!];
    return file
      ? route.fulfill({ body: readFileSync(file), contentType: "font/woff2" })
      : route.fulfill({ body: "<!doctype html>", contentType: "text/html" });
  });
  const face = (family: string, file: string) =>
    `@font-face { font-family: ${family}; font-weight: 100 900; src: url(https://fonts.test/${file}); unicode-range: ${file.endsWith("-vi") ? VI_RANGE : LATIN_RANGE}; }`;
  const css = halves
    .map((h) => face(h.startsWith("anton") ? "Anton" : "Archivo", h))
    .join("\n");
  await p.goto("https://fonts.test/");
  await p.setContent(
    `<style>${css} body { font: 600 32px Archivo, sans-serif; } h1 { font: 400 60px Anton, sans-serif; }</style>${body}`,
  );
}

const HERITAGE = `<h1>Hồn Việt</h1><p>Lumoth as Đèn Lồng Hội An: the silk lanterns of Hội An's old town.</p>`;

test("a Vietnamese line with only the Latin half loaded falls back", async ({
  page: p,
}) => {
  await page(p, ["archivo-latin", "anton-latin"], HERITAGE);
  const found = await fontFallbacks(p);
  expect(found.map((f) => f.where)).toEqual(["h1", "p"]);
  for (const f of found) expect(f.fonts.some((u) => !u.custom)).toBe(true);
  expect(found[1].missing).toBe("Đồộ");
});

test("with the Vietnamese half too, nothing falls back", async ({
  page: p,
}) => {
  await page(
    p,
    ["archivo-vi", "archivo-latin", "anton-vi", "anton-latin"],
    HERITAGE,
  );
  expect(await fontFallbacks(p)).toEqual([]);
});

test("Spanish needs only the Latin half", async ({ page: p }) => {
  await page(
    p,
    ["archivo-latin", "anton-latin"],
    `<h1>¡Señal!</h1><p>¿Añadir a tu equipo? Pequeño, rápido y único · 3 × 2 — “sí”…</p>`,
  );
  expect(await fontFallbacks(p)).toEqual([]);
});

test("CJK, emoji and the arrows may use the system's fonts; a letter may not", async ({
  page: p,
}) => {
  await page(
    p,
    ["archivo-latin"],
    `<p>你好 Arena</p><p>アリーナ 🎉</p><p>레벨 3 → 4</p><p class="bad">Đ ok</p>`,
  );
  const found = await fontFallbacks(p);
  expect(found.map((f) => f.where)).toEqual(["p.bad"]);
});

test("hidden text is skipped", async ({ page: p }) => {
  await page(
    p,
    ["archivo-latin"],
    `<p style="display:none">Hội An</p><p style="visibility:hidden">Đ</p>`,
  );
  expect(await fontFallbacks(p)).toEqual([]);
});

test("line breaks don't count; words in the system's sans do", async ({
  page: p,
}) => {
  await page(
    p,
    ["archivo-latin"],
    `<p class="ok">\n  You\n  <b>Me</b>\n</p><p class="sans" style="font-family: sans-serif">tester · YOU</p>`,
  );
  const found = await fontFallbacks(p);
  expect(found.map((f) => [f.where, f.missing])).toEqual([
    ["p.sans", "tesr·YOU"],
  ]);
});

test("it names the letters that fell back", async ({ page: p }) => {
  await page(p, ["archivo-latin"], `<p>Lồng Hội An</p>`);
  const [f] = await fontFallbacks(p);
  expect(f.missing).toBe("ồộ");
});

/**
 * A line that leaves while the check reads it, as the loading curtain's
 * status does when it changes: what is still there is read afresh. `when`
 * is the side of the page's own list of marked elements it leaves on.
 */
for (const when of ["before", "after"] as const)
  test(`words that leave just ${when} they are listed are read again`, async ({
    page: p,
  }) => {
    await page(
      p,
      ["archivo-latin"],
      `<p class="going">Old</p><p class="stays">Hội An</p>`,
    );
    await p.evaluate((when) => {
      const list = document.querySelectorAll.bind(document);
      document.querySelectorAll = ((selector: string) => {
        const leave = () => list(".going").forEach((e) => e.remove());
        if (when === "before") leave();
        const found = list(selector);
        leave();
        return found;
      }) as typeof document.querySelectorAll;
    }, when);
    const found = await fontFallbacks(p);
    expect(found.map((f) => [f.where, f.missing])).toEqual([["p.stays", "ộ"]]);
  });

test("a page that never holds still says so", async ({ page: p }) => {
  await page(p, ["archivo-latin"], `<p class="going">Old</p>`);
  await p.evaluate(() => {
    const list = document.querySelectorAll.bind(document);
    document.querySelectorAll = ((selector: string) => {
      const found = list(selector);
      list(".going").forEach((e) => e.replaceWith(e.cloneNode(true)));
      return found;
    }) as typeof document.querySelectorAll;
  });
  await expect(fontFallbacks(p)).rejects.toThrow(/kept changing/);
});
