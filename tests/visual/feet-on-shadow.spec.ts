import { expect, test, type Page } from "@playwright/test";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { footprint, groundDrop } from "../../apps/client/src/ground";
import { openLobby, snap } from "./helpers";

/**
 * Every champion's feet stand in the middle of its shadow (owner, 6 Dec:
 * "phải chắc chắn rằng chân của tướng đứng ngay giữa phần shadow đậm"):
 * on the Lobby's stage, the lowest point of the live rig at rest (feet,
 * tentacle tips, talons, a floater's tip at the bottom of its bob) lies on
 * the centre line of the shadow under it, both the stage's two-tone floor
 * (.lobby-floor) and the art's own soft shadow, for the whole roster. A new
 * champion that fails prints the `groundDrop` to set in ground.ts.
 *
 * The rig is found by what it adds to the picture: the stage photographed
 * with its canvas and without.
 */
/** How far (art units) the lowest point may sit from the centre line: idle
 * wiggles (Shadopus's tentacles) move it by about this much. The dark core
 * is about 8.7 units tall each side of the line. */
const SLACK = 2;

async function lowestRow(page: Page, on: Buffer, off: Buffer) {
  return page.evaluate(
    async ([a, b]) => {
      const pixels = async (src: string) => {
        const im = new Image();
        im.src = src;
        await im.decode();
        const c = document.createElement("canvas");
        c.width = im.naturalWidth;
        c.height = im.naturalHeight;
        const g = c.getContext("2d", { willReadFrequently: true })!;
        g.drawImage(im, 0, 0);
        return { d: g.getImageData(0, 0, c.width, c.height).data, w: c.width };
      };
      const [x, y] = [await pixels(a), await pixels(b)];
      const h = x.d.length / 4 / x.w;
      for (let row = h - 1; row >= 0; row--) {
        let n = 0;
        for (let col = 0; col < x.w; col++) {
          const i = (row * x.w + col) * 4;
          const diff =
            Math.abs(x.d[i] - y.d[i]) +
            Math.abs(x.d[i + 1] - y.d[i + 1]) +
            Math.abs(x.d[i + 2] - y.d[i + 2]);
          if (diff > 60) n++;
        }
        if (n >= 4) return row;
      }
      return -1;
    },
    [
      `data:image/png;base64,${on.toString("base64")}`,
      `data:image/png;base64,${off.toString("base64")}`,
    ],
  );
}

test("every champion's feet stand in the middle of its shadow on the Lobby's stage", async ({
  browser,
}, info) => {
  test.setTimeout(240_000);
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  try {
    const page = await context.newPage();
    // At rest: the rig holds one pose (Settings → Reduce motion).
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openLobby(page);
    const art = page.locator("#lobby-fighter-art");
    await expect(art).toHaveClass(/is-ready/, { timeout: 30_000 });
    const seen = new Map<string, number>();
    const problems: string[] = [];
    for (let i = 0; i < FIGHTER_IDS.length; i++) {
      const id = (await art.getAttribute("data-preview-champion"))!;
      await expect(art).toHaveClass(/is-ready/, { timeout: 30_000 });
      // Its art for this champion, and a frame drawn.
      await expect(art.locator(`svg[data-fighter="${id}"]`)).toHaveCount(1);
      await page.waitForTimeout(500);
      const g = await page.evaluate(() => {
        const r = (s: string) =>
          document.querySelector(s)!.getBoundingClientRect();
        const floor = r("#lobby-fighter > .lobby-floor"),
          shadow = r("#lobby-fighter-art .fighter-shadow"),
          box = r("#lobby-fighter-art");
        return {
          floorY: floor.y + floor.height / 2,
          shadowY: shadow.y + shadow.height / 2,
          shadowRx: shadow.width / 2,
          x: box.x,
          w: box.width,
        };
      });
      const unit = g.shadowRx / footprint(id as never);
      // The stage's floor and the art's shadow are one: centred alike.
      expect
        .soft(Math.abs(g.floorY - g.shadowY), `${id}: floor and shadow`)
        .toBeLessThan(1.5);
      // From 40 units above the line to 20 below: the feet, not the head.
      const top = Math.round(g.floorY - 40 * unit);
      const clip = {
        x: Math.round(g.x),
        y: top,
        width: Math.round(g.w),
        height: Math.round(60 * unit),
      };
      const on = await page.screenshot({ clip });
      await art
        .locator(":scope > canvas")
        .evaluate((c) => ((c as HTMLElement).style.visibility = "hidden"));
      const off = await page.screenshot({ clip });
      await art
        .locator(":scope > canvas")
        .evaluate((c) => ((c as HTMLElement).style.visibility = ""));
      const row = await lowestRow(page, on, off);
      if (process.env.FEET_DUMP) {
        const { writeFileSync } = await import("node:fs");
        writeFileSync(`${process.env.FEET_DUMP}/${id}-on.png`, on);
        writeFileSync(`${process.env.FEET_DUMP}/${id}-off.png`, off);
      }
      expect.soft(row, `${id}: the rig is drawn`).toBeGreaterThan(0);
      const off_ = (top + row + 0.5 - g.floorY) / unit;
      seen.set(id, off_);
      if (Math.abs(off_) > SLACK)
        problems.push(
          `${id}: lowest point ${off_.toFixed(1)} units ${off_ > 0 ? "below" : "above"} the shadow's centre; set groundDrop to about ${(groundDrop(id as never) + off_).toFixed(1)} in ground.ts`,
        );
      await page.click('[data-lobby-step="1"]');
    }
    expect([...seen.keys()].sort()).toEqual([...FIGHTER_IDS].sort());
    console.log([...seen].map(([id, v]) => `${id} ${v.toFixed(2)}`).join("\n"));
    expect(problems).toEqual([]);
    await snap(page, info, "feet-on-shadow-last");
  } finally {
    await context.close();
  }
});
