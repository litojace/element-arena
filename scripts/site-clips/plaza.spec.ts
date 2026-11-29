/**
 * The website's Plaza pictures (docs/website.md, "The Plaza"):
 *
 * - "plaza square": the square around the fountain at midday during an Orb
 *   Shower, made-up players with their titles, some waving or dancing, the
 *   scene without its buttons, a few frames a moment apart
 *   (site-clips/plaza/square-NN.png). make-scenes.py cuts the Plaza band's
 *   picture and the Ways to play card from the frame it names.
 * - "plaza place <id>": one picture for each place on the Plaza's map
 *   (PLAZA_PLACES), the player at the place with made-up players doing what
 *   it is for (site-clips/plaza/place-<id>-NN.png); the website's Plaza
 *   band turns through them (owner, 29 Nov). The pond's is "plaza fishing".
 * - "plaza fishing": the pond, with two friends on the path behind the
 *   angler: the line out, then the bite (wait.png, bite.png, and each
 *   without the fishing buttons, -clean): the pond's picture.
 *
 *   npx playwright test --config scripts/site-clips/playwright.config.ts scripts/site-clips/plaza.spec.ts
 *   python3 apps/site/tools/make-scenes.py
 */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openPlaza } from "../../tests/visual/helpers";
import { playersLook } from "../../tests/visual/players-look";
import {
  PLAZA_PLACES,
  PLAZA_SPOTS,
  PLAZA_STAGE,
  trackPoint,
} from "../../packages/shared/src/plaza";
import { middayZone, player } from "../app-store/scenes";

const OUT = "site-clips/plaza";
const SPOT = PLAZA_SPOTS.find((s) => s.id === "fish")!;
const mode = (page: Page) =>
  page.evaluate(() => (window as any).__plaza.fishingMode);
const act = (page: Page) => page.locator("#pz-fish-act");

/** What the scene hides: the Plaza's and the hub's buttons, and toasts. */
const CLEAN =
  "#pz-fishhud, .pz-hud, #hub-scenes, #account-profile, #account-coins, .header-menu, .chat-button, #home-settings, #toast { visibility: hidden !important; }" +
  // The Photo Spot's polaroid is the moment itself: shown though the HUD
  // around it is hidden.
  " #pz-photo { visibility: visible !important; }";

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

/**
 * One picture per place. The player stands at the place's own spot (where
 * the Plaza map's Go walks you); `crowd` are made-up players placed from
 * there (dx, dy), some with an emote; `act` does the place's thing. Everyone
 * not in the shot waits far off, so ten are in the Plaza and every
 * townsperson walks out (townsfolkFor): none stands over a name.
 */
type Walker = [
  name: string,
  character: string,
  dx: number,
  dy: number,
  title: string | null,
  emote: string | null,
];
type PlaceShot = {
  crowd: Walker[];
  /** Absolute places instead of offsets (the track's lane). */
  at?: { x: number; y: number }[];
  /** Start the page's clock 20 s into an Orb Shower. */
  shower?: boolean;
  /** The crowd jumps before each frame (the track's hurdles). */
  jump?: boolean;
  act?: (page: Page) => Promise<void>;
};
const interact = async (page: Page) => {
  await expect(page.locator("#pz-interact")).toBeVisible({ timeout: 30_000 });
  await page.click("#pz-interact");
};
/**
 * TOP DASH as made-up players' laps: the harness's board names its own
 * account ("tester"), which must not show on the website. Before the page
 * loads, so the Plaza reads this one.
 */
const madeUpBoard = (page: Page) =>
  page.addInitScript(() => {
    let progress: any;
    Object.defineProperty(window, "__plazaProgress", {
      configurable: true,
      get: () => progress,
      set: (v) => {
        progress = v && {
          ...v,
          bestLapMs: 6480,
          board: [
            { name: "Kai", ms: 5940 },
            { name: "Rin", ms: 6120 },
            { name: "Blaze", ms: 6480, me: true },
            { name: "Zap", ms: 6910 },
          ],
        };
      },
    });
  });
const lane = (deg: number, k = 0.5) => trackPoint((deg * Math.PI) / 180, k);
const PLACE_SHOTS: Record<string, PlaceShot> = {
  fountain: {
    shower: true,
    crowd: [
      ["Rin", "tidefin", -190, -40, "Master Angler", "👋"],
      ["Kai", "voltkit", 110, -10, "Tempest", "💃"],
      ["Zap", "lumoth", 205, 80, "First Victory", null],
      ["Hoot", "glacelle", -120, 110, "Legend", "❤️"],
    ],
    // Nova tosses a gift box onto the square: its orbs spill out among the
    // shower's.
    act: async (page) => {
      await page.evaluate(() => (window as any).__plazaOtherGift(1240, 960));
    },
  },
  runway: {
    // Moss poses on the stage; the crowd below cheers.
    crowd: [
      ["Moss", "cindrake", 0, PLAZA_STAGE.y0 + 55 - 572, "Echo Breaker", null],
      ["Rin", "tidefin", -150, -10, "Master Angler", "🔥"],
      ["Kai", "voltkit", 140, -20, "Tempest", "👏"],
      ["Hoot", "glacelle", -90, 70, "Legend", "❤️"],
      ["Zap", "lumoth", 100, 70, null, "👏"],
    ],
  },
  photo: {
    crowd: [
      ["Rin", "tidefin", -70, 10, "Master Angler", null],
      ["Kai", "voltkit", 70, 10, "Tempest", null],
    ],
    act: async (page) => {
      await interact(page);
      await expect(page.locator("#pz-photo .polaroid")).toBeVisible();
      await page.waitForTimeout(800);
    },
  },
  cafe: {
    crowd: [
      ["Sunny", "halcyra", -120, 40, "Mountain Conqueror", "😎"],
      ["Ink", "shadopus", 110, 50, null, null],
    ],
    act: async (page) => {
      await interact(page);
      await page.waitForTimeout(600);
    },
  },
  pitch: {
    crowd: [
      ["Kai", "voltkit", -160, -60, "Tempest", null],
      ["Moss", "cindrake", 140, 40, "Echo Breaker", null],
      ["Zap", "lumoth", -40, 120, null, "GG"],
    ],
  },
  track: {
    crowd: [
      ["Kai", "voltkit", 0, 0, "Tempest", null],
      ["Rin", "tidefin", 0, 0, null, null],
      ["Zap", "lumoth", 0, 0, null, null],
    ],
    // Three runners in the lane near the first hurdle, leaping.
    at: [lane(-40), lane(-55, 0.3), lane(-70, 0.7)],
    jump: true,
  },
  leader: {
    crowd: [
      ["Kai", "voltkit", 90, 20, "Tempest", "🔥"],
      ["Sunny", "halcyra", -80, 40, null, null],
    ],
  },
};
for (const place of PLAZA_PLACES.filter((p) => PLACE_SHOTS[p.id]))
  test(`plaza place ${place.id}`, async ({ browser }) => {
    test.setTimeout(300_000);
    const shotOf = PLACE_SHOTS[place.id];
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 2,
      timezoneId: middayZone(),
    });
    if (shotOf.shower)
      await context.clock.install({
        time: Math.ceil(Date.now() / 900_000) * 900_000 + 20_000,
      });
    const page = await context.newPage();
    await playersLook(page);
    await player(page);
    await madeUpBoard(page);
    await openPlaza(page);
    await page.evaluate(
      ({ place, crowd, at }) => {
        const w = window as any;
        w.__plazaPosition(place.x, place.y);
        // Nine others in all: those in the shot, the rest far off.
        const all = [...crowd];
        for (let i = all.length; i < 9; i++)
          all.push([`Away ${i}`, "voltkit", 0, 0, null, null]);
        all.forEach(([name, character, dx, dy, title], i) => {
          const id = `crowd-${i}`;
          w.__plazaWorld.join(id, `acct-${id}`, {
            name,
            title,
            titleColor: title ? "#ffcf66" : null,
            level: 12,
            character,
            skin: null,
          });
          const spot =
            i >= crowd.length
              ? { x: 2600 - i * 30, y: 120 }
              : (at?.[i] ?? { x: place.x + dx, y: place.y + dy });
          Object.assign(w.__plazaWorld.bodyOf(id), spot);
        });
      },
      { place, crowd: shotOf.crowd, at: shotOf.at },
    );
    await page.waitForTimeout(12_000);
    await shotOf.act?.(page);
    await page.addStyleTag({ content: CLEAN });
    mkdirSync(OUT, { recursive: true });
    for (let f = 0; f < 4; f++) {
      await page.evaluate(
        ({ crowd, jump }) => {
          const w = window as any;
          crowd.forEach(([, , , , , emote], i) => {
            if (emote) w.__plazaWorld.emote(`crowd-${i}`, emote, Date.now());
            if (jump) w.__plazaWorld.jump(`crowd-${i}`);
          });
        },
        { crowd: shotOf.crowd, jump: !!shotOf.jump },
      );
      // Mid-air for a jump (0.65 s), else time for the bubbles to pop up.
      await page.waitForTimeout(shotOf.jump ? 300 : 900);
      await page.screenshot({
        path: `${OUT}/place-${place.id}-${String(f).padStart(2, "0")}.png`,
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
