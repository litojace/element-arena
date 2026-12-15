import { expect, test, type Page } from "@playwright/test";
import { openPlaza, settle, snap } from "./helpers";

/*
 * The townsfolk act like friendly players (apps/server/src/plaza.ts,
 * FOLK_SOCIAL; owner, 1 Dec): they wave when you come near, and tapping one
 * opens a card with the pair emotes, which they take.
 */
const stroller = (page: Page) =>
  page.evaluate(() => {
    const p = (window as any).__plaza,
      b = [...p.others.values()].find((o: any) => o.name === "Stroller");
    return b
      ? {
          x: b.x,
          y: b.y,
          emote: b.emoteIdx as number,
          pair: b.pairT > 0,
          screen: p.worldClient(b.x, b.y - 30),
        }
      : null;
  });

for (const size of [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 1440, height: 900 },
]) {
  test(`a townsperson waves, and takes a high five (${size.width}x${size.height})`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    const errors = await openPlaza(page);
    await expect.poll(() => stroller(page)).not.toBeNull();
    // Hold the stroller still where you can see them, then walk up.
    await page.evaluate(() => {
      const w = window as any,
        c = w.__plazaWorld.copies.get(1),
        f = c.folk.find((o: any) => o.profile.name === "Stroller");
      f.body.x = 1150;
      f.body.y = 1000;
      f.tx = 1150;
      f.ty = 1000;
      f.wait = 30;
      // Not met yet (you may have spawned near them), and a hello for sure
      // (not every player gets one: FOLK_SOCIAL.greetChance).
      f.met.clear();
      f.reply = null;
      f.emote = 0;
      w.__plazaWorld.random = () => 0.1;
      w.__plazaPosition(1260, 1000);
    });
    // They notice you: a wave (👋 is emote 1).
    await expect
      .poll(async () => (await stroller(page))?.emote, { timeout: 20_000 })
      .toBe(1);
    await snap(page, info, `plaza-folk-wave-${size.width}`);

    // Their card: who they are and the pair emotes, nothing else.
    const s = (await stroller(page))!;
    await page.mouse.click(s.screen.x, s.screen.y);
    const card = page.locator("#pz-card");
    await expect(card).toBeVisible();
    await expect(card).toContainText("Stroller");
    await expect(card).toContainText("Plaza local");
    await expect(card.locator('[data-pc="pair"]')).toHaveCount(3);
    await expect(
      card.locator('[data-pc="friend"], [data-pc="report"]'),
    ).toHaveCount(0);
    await settle(page);
    // Buttons big enough to tap.
    for (const b of await card.locator("button").all()) {
      const box = (await b.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(32);
    }
    await snap(page, info, `plaza-folk-card-${size.width}`);

    await card.locator('[data-kind="highfive"]').click();
    await expect(card).toBeHidden();
    // A moment later they take it: both play the high five.
    await expect
      .poll(
        async () =>
          (await stroller(page))?.pair &&
          (await page.evaluate(() => (window as any).__plaza.P.pairT > 0)),
        { timeout: 20_000 },
      )
      .toBe(true);
    await snap(page, info, `plaza-folk-highfive-${size.width}`);
    expect(errors).toEqual([]);
  });
}
