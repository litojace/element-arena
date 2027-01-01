// Walks through the Plaza, filmed a frame at a time at two pixels for each of
// the screen's (frames.ts; playwright.config.ts here says how to run it):
//   LOOK=clip-square  over the square      -> LOOK_OUT/clip/square.mp4
//   LOOK=clip-pond    past the pond's path -> LOOK_OUT/clip/pond.mp4
import { test } from "@playwright/test";
import { openPlaza } from "../../tests/visual/helpers";
import { film, FPS, shoot, step } from "./frames";
import { bringCrowd } from "./crowd";
import { PLACES } from "./places";

const OUT = (process.env.LOOK_OUT ?? "test-results/plaza-look/shots") + "/clip";
const SETS = process.env.LOOK?.split(",") ?? [];
const SCREEN = { width: 844, height: 390 };

interface Walk {
  from: readonly [number, number];
  /** Which keys are held, and for how long (seconds). */
  keys: readonly (readonly [readonly string[], number])[];
  crowd?: keyof typeof PLACES;
}
const WALKS: Record<string, Walk> = {
  square: {
    from: [1350, 1120],
    keys: [
      [["w"], 2.2],
      [["a"], 2.6],
      [["w", "a"], 1.2],
      [["d"], 3.2],
      [["s", "d"], 1.4],
    ],
  },
  pond: {
    from: [1560, 1220],
    keys: [
      [["d"], 1.3],
      [["s", "d"], 1.4],
      [["d"], 1.2],
      [["s", "d"], 0.5],
      [[], 0.6],
    ],
    crowd: "pond",
  },
};

for (const [name, { from, keys, crowd }] of Object.entries(WALKS))
  test(`plaza clip ${name}`, async ({ browser }) => {
    test.skip(!SETS.includes(`clip-${name}`));
    const page = await (
      await browser.newContext({ viewport: SCREEN, deviceScaleFactor: 2 })
    ).newPage();
    await page.clock.install();
    await openPlaza(page);
    await page.evaluate(([x, y]) => {
      const w = window as any;
      w.__plazaPosition(x, y);
      w.__plaza.place({ x, y, vx: 0, vy: 0 });
      w.__plaza.setTod(0.42);
    }, from);
    if (crowd) await bringCrowd(page, PLACES[crowd].crowd);
    await page.waitForTimeout(4000);
    await page
      .locator(".plaza-layer")
      .focus()
      .catch(() => {});
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
    const dir = `${OUT}/${name}`;
    let frame = 0;
    for (const [held, seconds] of keys) {
      for (const k of held) await page.keyboard.down(k);
      for (const end = frame + seconds * FPS; frame < end; frame++) {
        await step(page, frame);
        await shoot(page, dir, frame);
      }
      for (const k of held) await page.keyboard.up(k);
    }
    film(dir, `${OUT}/${name}.mp4`);
    await page.context().close();
  });
