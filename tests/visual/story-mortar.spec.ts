import { expect, test, type Page } from "@playwright/test";
import { openFloorRoom } from "./story-floor-room";

/*
 * Astrabun's mortar in "Pound Through the Night" (story/bodies/mortar-body.ts):
 * the dream's own drawing where the room says it stands, rocked by a knock;
 * Reduce motion leaves it still.
 */
interface Piece {
  frame: string;
  x: number;
  y: number;
  rotation: number;
  scaleY: number;
}
/** Its two pieces as drawn now. */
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
          y: o.y,
          rotation: o.rotation,
          scaleY: o.scaleY,
        });
    };
    for (const scene of (window as any).__floorGame.scene.getScenes(true))
      scene.children.list.forEach(look);
    return found;
  });
/** Run the room on to its first knock, and one tick at a time after it. */
const knocked = (page: Page) =>
  page.evaluate(() => {
    const { arena, step } = (window as any).__floor;
    for (let i = 0; i < 2700; i++) {
      step(1 / 30, {});
      if (arena.snapshot().story.escort.hitAt !== undefined) return true;
    }
    return false;
  });

for (const reduced of [false, true])
  test(`the mortar stands in the fight${reduced ? ", still with Reduce motion" : " and rocks when it is hit"}`, async ({
    page,
  }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 844, height: 390 });
    if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = await openFloorRoom(
      page,
      { lang: "en" },
      { scene: "pound" },
    );
    await expect
      .poll(async () => (await pieces(page)).map((p) => p.frame))
      .toEqual(["dreamMortar", "dreamMochi"]);
    const [tub, mochi] = await pieces(page);
    expect(tub.x).toBeCloseTo(800, 0);
    expect(tub.rotation).toBe(0);

    expect(await knocked(page), "an Echo reaches it").toBe(true);
    // Every pose it takes in the second after the knock.
    const tilts: number[] = [],
      heights: number[] = [];
    for (let i = 0; i < 12; i++) {
      const [t, m] = await pieces(page);
      tilts.push(Math.abs(t.rotation));
      heights.push(m.scaleY / mochi.scaleY);
      await page.evaluate(() => (window as any).__floor.step(1 / 15, {}));
      await page.waitForTimeout(60);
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
