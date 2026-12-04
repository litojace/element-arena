import { expect, test } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";

/**
 * Only damage, healing and banked gems float up as numbers. A blast's
 * radius (Shell Up 140, Tunnel 110, Leaf Storm 300) or a raid's ultimate
 * charge once rode in the same field and showed as a fake "−140".
 */
const SIZES = [
  { name: "phone-se", width: 667, height: 375 },
  { name: "phone", width: 844, height: 390 },
  { name: "island", width: 852, height: 393 },
  { name: "desktop", width: 1440, height: 900 },
];

for (const size of SIZES)
  test(`battle numbers: real ones only (${size.name})`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        body: (await response.text()).replace(
          "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
          "window.__numbersGame=gameInstance;gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
        ),
      });
    });
    const errors = await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    const texts = await page.evaluate(() => {
      const scene = (window as any).__numbersGame.scene.getScene("arena");
      // Long tweens, so the labels are still there to read and to see.
      scene.tweens.timeScale = 0.02;
      const base = { color: 0xffffff, owner: "p2" };
      const events = [
        // Real: a hit, a heal and banked gems.
        { id: 9001, kind: "hit", x: 560, y: 420, value: 42, target: "p2" },
        { id: 9002, kind: "heal", x: 800, y: 420, value: 30 },
        {
          id: 9003,
          kind: "burst",
          x: 1040,
          y: 420,
          value: 3,
          abilityId: "gem-bank",
        },
        // Not numbers: what older servers sent in the same field.
        {
          id: 9004,
          kind: "burst",
          x: 560,
          y: 640,
          value: 140,
          abilityId: "shell-up",
        },
        {
          id: 9005,
          kind: "burst",
          x: 800,
          y: 640,
          value: 110,
          abilityId: "tunnel",
        },
        { id: 9006, kind: "orb", x: 1040, y: 640, value: 10 },
      ];
      for (const e of events) scene.effect({ ...base, ...e });
      return scene.children.list
        .filter((o: any) => o.type === "Text")
        .map((o: any) => o.text as string);
    });
    expect(texts).toContain("−42");
    expect(texts).toContain("+30");
    expect(texts).toContain("+3 GEMS BANKED");
    for (const fake of ["−140", "−110", "−10", "+140", "+110", "+10"])
      expect(texts).not.toContain(fake);
    await snap(page, info, `battle-numbers-${size.name}`);
    expect(errors).toEqual([]);
  });
