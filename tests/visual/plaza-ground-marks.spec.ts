import { expect, test } from "@playwright/test";
import { openPlaza } from "./helpers";

/**
 * Your fighter's gold ring in the Plaza lies on the same ground point as its
 * shadow and its Aura (plaza-ground-marks.ts; owner, 16 Dec: on Shadopus
 * the ring sat 6 px above the shadow and the Halo aura). Measured on the
 * canvas itself: every ellipse the frame draws, with its transform.
 */
/** An aura with an ellipse round its very middle: the dark floor in the Candy
 *  ring's hole (skins/auras/aura-kit.ts, holeShade), and its color. */
const AURA = "candy-aura";
const HOLE = "rgba(23, 19, 43, ";
const CHAMPIONS = ["shadopus", "glacelle", "halcyra", "wombolder", "voltkit"];

test("your gold ring shares the shadow's and the Aura's centre", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const w = window as any;
    w.__ellipses = null;
    const draw = CanvasRenderingContext2D.prototype.ellipse;
    CanvasRenderingContext2D.prototype.ellipse = function (
      x: number,
      y: number,
      rx: number,
      ry: number,
      ...rest: any[]
    ) {
      if (w.__ellipses) {
        const m = this.getTransform();
        w.__ellipses.push({
          cx: m.a * x + m.c * y + m.e,
          cy: m.b * x + m.d * y + m.f,
          rx: rx * Math.hypot(m.a, m.b),
          fill: String(this.fillStyle),
          stroke: String(this.strokeStyle),
        });
      }
      return draw.call(this, x, y, rx, ry, ...rest);
    };
  });
  const errors = await openPlaza(page);
  for (const character of CHAMPIONS) {
    await page.evaluate(
      ([character, aura]) => {
        const w = window as any;
        w.__plazaWorld.updateProfile("local", { character });
        Object.assign(w.__plaza.P, { character, aura });
      },
      [character, AURA],
    );
    await page.waitForTimeout(500);
    const drawn = await page.evaluate(async () => {
      const w = window as any;
      w.__ellipses = [];
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      const all = w.__ellipses;
      w.__ellipses = null;
      return all as {
        cx: number;
        cy: number;
        rx: number;
        fill: string;
        stroke: string;
      }[];
    });
    const ring = drawn.find((e) => e.stroke === "#ffd65b");
    expect(ring, `${character}: your ring drawn`).toBeTruthy();
    // Only marks centred on this fighter: others walk by (a passer-by's
    // shadow 73 px off was once taken for yours). The off-centre ring this
    // guards against sat 2–6 px from its shadow, well inside this window.
    const near = drawn.filter(
      (e) => Math.abs(e.cx - ring!.cx) < 20 && Math.abs(e.cy - ring!.cy) < 20,
    );
    const shadow = near.find(
      (e) => e.fill === "[object CanvasGradient]" && e.rx > 1,
    );
    const aura = near.find((e) => e.fill.startsWith(HOLE));
    expect(shadow, `${character}: shadow drawn`).toBeTruthy();
    expect(aura, `${character}: aura drawn`).toBeTruthy();
    for (const [what, e] of [
      ["shadow", shadow!],
      ["aura", aura!],
    ] as const) {
      expect(
        Math.abs(ring!.cx - e.cx),
        `${character}: ring vs ${what} x`,
      ).toBeLessThan(0.5);
      expect(
        Math.abs(ring!.cy - e.cy),
        `${character}: ring vs ${what} y`,
      ).toBeLessThan(0.5);
    }
  }
  expect(errors).toEqual([]);
});
