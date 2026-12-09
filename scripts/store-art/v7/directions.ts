/**
 * Renders the v7 store-art directions for the owner to choose from
 * (nothing here is uploaded or committed as the live set):
 *
 *   npx tsx scripts/store-art/v7/directions.ts            # all
 *   DIRS=A,C npx tsx scripts/store-art/v7/directions.ts key   # key art only
 *   GUIDES=1 ...   draws Apple's art safe area on the key art
 *
 * Out (OUT_DIR, default store-art-v7/): <dir>-header.jpg, <dir>-search.jpg,
 * <dir>-shot-1..3.jpg and <dir>-sheet.jpg. Every page with words runs the
 * font-fallback check before its file is written.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium, type Page } from "playwright";
import { fontFallbacks } from "../../../tests/visual/font-fallback";
import { FORMATS, doc } from "./kit";
import { keyArt } from "./key-art";
import { SHOT_SIZE, shot, sheet, SHOT_SCENES } from "./shots";

const OUT = process.env.OUT_DIR ?? "store-art-v7";
const RAW = "app-store-screenshots/raw/iphone-medium";

async function noFallback(page: Page, what: string) {
  const bad = await fontFallbacks(page);
  if (bad.length)
    throw new Error(
      `${what}: fallback font for ${bad.map((b) => `"${b.missing}" in "${b.text}"`).join(", ")}`,
    );
}

async function main() {
  const what = process.argv.slice(2);
  const want = (k: string) => !what.length || what.includes(k);
  const dirs = (process.env.DIRS ?? "A,B,C").split(",");
  const guides = !!process.env.GUIDES;
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.PW_CHROMIUM || undefined,
  });
  const render = async (
    html: string,
    W: number,
    H: number,
    file: string,
    words: boolean,
  ) => {
    const page = await browser.newPage({
      viewport: { width: W, height: H },
      deviceScaleFactor: 1,
    });
    await page.setContent(html);
    await page.waitForLoadState("load");
    await page.evaluate(() =>
      Promise.all([
        document.fonts.ready,
        ...[...document.images].map((i) => i.decode().catch(() => {})),
      ]),
    );
    if (words) await noFallback(page, file);
    writeFileSync(file, await page.screenshot({ type: "jpeg", quality: 93 }));
    console.log(file);
    await page.close();
  };
  for (const d of dirs) {
    if (want("key"))
      for (const f of FORMATS)
        await render(
          doc(f.width, f.height, keyArt(d, f, guides)),
          f.width,
          f.height,
          `${OUT}/${d}-${f.name}${guides ? "-guides" : ""}.jpg`,
          false,
        );
    if (want("shots"))
      for (const [i, scene] of SHOT_SCENES.entries()) {
        const raw = `${RAW}/${i + 1}-${scene}.png`;
        if (!existsSync(raw))
          throw new Error(
            `${raw} missing: capture it first (scripts/app-store, DEVICES=iphone-medium SCENES=${SHOT_SCENES.join(",")})`,
          );
        await render(
          doc(
            SHOT_SIZE.width,
            SHOT_SIZE.height,
            shot(
              d,
              i,
              `data:image/png;base64,${readFileSync(raw).toString("base64")}`,
            ),
          ),
          SHOT_SIZE.width,
          SHOT_SIZE.height,
          `${OUT}/${d}-shot-${i + 1}.jpg`,
          true,
        );
      }
    if (want("sheet")) {
      const img = (n: string) =>
        `data:image/jpeg;base64,${readFileSync(`${OUT}/${d}-${n}.jpg`).toString("base64")}`;
      const s = sheet(d, img);
      await render(
        doc(s.width, s.height, s.html),
        s.width,
        s.height,
        `${OUT}/${d}-sheet.jpg`,
        true,
      );
    }
  }
  await browser.close();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
