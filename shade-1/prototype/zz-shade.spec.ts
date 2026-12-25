import { test } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
import { ENDS, NO_INSET, PHONE, playOut, settled } from "./ends";
import { measure } from "../../tests/visual/word-contrast";
const OUT = process.env.OUT!, S = process.env.S!;
const css = JSON.parse(readFileSync(`${S}/shade.json`, "utf8")) as Record<string, string>;
const [W, H] = (process.env.VIEW ?? "852x393").split("x").map(Number) as [number, number];
const LANG = (process.env.LOOK_LANG ?? "vi") as any;
for (const entry of (process.env.ENDS ?? "ffa-first,teams-loss,raid-clear").split(",")) {
  const [name, court] = entry.split("@");
  test(entry, async ({ browser }) => {
    test.setTimeout(300000);
    mkdirSync(OUT, { recursive: true });
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: process.env.LEVEL === "calm" ? "reduce" : "no-preference" });
    if (process.env.LEVEL === "low") await context.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
    const page = await context.newPage();
    await playOut(page, ENDS.find((x) => x.name === name)!, { inset: NO_INSET, lang: LANG, court } as any);
    await settled(page, 6000);
    const id = `${name}${court ? `@${court}` : ""}-${W}`;
    const says = async (d: string) => {
      await page.screenshot({ path: `${OUT}/${id}-${d}.png`, animations: "disabled" });
      const poor = await measure(page, d);
      console.log(id, d, poor.length ? poor.join("\n   ") : "contrast ok");
    };
    if (!process.env.SKIP_TODAY) await says("today");
    await page.evaluate(() => {
      const from = document.querySelector<HTMLCanvasElement>(".rx .rx-ground")!;
      // Down by halves, then up again by halves: soft without canvas filters.
      const at = (src: CanvasImageSource, w: number, h: number) => {
        const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
        const x = c.getContext("2d")!; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, c.width, c.height); return c;
      };
      const w = 852 / 2, h = (w * from.height) / from.width;
      let c = at(from, w, h);
      const steps = 4;
      for (let i = 1; i <= steps; i++) c = at(c, w / 2 ** i, h / 2 ** i);
      for (let i = steps - 1; i >= 0; i--) c = at(c, w / 2 ** i, h / 2 ** i);
      c.className = "rx-soft"; c.style.display = "none"; from.after(c);
    });
    for (const d of Object.keys(css)) {
      const tag = await page.addStyleTag({ content: css[d]! + (css[d]!.includes(".rx-soft") ? ".rx-soft{display:block!important}" : "") });
      await says(d);
      if (process.env.DETAILS) {
        await page.locator("#result-details").tap();
        await page.locator(".rx-sheet").waitFor();
        await page.waitForTimeout(500);
        await page.screenshot({ path: `${OUT}/${id}-${d}-details.png`, animations: "disabled" });
        await page.locator(".rx-sheet [data-ui-close]").first().tap();
        await page.waitForTimeout(500);
      }
      await tag.evaluate((el) => (el as Element).remove());
    }
    await context.close();
  });
}
