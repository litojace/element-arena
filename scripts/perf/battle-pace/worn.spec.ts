/**
 * What each aura, skin and a pet add to a frame, both fighters standing
 * still: one look after another in the same fight.
 */
import { test } from "@playwright/test";
import { frameCost, watchFrameCost } from "../../../tests/visual/frame-cost";
import { openHub, skipTour } from "../../../tests/visual/helpers";
import {
  replayPage,
  settleFight,
  startFight,
  stepFight,
} from "../../../tests/visual/replayed-fight";
import { FIGHT, LOOKS, record, REPS, SKINS } from "./settings";

/** Their ids on the older build too, so the list is not read from the code. */
const AURAS =
  "candy retro garden seaside firefly music festival winter steamworks crystal rune galaxy borealis mountain lullaby astral halo ember tidal trailblazer spark solar founder";
const LOOKS_IN_TURN: { name: string; wears: Partial<typeof LOOKS> }[] = [
  { name: "none", wears: {} },
  ...AURAS.split(" ").map((name) => ({
    name,
    wears: { aura: `${name}-aura` },
  })),
  ...SKINS.map((skin) => ({ name: skin, wears: { skin } })),
  { name: "pet", wears: { pet: LOOKS.pet } },
];

test("worn", async ({ browser }) => {
  const page = await replayPage(browser, FIGHT.level, { perf: true });
  await page.clock.install();
  await skipTour(page);
  await openHub(page);
  await startFight(page, { ...FIGHT, still: true });
  await settleFight(page);
  await watchFrameCost(page);
  for (const { name, wears } of LOOKS_IN_TURN) {
    await page.evaluate((wears) => {
      const w = window as any;
      w.__wear(w.__arena.players[0], wears);
    }, wears);
    await stepFight(page, 4);
    // A skin's and a pet's art loads in real time.
    if (!wears.aura)
      for (let i = 0; i < 2; i++) {
        await page.waitForTimeout(600);
        await stepFight(page, 4);
      }
    const rows: object[] = [];
    for (let i = 0; i < 8; i++) {
      await stepFight(page, 6);
      rows.push({ ...(await frameCost(page, REPS)), steps: [0] });
    }
    record({ worn: name, rows });
  }
});
