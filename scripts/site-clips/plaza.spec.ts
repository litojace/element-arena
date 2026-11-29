/**
 * The website's Plaza pictures (docs/website.md, "The Plaza"):
 *
 * - "plaza square": the square around the fountain at midday during an Orb
 *   Shower, made-up players with their titles, some waving or dancing, the
 *   scene without its buttons, a few frames a moment apart
 *   (site-clips/plaza/square-NN.png). make-scenes.py cuts the Plaza band's
 *   picture and the Ways to play card from the frame it names.
 * - "plaza fishing": the pond, with two friends on the path behind the
 *   angler: the line out, then the bite (wait.png, bite.png, and each
 *   without the fishing buttons, -clean). Not on the page since the Plaza
 *   band shows the whole Plaza (owner, 29 Nov); kept for other uses.
 *
 *   npx playwright test --config scripts/site-clips/playwright.config.ts scripts/site-clips/plaza.spec.ts
 *   python3 apps/site/tools/make-scenes.py
 */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openPlaza } from "../../tests/visual/helpers";
import { playersLook } from "../../tests/visual/players-look";
import { PLAZA_SPOTS } from "../../packages/shared/src/plaza";
import { middayZone, player } from "../app-store/scenes";

const OUT = "site-clips/plaza";
const SPOT = PLAZA_SPOTS.find((s) => s.id === "fish")!;
const mode = (page: Page) =>
  page.evaluate(() => (window as any).__plaza.fishingMode);
const act = (page: Page) => page.locator("#pz-fish-act");

/** What the scene hides: the Plaza's and the hub's buttons, and toasts. */
const CLEAN =
  "#pz-fishhud, .pz-hud, #hub-scenes, #account-profile, #account-coins, .header-menu, .chat-button, #home-settings, #toast { visibility: hidden !important; }";

/**
 * Made-up players around the fountain (never a real account), placed by the
 * Plaza's own world coordinates (packages/shared plaza.ts: the fountain at
 * 1350, 892), clear of the lamp posts that draw over whoever stands behind
 * them. Moss stands on a bounce pad, so it bounces. Those with an emote
 * show it in a bubble. Nine of them and the player make ten, so every
 * townsperson walks out (townsfolkFor) and none stands over a player's name.
 */
// The player stands just below the fountain, so the camera takes in the
// whole square around it.
const ME = { x: 1350, y: 1010 };
const CROWD: [
  name: string,
  character: string,
  x: number,
  y: number,
  title: string | null,
  titleColor: string | null,
  emote: string | null,
][] = [
  ["Rin", "tidefin", 1160, 990, "Master Angler", "#5fb3ff", "👋"],
  ["Sunny", "halcyra", 1275, 1045, "Mountain Conqueror", "#ffcf66", null],
  ["Kai", "voltkit", 1450, 1045, "Tempest", "#50dbe9", "💃"],
  ["Moss", "cindrake", 1555, 1035, "Echo Breaker", "#b79cff", null],
  ["Zap", "lumoth", 1560, 1130, "First Victory", "#9ee6a8", "GG"],
  ["Hoot", "glacelle", 1350, 1230, "Legend", "#ffe08a", null],
  ["Ink", "shadopus", 1480, 1240, null, null, "❤️"],
  ["Nova", "auralynx", 1180, 860, null, null, null],
  ["Pip", "coilemur", 1240, 1150, null, null, null],
];

test("plaza square", async ({ browser }) => {
  test.setTimeout(300_000);
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2,
    timezoneId: middayZone(),
  });
  // 20 s into an Orb Shower (every 15 minutes on the UTC clock, a minute
  // long), so orbs are falling over the square.
  await context.clock.install({
    time: Math.ceil(Date.now() / 900_000) * 900_000 + 20_000,
  });
  const page = await context.newPage();
  await playersLook(page);
  await player(page);
  await openPlaza(page);
  await page.evaluate(
    ({ crowd, me }) => {
      const w = window as any;
      w.__plazaPosition(me.x, me.y);
      crowd.forEach(([name, character, x, y, title, titleColor], i) => {
        const id = `crowd-${i}`;
        w.__plazaWorld.join(id, `acct-${id}`, {
          name,
          title,
          titleColor,
          level: 12,
          character,
          skin: null,
        });
        Object.assign(w.__plazaWorld.bodyOf(id), { x, y });
      });
    },
    { crowd: CROWD, me: ME },
  );
  // The townsfolk walk out to make room for players (townsfolkFor): wait
  // until they have, so no name of theirs sits over a player's.
  await page.waitForTimeout(12_000);
  await page.addStyleTag({ content: CLEAN });
  mkdirSync(OUT, { recursive: true });
  for (let f = 0; f < 8; f++) {
    // The emotes again before each frame: a bubble lasts 2.6 s.
    await page.evaluate((crowd) => {
      const w = window as any;
      crowd.forEach(([, , , , , , emote], i) => {
        if (emote) w.__plazaWorld.emote(`crowd-${i}`, emote, Date.now());
      });
    }, CROWD);
    await page.waitForTimeout(1200);
    await page.screenshot({
      path: `${OUT}/square-${String(f).padStart(2, "0")}.png`,
    });
  }
  await context.close();
});

test("plaza fishing", async ({ browser }) => {
  test.setTimeout(600_000);
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await playersLook(page);
  await openPlaza(page);
  mkdirSync(OUT, { recursive: true });
  const shot = async (name: string) => {
    await page.screenshot({ path: `${OUT}/${name}.png` });
    // The scene alone: fishing's buttons and the hub's bar hidden.
    const hide = await page.addStyleTag({
      content:
        "#pz-fishhud, .pz-hud, #hub-scenes, #account-profile, #account-coins, .header-menu, .chat-button, #toast { visibility: hidden !important; }",
    });
    await page.screenshot({ path: `${OUT}/${name}-clean.png` });
    await hide.evaluate((s) => (s as Element).remove());
  };
  await page.evaluate(
    ([x, y]) => {
      const w = window as any;
      // The fish bites when told, and waits for the tap.
      w.__plazaBiteAfter = 600_000;
      w.__plazaBiteHold = true;
      w.__plazaPosition(x, y);
      w.__plazaWorld.updateProfile("local", { name: "Blaze" });
      // Two friends on the path behind the angler, clear of the rod rack.
      for (const [id, name, character, dx, dy] of [
        ["friend-1", "Nova", "tidefin", -78, -30],
        ["friend-2", "Kai", "pyranda", -128, -44],
      ] as const) {
        w.__plazaWorld.join(id, `acct-${id}`, {
          name,
          title: null,
          titleColor: null,
          level: 9,
          character,
          skin: null,
        });
        Object.assign(w.__plazaWorld.bodyOf(id), {
          x: x + dx,
          y: y + dy,
          lastX: 1,
          lastY: 0,
        });
      }
    },
    [SPOT.x, SPOT.y],
  );
  await expect(page.locator("#pz-interact")).toBeVisible({ timeout: 60_000 });
  await page.click("#pz-interact");
  await expect(page.locator("#pz-fishhud")).toBeVisible();
  await page.waitForTimeout(2500); // the camera eases in
  await act(page).click();
  await expect.poll(async () => (await mode(page)).phase).toBe("wait");
  await page.waitForTimeout(1500);
  await shot("wait");
  await page.evaluate(() => (window as any).__plazaBiteNow());
  await expect
    .poll(async () => (await mode(page)).phase, { timeout: 30_000 })
    .toBe("bite");
  await shot("bite");
  await context.close();
});
