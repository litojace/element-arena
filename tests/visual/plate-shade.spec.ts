import { expect, test } from "@playwright/test";
import { openHub, skipTour } from "./helpers";
import {
  REPLAY_HEROES,
  replayPage,
  settleFight,
  startFight,
} from "./replayed-fight";

/**
 * A name plate moves with its fighter on a layer of its own. With a filter on
 * that layer the browser draws it off-screen, blurs it and lays it on again in
 * every frame it shows: four of a 2v2's seven passes on a slow phone
 * (docs/network-performance.md, "A name plate's shade is its words'"). So
 * what stands on the plate wears its shade.
 */
for (const { mode, shades } of [
  // Yours, and each team's in its colour.
  { mode: "teams", shades: 3 },
  { mode: "ffa", shades: 1 },
] as const)
  test(`no name plate is blurred anew in every frame: ${mode}`, async ({
    browser,
  }) => {
    const page = await replayPage(browser, "low");
    await page.clock.install();
    await skipTour(page);
    await openHub(page);
    await startFight(page, {
      mode,
      court: "ember-forge",
      heroes: REPLAY_HEROES[mode],
      level: "low",
    });
    await settleFight(page);
    const plates = await page
      .locator(".battle-nameplate:visible")
      .evaluateAll((all) =>
        all.map((plate) => ({
          layer: getComputedStyle(plate).willChange,
          own: getComputedStyle(plate).filter,
          worn: [...plate.children].map((e) => getComputedStyle(e).filter),
        })),
      );
    expect(plates.length).toBeGreaterThan(1);
    for (const { layer, own, worn } of plates) {
      expect(layer).toBe("transform");
      expect(own).toBe("none");
      expect(worn.length).toBeGreaterThan(1);
      for (const shade of worn) expect(shade).toContain("drop-shadow");
    }
    expect(new Set(plates.map((p) => p.worn[0])).size).toBe(shades);
  });
