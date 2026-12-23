import { test, expect } from "@playwright/test";
import { writeFileSync } from "node:fs";
import type { DenCamera } from "../../apps/client/src/lobby-dens/camera";
import type { Sight } from "../../apps/client/src/story/den-keepers/sight";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";

/**
 * What the Lobby's camera shows of the den, one to four on the stage at
 * five sizes, measured by the game's own stage-boxes.ts: the stages
 * tests/unit/den-minds.test.ts has the Keepers live on. Run after moving
 * something on the Lobby (docs/den-keepers.md, "Between the fighters").
 */
const root = new URL("../../", import.meta.url).pathname;
const MODULE = `${root}apps/client/src/story/den-keepers/stage-boxes.ts`;
const OUT = `${root}tests/unit/fixtures/den-sights.json`;
const LEAD = "44444444-4444-4444-8444-444444444444";
const PARTY = [
  { id: LEAD, name: "Leader", character: "tidefin", den: "club", keepers: [] },
  {
    id: "11111111-1111-4111-8111-111111111111",
    name: "tester",
    character: "voltkit",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "Pal",
    character: "pyranda",
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    name: "Bo",
    character: "lumoth",
  },
];

test("measure the stages", async ({ browser }) => {
  test.setTimeout(400_000);
  const sights: Record<string, Sight> = {};
  for (const [width, height] of [
    [667, 375],
    [844, 390],
    [852, 393],
    [1024, 768],
    [1440, 900],
  ]) {
    const phone = width < 1400;
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: phone,
      hasTouch: phone,
    });
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript(() => {
      (window as any).__dens = { den: "club", owned: [] };
      localStorage.setItem("ea-locale", "vi");
    });
    await openLobby(page);
    if (width === 852) await setInsets(page, ISLAND);
    for (const seats of [1, 2, 3, 4]) {
      if (seats > 1)
        await page.evaluate((p) => (window as any).__sock.fire("party", p), {
          code: "PARTY9",
          leader: LEAD,
          members: PARTY.slice(0, seats),
          room: null,
          invites: [],
        });
      // The camera's glide and the fighters' own (620 ms).
      await page.waitForTimeout(1600);
      const sight = await page.evaluate(async (path) => {
        const { measureSight } = await import(/* @vite-ignore */ path);
        const [, dy = 0, z = 1] = (
          document
            .querySelector<HTMLElement>(".den-keepers .dk-plane")!
            .style.transform.match(/translateY\((.+)px\) scale\((.+)\)/) ?? []
        ).map(Number);
        const camera: DenCamera = { z, dy };
        return measureSight(
          document.querySelector<HTMLElement>("#lobby-keepers")!.parentElement!,
          camera,
        ) as Sight;
      }, `/@fs${MODULE}`);
      expect(sight.fighters).toHaveLength(seats);
      for (const f of sight.fighters)
        expect(f.parts.length, "measured parts").toBeGreaterThan(5);
      const whole = (box: readonly number[]) =>
        box.map(Math.round) as unknown as Sight["view"];
      sights[`${width}x${height}/${seats}`] = {
        view: whole(sight.view),
        fighters: sight.fighters.map(({ x, parts }) => ({
          x: Math.round(x),
          parts: parts.map(whole),
        })),
        controls: sight.controls.map(whole),
        signs: sight.signs.map(({ press, words }) => ({
          press: whole(press),
          words: words.map(whole),
        })),
        berth: Math.ceil(sight.berth),
      };
    }
    await context.close();
  }
  writeFileSync(OUT, `${JSON.stringify(sights)}\n`);
});
