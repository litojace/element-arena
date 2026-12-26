/**
 * A look at fishing in the Reel recorder: the page's own player at the dock,
 * enter, cast, a bite, the fight played by its tension, the leap. Stills to
 * OUT/stills/fishing-probe/ and what fishing reports each frame.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { step } from "../../app-store/preview/film";
import { OUT, PART } from "./plan";
import {
  everybodyReady,
  gather,
  openThePlaza,
  stopTheClock,
} from "./plaza-page";
import type { PlazaScene } from "./plaza-scene";

const SCENE: PlazaScene = {
  seconds: 10,
  warm: 0.3,
  tod: 0.42,
  seed: 3,
  me: "sunbara",
  look: { over: [2080, 1400] },
  people: [{ id: "Zip", character: "voltkit", from: [1945, 1418] }],
};

test("fishing probe", async ({ browser }) => {
  test.setTimeout(900_000);
  const { page, context } = await openThePlaza(browser, SCENE);
  try {
    await gather(page, SCENE);
    await everybodyReady(page, SCENE.people);
    await page.evaluate(() => {
      const w = window as any;
      w.__plazaBiteAfter = 600_000;
      w.__plazaBiteHold = true;
      w.__plazaPosition(2028, 1417);
    });
    await stopTheClock(page, SCENE);
    const folder = `${OUT}/stills/fishing-probe`;
    mkdirSync(folder, { recursive: true });
    let down = false;
    for (let f = 0; f < 900; f++) {
      const t = f / 30;
      if (f === 6 || f === 15) await page.keyboard.press("e");
      if (f === 45)
        await page.evaluate(() => {
          const w = window as any;
          const line =
            w.__plazaWorld.visitors.get("me")?.line ??
            [...w.__plazaWorld.visitors.values()].find((v: any) => v.line)
              ?.line;
          if (line) line.fish = "solar-marlin";
        });
      if (f === 90) await page.evaluate(() => (window as any).__plazaBiteNow());
      const m = await page.evaluate(() => {
        const fm = (window as any).__plaza.fishingMode;
        return { phase: fm.phase, fz: fm.fz, fight: fm.fight, view: fm.view };
      });
      if (m.phase === "bite" && f % 3 === 0) await page.keyboard.press(" ");
      if (m.phase === "fight" && m.fight?.result === "going") {
        const want = m.fight.tension < (m.fight.lo + m.fight.hi) / 2;
        if (want !== down) {
          down = want;
          await (want ? page.keyboard.down(" ") : page.keyboard.up(" "));
        }
      }
      if (f % 15 === 0)
        console.log(
          t.toFixed(2),
          m.phase,
          m.fz?.toFixed(2),
          JSON.stringify(m.fight),
        );
      if (m.phase === "idle" && f > 120) break;
      if (f % 6 === 0 && (f < 120 || m.phase !== "fight"))
        await page.screenshot({
          path: `${folder}/${String(f).padStart(4, "0")}.png`,
          clip: PART,
          animations: "allow",
        });
      await step(page);
    }
  } finally {
    await context.close();
  }
});
