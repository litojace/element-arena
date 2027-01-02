import { expect, test, type Page } from "@playwright/test";
import { ARENA_WAIT_TOTAL_MAX_MS } from "../../apps/client/src/arena-wait";
import { exposeBattleGame } from "./helpers";
import { stairsName } from "./spire-pieces";
import { openStageRoom } from "./story-stage-open";

/*
 * Story stages on the Spire's courts. None shows a floor's number, and in
 * "Pound Through the Night" Astrabun's mortar (story/bodies/mortar-body.ts)
 * stands where the room says, rocked by a knock; Reduce motion leaves it still.
 */
interface Piece {
  frame: string;
  x: number;
  rotation: number;
  scaleY: number;
}
/** The mortar's two pieces as drawn now. */
const pieces = (page: Page) =>
  page.evaluate(() => {
    const found: Piece[] = [];
    const look = (o: any) => {
      if (!o.visible) return;
      o.list?.forEach(look);
      if (o.texture?.key === "story-mortar")
        found.push({
          frame: o.frame.name,
          x: o.x,
          rotation: o.rotation,
          scaleY: o.scaleY,
        });
    };
    for (const scene of (window as any).__storyGame.scene.getScenes(true))
      scene.children.list.forEach(look);
    return found;
  });
/** The names of what the court is built from. */
const stones = (page: Page) =>
  page.evaluate(() =>
    (window as any).__storyGame.scene
      .getScenes(true)
      .flatMap((s: any) => s.children.list.map((o: any) => o.name as string))
      .filter((name: string) => name.startsWith("spire-")),
  );
/** The zone whose court is on show. */
const zoneOn = async (page: Page) => {
  const zone = await page.waitForFunction(
    () => (window as any).__storyGame.scene.getScene("arena").spireView?.zone,
  );
  return (await zone.jsonValue()) as number;
};
/** Run the room on (s), and show what it sends then. */
const run = (page: Page, seconds: number) =>
  page.evaluate((s) => {
    const w = window as any;
    w.__snap = { ...w.__stage.run(s), code: w.__snap.code };
    w.__push();
  }, seconds);
/**
 * The game has drawn what it was last sent. By its own frames, not by the
 * clock: with a new wave's art to paint, CI's renderer can go seconds without
 * a frame, and every look in that time sees the same old one.
 */
const drawn = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) => {
        const { loop } = (window as any).__storyGame;
        // The frame under way may have begun before the news.
        const enough = loop.frame + 2;
        const look = () =>
          loop.frame >= enough ? done() : void setTimeout(look, 10);
        look();
      }),
  );
/** A stage's fight, just begun. */
async function fight(page: Page, stageId: string) {
  await exposeBattleGame(page, "__storyGame");
  const errors = await openStageRoom(page, stageId, "en");
  await expect(page.locator("#raid-instructions")).toHaveAttribute(
    "data-ready-state",
    "ready",
    {
      timeout: ARENA_WAIT_TOTAL_MAX_MS + 10_000,
    },
  );
  await run(page, 1);
  await expect(page.locator("#raid-hud")).toBeVisible();
  return errors;
}

for (const stageId of ["c1-t3", "c2-t5", "c3-s1", "c4-t5"])
  test(`${stageId}'s court shows no floor number`, async ({ page }) => {
    const errors = await fight(page, stageId);
    await expect
      .poll(() => stones(page))
      .toContain(stairsName(await zoneOn(page)));
    expect(await stones(page)).not.toContain("spire-number");
    expect(errors).toEqual([]);
  });

for (const reduced of [false, true])
  test(`the mortar stands in the fight${reduced ? ", still with Reduce motion" : " and rocks when it is hit"}`, async ({
    page,
  }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 844, height: 390 });
    if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = await fight(page, "c4-t7");
    await expect
      .poll(async () => (await pieces(page)).map((p) => p.frame))
      .toEqual(["dreamMortar", "dreamMochi"]);
    await expect(page.locator("#raid-hud")).toContainText(
      "Keep the mortar safe!",
    );
    expect(await stones(page)).not.toContain("spire-number");
    const [tub, mochi] = await pieces(page);
    expect(tub!.x).toBeCloseTo(800, 0);
    expect(tub!.rotation).toBe(0);

    // On to the first knock, an Echo's.
    const knocked = await page.evaluate(() => {
      const w = window as any;
      for (let i = 0; i < 2700; i++) {
        const now = w.__stage.run(1 / 30);
        if (now.story.escort.hitAt === undefined) continue;
        w.__snap = { ...now, code: w.__snap.code };
        w.__push();
        return true;
      }
      return false;
    });
    expect(knocked, "an Echo reaches it").toBe(true);
    // Every pose it takes in the second after the knock.
    const tilts: number[] = [],
      heights: number[] = [];
    for (let i = 0; i < 12; i++) {
      await drawn(page);
      const [t, m] = await pieces(page);
      tilts.push(Math.abs(t!.rotation));
      heights.push(m!.scaleY / mochi!.scaleY);
      await run(page, 1 / 15);
    }
    const seen = `tilts ${tilts} heights ${heights}`;
    if (reduced) {
      expect(Math.max(...tilts), seen).toBe(0);
      expect(Math.min(...heights), seen).toBeCloseTo(1, 5);
    } else {
      expect(Math.max(...tilts), seen).toBeGreaterThan(0.005);
      expect(Math.min(...heights), seen).toBeLessThan(0.95);
    }
    expect(errors).toEqual([]);
  });
