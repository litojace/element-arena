import { expect, test, type Page } from "@playwright/test";
import {
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
  startPractice,
} from "./helpers";

// A pet in battle (docs/pets.md, pets/pet-follow.ts): it trots after its
// champion, smaller than the champion, behind it; its power pops its word
// over it; an ultimate's cut-in sweeps along the top edge (ultimate-cutin.ts).
// None of it blocks the fight: they are gone again within about a second
// and a half.
async function practice(page: Page) {
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch(),
      body = await response.text();
    const marker =
      "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);";
    expect(body).toContain(marker);
    await route.fulfill({
      response,
      body: body.replace(marker, "window.__petGame=gameInstance;" + marker),
    });
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("practice", {
      arena: "classic",
      pos: [900, 640, 1300, 260],
      character: "voltkit",
    }),
  );
  await page.evaluate(() => {
    const me = (window as any).__snap.players.find((p: any) => p.id === "me");
    me.pet = {
      species: "quillpup",
      skin: "pet-quillpup-cometking",
      power: true,
    };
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
  await page.waitForTimeout(600);
  return errors;
}
/** The scene's pet for the player, where it stands, and the champion's. */
const pet = (page: Page) =>
  page.evaluate(() => {
    const scene = (window as any).__petGame.scene.getScene("arena");
    const follower = scene.pets.get("me");
    const image = follower?.image;
    const me = scene.positions?.get?.("me");
    // Drawn as one picture, or part by part (pet-rig.ts): what shows.
    const parts = [...(follower?.images?.values() ?? [])];
    const shown = [image, ...parts].filter((i: any) => i?.visible);
    const box = shown.reduce(
      (b: any, i: any) => {
        const r = i.getBounds();
        return {
          top: Math.min(b.top, r.top),
          bottom: Math.max(b.bottom, r.bottom),
          left: Math.min(b.left, r.left),
          right: Math.max(b.right, r.right),
        };
      },
      { top: Infinity, bottom: -Infinity, left: Infinity, right: -Infinity },
    );
    return image
      ? {
          visible: shown.length > 0,
          inParts: parts.some((i: any) => i.visible) && !image.visible,
          height: box.bottom - box.top,
          x: (box.left + box.right) / 2,
          me: me ? { x: me.x as number } : null,
          texts: scene.children.list.filter(
            (c: any) => c.type === "Text" && c.active,
          ).length as number,
        }
      : null;
  });

for (const size of [
  { width: 844, height: 390 },
  { width: 1280, height: 720 },
])
  test(`a pet follows its champion and its power pops at ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const phone = size.height < 500;
    const context = await browser.newContext({
      viewport: size,
      isMobile: phone,
      hasTouch: phone,
    });
    const page = await context.newPage();
    const errors = await practice(page);
    await expect
      .poll(async () => JSON.stringify(await pet(page)), { timeout: 20_000 })
      .toContain('"visible":true');
    // It moves part by part, like its champion (pet-rig.ts), at the
    // battle's usual graphics.
    await expect
      .poll(async () => (await pet(page))?.inParts, { timeout: 20_000 })
      .toBe(true);
    const p = (await pet(page))!;
    // A bit smaller than the champion (who stands about 60 world px).
    expect(p.height).toBeGreaterThan(26);
    expect(p.height).toBeLessThan(60);
    // Alive while it stands: its parts move (breathing, a blink, its tail).
    const pose = () =>
      page.evaluate(() =>
        JSON.stringify(
          (window as any).__petGame.scene.getScene("arena").pets.get("me").anim
            .pose,
        ),
      );
    const first = await pose();
    await expect.poll(pose).not.toBe(first);
    await snap(page, info, `pet-battle-${size.width}-follow`);
    // Its power, then an ultimate.
    await page.evaluate(() => {
      const w = window as any;
      const me = w.__snap.players.find((p: any) => p.id === "me");
      w.__snap.events = [
        {
          id: 95001,
          kind: "pet",
          owner: "me",
          target: "me",
          power: "thorns",
          x: me.x,
          y: me.y,
          color: 0xff8a5b,
        },
        {
          id: 95002,
          kind: "cast",
          owner: "me",
          abilityId: "thunderstorm",
          x: me.x,
          y: me.y,
          color: 0xffe18b,
        },
      ];
      w.__push();
      w.__snap.events = [];
    });
    await page.waitForTimeout(350);
    // Counted before the picture: a 1280 px shot on this CPU renderer can
    // take longer than the popups last.
    const shown = (await pet(page))!.texts;
    const cutIn = await page.locator("#ult-cutin").isVisible();
    await snap(page, info, `pet-battle-${size.width}-popups`);
    expect(shown).toBeGreaterThanOrEqual(1);
    expect(cutIn).toBe(true);
    // Gone again: nothing stays in the way.
    await page.waitForTimeout(1800);
    expect((await pet(page))!.texts).toBeLessThanOrEqual(shown - 1);
    await expect(page.locator("#ult-cutin")).toBeHidden();
    expect(errors).toEqual([]);
    await context.close();
  });
