import { expect, test, type Page } from "@playwright/test";
import { openPlaza } from "./helpers";

// At night the runway's spotlights light whoever stands in them: the body
// is drawn again over the darkened scene, part way to daylight
// (plaza-scene.ts drawSpotlightsNight). That second drawing must be the
// very picture the body drew this frame, stamped once, whole:
// - it used to be the upright sprite while the body was drawn on its parts
//   rig (walking, breathing or posing), so a Runway Model posing on the
//   star showed twice, offset (owner, 19 Dec);
// - stamped part by part at the relight's alpha, the parts behind showed
//   through those in front (a back piece through the head): see-through.
// So: each relight stamp on the star is a scratch canvas drawn into this
// frame, and every draw into it is one the body made, at the same place.

const PHONE = { width: 844, height: 390 };
/** Night (Plaza time of day: 0.42 is midday). */
const NIGHT = 0.95;
/** The relight's strength at full night (0.6 · night, night = 1): matched
 *  exactly, since other things fade through nearby alphas (an icon over
 *  the stage once read 0.5926). */
const RELIGHT_ALPHA = 0.6;
/** The runway's star, where a Runway Model poses. */
const STAR = { x: 1350, y: 400 };

interface Relit {
  /** The relight stamps on you over the frames recorded. */
  stamps: number;
  /** Stamps on you at the relight's alpha that aren't one whole picture
   *  (a rig part, or a sprite: nothing was drawn into it this frame). */
  notWhole: string[];
  /** Draws into a stamped picture that the body didn't make there. */
  unlike: string[];
}

/**
 * Records the Plaza canvas's image draws over a few frames, and the draws
 * into the canvases it stamps, and checks the relight on you.
 */
async function relit(page: Page, frames = 4): Promise<Relit> {
  return page.evaluate(
    async ([frames, relightAlpha]) => {
      type Draw = { im: object; m: DOMMatrix; a: number[] };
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
      const round = (v: number) => Math.round(v * 100) / 100;
      /** A draw's key: image, transform moved by (sx, sy) px, arguments. */
      const key = (d: Draw, sx = 0, sy = 0) =>
        [id(d.im), d.m.a, d.m.b, d.m.c, d.m.d, d.m.e + sx, d.m.f + sy, ...d.a]
          .map(round)
          .join(",");
      /** Draws into other canvases since each was last stamped. */
      const into = new Map<object, Draw[]>();
      const body = new Set<string>(),
        stamped: { drawn: Draw[]; ix: number; iy: number }[] = [],
        out: Relit = { stamps: 0, notWhole: [], unlike: [] };
      const proto = CanvasRenderingContext2D.prototype,
        orig = proto.drawImage;
      proto.drawImage = function (
        this: CanvasRenderingContext2D,
        ...args: any[]
      ) {
        const [im, ...a] = args as [any, ...number[]];
        const d: Draw = { im, m: this.getTransform(), a };
        if (this.canvas !== cv) {
          into.set(this.canvas, [...(into.get(this.canvas) ?? []), d]);
          return (orig as any).apply(this, args);
        }
        const [x, y, w, h] =
          a.length === 2
            ? [a[0], a[1], im.width, im.height]
            : a.length === 4
              ? a
              : a.slice(4);
        const m = d.m,
          cx = x + w / 2,
          cy = y + h / 2,
          near =
            Math.hypot(
              m.a * cx + m.c * cy + m.e - dx0,
              m.b * cx + m.d * cy + m.f - dy0,
            ) < reach;
        // (Every full-strength draw: another star nearby is drawn too.)
        if (this.globalAlpha > 0.99) body.add(key(d));
        // What was drawn into this picture since it was last stamped,
        // whoever's stamp it is.
        const drawn = into.get(im) ?? [];
        into.delete(im);
        if (
          near &&
          this.globalCompositeOperation === "source-over" &&
          Math.abs(this.globalAlpha - relightAlpha) < 1e-9
        ) {
          out.stamps++;
          // A whole picture: a canvas drawn into this frame, stamped with
          // no transform, its top-left (source 0, 0) at (ix, iy).
          const plain = m.isIdentity && a.length === 8;
          if (drawn.length && plain)
            stamped.push({ drawn, ix: a[4] - a[0], iy: a[5] - a[1] });
          else out.notWhole.push(`image #${id(im)} ${a.map(round).join(",")}`);
        }
        return (orig as any).apply(this, args);
      };
      try {
        for (let i = 0; i < frames; i++)
          await new Promise((r) => requestAnimationFrame(r));
      } finally {
        proto.drawImage = orig;
      }
      // (Checked once every frame is in: the body draws before its relight.)
      for (const s of stamped)
        for (const d of s.drawn) {
          const k2 = key(d, s.ix, s.iy);
          if (!body.has(k2)) out.unlike.push(k2);
        }
      return out;
    },
    [frames, RELIGHT_ALPHA] as const,
  );
}

async function expectWholeRelight(page: Page, what: string) {
  const r = await relit(page);
  expect(r.stamps, `${what}: the star is relit at night`).toBeGreaterThan(0);
  expect(
    r.notWhole,
    `${what}: relight stamps that aren't one whole picture`,
  ).toEqual([]);
  expect(r.unlike, `${what}: relit draws the body didn't make`).toEqual([]);
}

test("the runway's night relight draws the body it lights, whole, not a second picture", async ({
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
  await expectWholeRelight(page, "standing");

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
  await expectWholeRelight(page, "posing");
  expect(errors).toEqual([]);
});
