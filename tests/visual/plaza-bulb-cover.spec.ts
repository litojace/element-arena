import { expect, test, type Page } from "@playwright/test";
import {
  STAGE_BULBS,
  WALK_BULBS,
} from "../../apps/client/src/plaza/plaza-scene-layout";
import { openPlaza, snap } from "./helpers";

// At night the bulbs along the stage's front and the runway's sides are drawn
// after the night's shading, so after everyone: they shone through a fighter
// in front of them (26 Dec). Whoever stands in front of one covers it, whoever
// stands behind it doesn't (plaza-bulb-cover.ts).

const PHONE = { width: 844, height: 390 };
/** Night (Plaza time of day: 0.42 is midday). */
const NIGHT = 0.95;
/** Between the brightest a fighter reads there (71 to 158 of 255, measured on
 *  both graphics levels; the runway's spotlight is the most) and a lit bulb's
 *  white-hot centre (220 to 237). */
const LIT = 190;

/** Stand still at (x, y), and wait until you are drawn there, camera still. */
async function standAt(page: Page, x: number, y: number) {
  await page.evaluate(
    ([x, y]) => {
      const w = window as any;
      w.__plazaPosition(x, y);
      w.__plaza.place({ x, y, face: 1 });
    },
    [x, y] as const,
  );
  await expect
    .poll(
      () =>
        page.evaluate(
          ([x, y]) => {
            const w = window as any,
              l = w.__plaza.P.look,
              v = w.__plaza.view(),
              cam = `${Math.round(v.x0 * 2)},${Math.round(v.y0 * 2)}`,
              still = w.__bulbCam === cam;
            w.__bulbCam = cam;
            return still && !!l && Math.hypot(l.x - x, l.feet - y) < 8;
          },
          [x, y] as const,
        ),
      { timeout: 20_000, message: `you, drawn at (${x}, ${y}), camera still` },
    )
    .toBe(true);
}
/** How bright the scene is on a bulb's centre: its darkest channel, of the
 *  brightest pixel within a Plaza px of it. */
const brightAt = (page: Page, [x, y]: readonly [number, number]) =>
  page.evaluate(
    ([x, y]) =>
      new Promise<number>((done) =>
        // Read within a frame, once it is drawn.
        requestAnimationFrame(() => {
          const p = (window as any).__plaza,
            cv = document.getElementById("pz-cv") as HTMLCanvasElement,
            box = cv.getBoundingClientRect(),
            k = cv.width / box.width,
            at = p.worldClient(x, y),
            r = Math.max(1, Math.round(p.view().z * k)),
            { data } = cv
              .getContext("2d")!
              .getImageData(
                Math.round((at.x - box.left) * k) - r,
                Math.round((at.y - box.top) * k) - r,
                2 * r + 1,
                2 * r + 1,
              );
          let best = 0;
          for (let i = 0; i < data.length; i += 4)
            best = Math.max(best, Math.min(data[i], data[i + 1], data[i + 2]));
          done(best);
        }),
      ),
    [x, y] as const,
  );

for (const graphics of ["high", "low"])
  test(`a fighter in front of a lit bulb covers it (${graphics})`, async ({
    page,
  }, info) => {
    await page.setViewportSize(PHONE);
    // (The bulbs hold still, lit, instead of chasing.)
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(
      (g) => localStorage.setItem("ea-graphics", g),
      graphics,
    );
    const errors = await openPlaza(page);
    await page.evaluate((t) => (window as any).__plaza.setTod(t), NIGHT);
    for (const [where, bulb] of [
      ["the stage's front", STAGE_BULBS[3]],
      ["the runway's side", WALK_BULBS[6]],
    ] as const) {
      const [x, y] = bulb;
      // Your chin's shade is in front of it (a pale belly in the spotlight is
      // nearly as bright as a bulb, and one shows between two feet), then your
      // feet are just behind it.
      await standAt(page, x, y + 34);
      // (Polled: a slow machine's first look can be at the frame before.)
      await expect
        .poll(() => brightAt(page, bulb), {
          message: `${where}: covered from in front`,
        })
        .toBeLessThan(LIT);
      await snap(page, info, `bulb-covered-${graphics}-${Math.round(y)}`);
      await standAt(page, x, y - 14);
      await expect
        .poll(() => brightAt(page, bulb), {
          message: `${where}: lit in front of your feet`,
        })
        .toBeGreaterThan(LIT);
    }
    expect(errors).toEqual([]);
  });
