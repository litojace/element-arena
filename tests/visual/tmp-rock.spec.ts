// @ts-nocheck
import { expect, test, type Page } from "@playwright/test";
import { exposeBattleGame } from "./helpers";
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
/** Run the room on (s), and show what it sends then. */
const run = (page: Page, seconds: number) =>
  page.evaluate((s) => {
    const w = window as any;
    w.__snap = { ...w.__stage.run(s), code: w.__snap.code };
    w.__push();
  }, seconds);
/** A stage's fight, just begun. */
async function fight(page: Page, stageId: string) {
  await exposeBattleGame(page, "__storyGame");
  const errors = await openStageRoom(page, stageId, "en");
  await expect(page.locator("#raid-instructions")).toBeEnabled({
    timeout: 40_000,
  });
  await run(page, 1);
  await expect(page.locator("#raid-hud")).toBeVisible();
  return errors;
}

for (const [n, reduced] of [1, 2, 3, 4, 5, 6].map((n) => [n, false] as const))
  test(`DIAG ${n} the mortar stands in the fight${reduced ? ", still with Reduce motion" : " and rocks when it is hit"}`, async ({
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
    const where: number[][] = [];
    const tilts: number[] = [],
      heights: number[] = [];
    for (let i = 0; i < 12; i++) {
      const [t, m] = await pieces(page);
      where.push(
        await page.evaluate(() => {
          const w = window as any,
            g = w.__storyGame,
            sc = g.scene.getScenes(true).find((x: any) => x.places);
          return [
            g.loop.frame,
            +(sc.places.othersTime() - w.__snap.story.escort.hitAt).toFixed(3),
            Math.round(performance.now()),
          ];
        }),
      );
      tilts.push(Math.abs(t!.rotation));
      heights.push(m!.scaleY / mochi!.scaleY);
      await run(page, 1 / 15);
      await page.waitForTimeout(60);
    }
    console.log(
      "DIAG",
      n,
      "[frame, drawn time after the knock, ms]",
      JSON.stringify(where),
      "tilts",
      tilts.map((x) => x.toFixed(3)).join(" "),
    );
    expect(errors).toEqual([]);
  });
