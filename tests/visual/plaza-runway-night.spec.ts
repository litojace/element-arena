import { expect, test, type Page } from "@playwright/test";
import { openPlaza } from "./helpers";

// At night the runway's spotlights light whoever stands in them: the body
// is drawn again over the darkened scene, part way to daylight
// (plaza-scene.ts drawSpotlightsNight). That second stamp must be the very
// picture the body drew this frame. It used to be the upright sprite while
// the body was drawn on its parts rig (walking, breathing or posing), so a
// Runway Model posing on the star showed twice, offset (owner, 19 Dec).

const PHONE = { width: 844, height: 390 };
/** Night (Plaza time of day: 0.42 is midday). */
const NIGHT = 0.95;
/** The relight's strength at full night (0.6 · night, night = 1): matched
 *  exactly, since other things fade through nearby alphas (an icon over
 *  the stage once read 0.5926). */
const RELIGHT_ALPHA = 0.6;
/** The runway's star, where a Runway Model poses. */
const STAR = { x: 1350, y: 400 };

interface Stamp {
  key: string;
  alpha: number;
  op: string;
  near: boolean;
}

/**
 * Every image the Plaza canvas stamps over a few frames: what, where (the
 * whole transform and rectangle) and how, and whether it lands on body `b`.
 */
async function stamps(page: Page, frames = 4): Promise<Stamp[]> {
  return page.evaluate(async (frames) => {
    const p = (window as any).__plaza,
      b = p.P,
      cv = document.getElementById("pz-cv") as HTMLCanvasElement,
      rect = cv.getBoundingClientRect(),
      k = cv.width / rect.width,
      at = p.worldClient(b.x, b.y - 40),
      dx0 = (at.x - rect.left) * k,
      dy0 = (at.y - rect.top) * k,
      reach = 84 * p.view().z * k;
    // Each image gets a number, so the same picture keys alike.
    const ids = new WeakMap<object, number>();
    let next = 0;
    const id = (o: object) => {
      if (!ids.has(o)) ids.set(o, next++);
      return ids.get(o) as number;
    };
    const out: Stamp[] = [];
    const proto = CanvasRenderingContext2D.prototype,
      orig = proto.drawImage;
    proto.drawImage = function (
      this: CanvasRenderingContext2D,
      ...args: any[]
    ) {
      if (this.canvas === cv) {
        const [im, ...a] = args as [any, ...number[]];
        const [x, y, w, h] =
          a.length === 2
            ? [a[0], a[1], im.width, im.height]
            : a.length === 4
              ? a
              : a.slice(4);
        const m = this.getTransform(),
          cx = x + w / 2,
          cy = y + h / 2,
          px = m.a * cx + m.c * cy + m.e,
          py = m.b * cx + m.d * cy + m.f;
        out.push({
          key: [id(im), m.a, m.b, m.c, m.d, m.e, m.f, ...a]
            .map((v) => Math.round(v * 100) / 100)
            .join(","),
          alpha: this.globalAlpha,
          op: this.globalCompositeOperation,
          near: Math.hypot(px - dx0, py - dy0) < reach,
        });
      }
      return (orig as any).apply(this, args);
    };
    try {
      for (let i = 0; i < frames; i++)
        await new Promise((r) => requestAnimationFrame(r));
    } finally {
      proto.drawImage = orig;
    }
    return out;
  }, frames);
}

/** The relight's stamps on you, and those the body didn't draw as well. */
async function relitAlone(page: Page) {
  const all = await stamps(page);
  const body = new Set(
    all.filter((s) => s.near && s.alpha > 0.99).map((s) => s.key),
  );
  const relit = all.filter(
    (s) =>
      s.near &&
      s.op === "source-over" &&
      Math.abs(s.alpha - RELIGHT_ALPHA) < 1e-9,
  );
  return { relit: relit.length, alone: relit.filter((s) => !body.has(s.key)) };
}

test("the runway's night relight draws the body it lights, not a second picture", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  const errors = await openPlaza(page);
  await page.evaluate(
    ([x, y, tod]) => {
      const w = window as any;
      w.__plazaPosition(x, y);
      w.__plaza.place({ x, y, face: 1 });
      w.__plaza.setTod(tod);
    },
    [STAR.x, STAR.y, NIGHT] as const,
  );
  // You stand on the star on your walking rig (you are always in the
  // gait set), breathing on your own parts.
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const p = (window as any).__plaza;
          return p.rigReady(p.P) && p.P.gait === true;
        }),
      { timeout: 20_000 },
    )
    .toBe(true);
  const standing = await relitAlone(page);
  expect(standing.relit, "the star is relit at night").toBeGreaterThan(0);
  expect(standing.alone, "relit stamps the body didn't draw").toEqual([]);

  // Posing on the star, as a Runway Model does (😎: a lean back, on the rig).
  await page.evaluate(() => {
    const p = (window as any).__plaza;
    p.showEmote(p.P, "😎");
  });
  await expect
    .poll(() =>
      page.evaluate(() =>
        (window as any).__plaza.rigged((window as any).__plaza.P),
      ),
    )
    .toBe(true);
  const posing = await relitAlone(page);
  expect(posing.relit, "the posing star is relit").toBeGreaterThan(0);
  expect(posing.alone, "relit stamps the posing body didn't draw").toEqual([]);
  expect(errors).toEqual([]);
});
