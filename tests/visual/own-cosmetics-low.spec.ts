import { expect, test } from "@playwright/test";
import {
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
  startPractice,
} from "./helpers";

/*
 * The owner's rules of 22 Dec (docs/network-performance.md, "What each
 * graphics level keeps"): at Low your own skin keeps its light and your pet
 * its aura, and other players' go first; with Reduce motion every pet's aura
 * is there, held still.
 */
for (const level of ["low", "reduced"] as const)
  test(`your skin's light and your pet's aura show in a fight: ${level}`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: level === "reduced" ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(
      (graphics) => localStorage.setItem("ea-graphics", graphics),
      level === "low" ? "low" : "high",
    );
    await exposeBattleGame(page, "__own");
    await openHub(page);
    await page.evaluate(() => {
      const w = window as any;
      w.__room("practice", {
        arena: "classic",
        pos: [900, 640, 1300, 640],
        character: "voltkit",
      });
      for (const p of w.__snap.players) {
        p.championLooks = {
          [p.character]: { skin: `${p.character}-goldmend`, stage: 3 },
        };
        p.pet = {
          species: "quillpup",
          skin: "pet-quillpup-cometking",
          power: false,
        };
      }
    });
    await openPlayPanel(page);
    await startPractice(page);
    await pushUntilBattle(page);
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.phase = "playing";
      w.__snap.remaining = 90;
      w.__push();
    });
    /** How many lights a fighter's skin shows, and its pet's aura sprites. */
    const shown = (mine: boolean) =>
      page.evaluate((mine) => {
        const scene = (window as any).__own.scene.getScene("arena");
        const id = [...scene.rigs.keys()].find((k) => (k === "me") === mine);
        const lights = [...(scene.rigs.get(id)?.glows?.values() ?? [])];
        return {
          light: lights.some((l: any) => l.visible),
          aura: scene.pets.get(id)?.sprites.length > 0,
        };
      }, mine);
    await expect
      .poll(() => shown(true), { timeout: 30_000 })
      .toEqual({ light: true, aura: true });
    // Another's: the first to go at Low, all there otherwise.
    const there = level !== "low";
    await expect
      .poll(() => shown(false), { timeout: 30_000 })
      .toEqual({ light: there, aura: there });
    // Held still: the same sprites at the same strength later.
    if (level === "reduced") {
      const aura = () =>
        page.evaluate(() =>
          JSON.stringify(
            (window as any).__own.scene.getScene("arena").pets.get("me")
              .sprites,
          ),
        );
      const before = await aura();
      await page.waitForTimeout(900);
      expect(await aura()).toBe(before);
    }
    await snap(page, info, `own-cosmetics-${level}`);
    expect(errors).toEqual([]);
    await context.close();
  });
