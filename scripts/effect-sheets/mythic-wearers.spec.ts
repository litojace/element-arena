/** Temporary: each champion in both Mythical skins at its scenes' best moment. */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { FPS, onPage, openMatch, seat, startPhase, step } from "./stage";

const OUT = resolve(process.env.OUT ?? "mythic-wearers");
const BEST = { void: [1.5, 1.6], goldmend: [1.65, 1.75] } as const;
for (const skin of CHAMPION_SKINS.filter((s) => s.collection in BEST))
  test(`wearer ${skin.id}`, async ({ browser }) => {
    mkdirSync(OUT, { recursive: true });
    const best = BEST[skin.collection as keyof typeof BEST];
    for (const [i, phase] of (
      ["countdown", "intermission"] as const
    ).entries()) {
      const page = await openMatch(browser);
      await seat(
        page,
        [
          {
            id: "me",
            champion: skin.id.split("-")[0],
            dx: 0,
            dy: 0,
            facing: "front",
            skin: skin.id,
          },
        ],
        { at: [470, 330] },
      );
      await startPhase(page, phase);
      await page.evaluate(
        (s) => {
          const a = (window as any).__arena;
          a.deadline = a.time + s;
        },
        i ? 4 : 3,
      );
      for (let f = 0; f < best[i] * FPS; f++) await step(page);
      await page.screenshot({
        path: join(OUT, `${skin.id}__${i ? "victory" : "entrance"}.png`),
        animations: "allow",
      });
      if (!i) console.log(skin.id, JSON.stringify(await onPage(page, "me")));
      await page.context().close();
    }
  });
