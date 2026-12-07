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
 * The rig is found by photographing its canvas alone, on a flat colour.
 */
/** How far (art units) the lowest point may sit from the centre line: idle
 * wiggles (Shadopus's tentacles) move it by about this much. The dark core
 * is about 8.7 units tall each side of the line. */
const SLACK = 2;

/** Shown alone on a flat key colour: the rig's canvas and nothing else,
 * so nothing that moves behind it (the den, a glide still running on a
 * slow renderer) can pass for its feet. */
const KEY = [255, 0, 255] as const;
const ALONE = `html, body { background: rgb(${KEY.join(",")}) !important; }
  body * { visibility: hidden !important; animation: none !important; }
  #lobby-fighter-art > canvas { visibility: visible !important; }`;

async function lowestRow(page: Page, shot: Buffer) {
  return page.evaluate(
    async ([src, key]) => {
      const im = new Image();
      im.src = src;
      await im.decode();
      const c = document.createElement("canvas");
      c.width = im.naturalWidth;
      c.height = im.naturalHeight;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      for (let row = c.height - 1; row >= 0; row--) {
        let n = 0;
        for (let col = 0; col < c.width; col++) {
          const i = (row * c.width + col) * 4;
          const diff =
            Math.abs(d[i] - key[0]) +
            Math.abs(d[i + 1] - key[1]) +
            Math.abs(d[i + 2] - key[2]);
          if (diff > 60) n++;
        }
        if (n >= 4) return row;
      }
      return -1;
    },
    [`data:image/png;base64,${shot.toString("base64")}`, [...KEY]] as const,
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
      const alone = await page.addStyleTag({ content: ALONE });
      const shot = await page.screenshot({ clip, animations: "disabled" });
      await alone.evaluate((tag) => tag.remove());
      const row = await lowestRow(page, shot);
      if (process.env.FEET_DUMP) {
        const { writeFileSync } = await import("node:fs");
        writeFileSync(`${process.env.FEET_DUMP}/${id}.png`, shot);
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
