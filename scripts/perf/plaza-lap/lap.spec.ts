/** The page thread's work round the Dash Track, place by place (README.md). */
import { test } from "@playwright/test";
import { measured } from "./measured";
import { runLaps, servedWith, standAt } from "./runner";

const LAPS = Number(process.env.LAPS ?? 1);
/** on: as the game; unwritten: runs, #pz-timer never written; off: no lap. */
const TIMERS = (process.env.TIMERS ?? "on,unwritten,off").split(",");
const TIMES = (process.env.TIMES ?? "day,night").split(",") as (
  "day" | "night"
)[];

for (const time of TIMES)
  for (const timer of TIMERS)
    test(`lap, ${time}, timer ${timer}`, ({ browser }) =>
      measured(browser, {
        label: { timer },
        time,
        before: async (page) => {
          if (timer === "unwritten")
            await servedWith(page, "plaza-scene.ts", "updateRun();", "");
        },
        setUp: async (page) => {
          // Just before the start line, so the first lap is timed.
          await standAt(page, 480, 704);
          if (timer === "off")
            await page.evaluate(() =>
              Object.assign(
                (window as any).__plazaWorld.visitors.get("local").lap,
                { update: () => ({}), travelled: null },
              ),
            );
        },
        run: (page) => runLaps(page, LAPS),
      }));
