/**
 * Pictures the duel's moments (plan.ts) as a player sees them: the whole
 * phone screen, controls and health as they were, on the owner's iPhone size
 * held sideways (battles.spec.ts). A replay of dump.ts's snapshots.
 *
 *   npx playwright test --config scripts/instagram/first-match/playwright.config.ts --trace off
 *   MOMENT=orb,ult ...    # some of them
 */
import { test } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { openHub } from "../../../tests/visual/helpers";
import { setInsets } from "../../../tests/visual/ui-measure";
import {
  show,
  startBattle,
  steerCamera,
} from "../../app-store/preview/battles";
import { freezeClock, step } from "../../app-store/preview/film";
import { middayZone, player } from "../../app-store/scenes";
import { AFTER_WIN, AROUND, DUEL, MOMENTS, OUT } from "./plan";

/** An iPhone Pro Max held sideways: its safe areas (points). */
const PRO_MAX = { left: 62, right: 62, bottom: 21, top: 0 };
/** Shown before a moment, so bodies, camera and effects are under way. */
const RUN_UP = 90;

const wanted = process.env.MOMENT?.split(",") ?? Object.keys(MOMENTS);
for (const name of wanted)
  test(name, async ({ browser }) => {
    test.setTimeout(900_000);
    const from = Number(readFileSync(`${OUT}/dumps/duel-from.json`, "utf8"));
    const at = MOMENTS[name as keyof typeof MOMENTS] - from;
    const context = await browser.newContext({
      viewport: { width: 956, height: 440 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      timezoneId: middayZone(),
    });
    try {
      const page = await context.newPage();
      page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
      await player(page);
      await steerCamera(page);
      await page.clock.install();
      await openHub(page);
      await setInsets(page, PRO_MAX);
      const fighters: [string, string][] = [
        ["Blaze", DUEL.us],
        ["Frost", DUEL.foe],
      ];
      await startBattle(
        page,
        { kind: "pvp", mode: "duel", fighters },
        "duel",
        `${OUT}/dumps`,
      );
      await freezeClock(page);
      const first = Math.max(0, at - RUN_UP);
      for (let i = first; i < first + 5; i++) {
        await show(page, i);
        await step(page);
      }
      // The art finishes loading in real time; the game's time stands still.
      await page.waitForTimeout(2500);
      const folder = `${OUT}/${name}`;
      mkdirSync(folder, { recursive: true });
      for (
        let i = first + 5;
        i <= at + (name === "win" ? AFTER_WIN : AROUND.after);
        i++
      ) {
        await show(page, i);
        await step(page);
        const k = i - (at - AROUND.before);
        if (k >= 0 && k % AROUND.every === 0)
          await page.screenshot({
            path: `${folder}/${String(k).padStart(3, "0")}.png`,
            animations: "allow",
          });
      }
    } finally {
      await context.close();
    }
  });
