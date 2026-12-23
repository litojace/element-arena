import { expect, test, type Browser, type Page } from "@playwright/test";
import { wornEffects } from "../../scripts/effect-spread/measure";
import { openLobby, snap } from "./helpers";

// The Lobby's left menu makes way for a wide entrance or victory your tap
// plays (owner, 22 Dec 2026): its buttons, slab and cream edge fade out and
// back in as one, only when the effect really reaches them, and a touch
// there still opens the button under it (lobby/menu-aside.ts).
const PHONE = { width: 667, height: 375 };
const WIDE = "borealis-entrance",
  SMALL = "candy-entrance";

async function lobbyWearing(
  browser: Browser,
  viewport: { width: number; height: number },
  look: { entrance?: string; victory?: string },
) {
  const context = await browser.newContext({
    viewport,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.addInitScript((loadout) => {
    (window as any).__raids = {
      stats: {},
      unlocked: [],
      cosmetics: Object.values(loadout),
      earned: [],
      loadout,
    };
  }, look);
  await openLobby(page);
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
    timeout: 40_000,
  });
  return page;
}

/** Tap the fighter so it plays `move`, watching the menu every frame. */
const poke = (page: Page, move: "wave" | "victory") =>
  page.evaluate((move) => {
    const layer = document.querySelector<HTMLElement>(".lobby-layer")!,
      shown = (el: Element, pseudo?: string) =>
        Number(getComputedStyle(el, pseudo).opacity),
      seen: number[][] = ((window as any).__menu = []),
      start = performance.now(),
      watch = () => {
        seen.push([
          performance.now() - start,
          shown(layer.querySelector(".lobby-rail")!),
          shown(layer, "::after"),
          shown(layer.querySelector(".lobby-backdrop")!, "::after"),
        ]);
        if (performance.now() - start < 4000) requestAnimationFrame(watch);
      };
    // The line is picked at random (lobby-quips.ts): "Oh hey!" waves, "Lobby
    // legend" cheers.
    const real = Math.random,
      picks = [0.99, move === "wave" ? 0.01 : 2.5 / 30];
    Math.random = () => picks.shift() ?? real();
    document.getElementById("lobby-fighter-tap")!.click();
    Math.random = real;
    requestAnimationFrame(watch);
  }, move);
const menuSeen = (page: Page): Promise<number[][]> =>
  page.evaluate(() => (window as any).__menu);
const menuOpacity = (page: Page) =>
  page.evaluate(() =>
    Number(getComputedStyle(document.querySelector(".lobby-rail")!).opacity),
  );

for (const [size, viewport] of [
  ["667", PHONE],
  ["844", { width: 844, height: 390 }],
] as const)
  test(`the menu fades away from a wide effect and comes back (${size})`, async ({
    browser,
  }, info) => {
    const page = await lobbyWearing(browser, viewport, { entrance: WIDE });
    await poke(page, "wave");
    await expect.poll(() => menuOpacity(page)).toBe(0);
    await snap(page, info, `lobby-menu-aside-${size}`);
    await page.waitForTimeout(4100);
    const seen = await menuSeen(page);
    // One thing: the buttons, the slab and its cream edge.
    for (const [, rail, slab, edge] of seen) {
      expect(Math.abs(rail - slab)).toBeLessThan(0.02);
      expect(Math.abs(rail - edge)).toBeLessThan(0.02);
    }
    // A fade both ways, once, and whole again at the end.
    const rail = seen.map(([, opacity]) => opacity);
    expect(rail.some((o) => o > 0.05 && o < 0.95)).toBe(true);
    const turns = rail.filter((o, i) => i && o > 0 !== rail[i - 1] > 0);
    expect(turns.length).toBeLessThanOrEqual(2);
    expect(rail.at(-1)).toBe(1);
    await page.context().close();
  });

test("the menu stays for an effect that doesn't reach it", async ({
  browser,
}) => {
  const page = await lobbyWearing(browser, PHONE, { entrance: SMALL });
  await poke(page, "wave");
  await page.waitForTimeout(4100);
  for (const [, ...parts] of await menuSeen(page))
    expect(parts).toEqual([1, 1, 1]);
  await page.context().close();
});

test("a touch on the faded menu opens the button under it and brings the menu back", async ({
  browser,
}) => {
  const page = await lobbyWearing(browser, PHONE, { entrance: WIDE });
  const shop = (await page
    .locator('.lobby-rail [data-lobby-action="shop"]')
    .boundingBox())!;
  await poke(page, "wave");
  await expect.poll(() => menuOpacity(page)).toBe(0);
  // Opacity only: still there for a screen reader.
  await expect(
    page.getByRole("navigation").getByRole("button", { name: "Shop" }),
  ).toBeVisible();
  await page.touchscreen.tap(shop.x + shop.width / 2, shop.y + shop.height / 2);
  await expect(page.locator(".ui-panel").first()).toBeVisible();
  await expect.poll(() => menuOpacity(page)).toBe(1);
  await page.context().close();
});

const ME = "11111111-1111-4111-8111-111111111111",
  PAL = "33333333-3333-4333-8333-333333333333";
/** You and Pal, who wears the wide entrance, in a party led by `leader`. */
const joinParty = (page: Page, leader: string) =>
  page.evaluate(
    ([leader, me, pal, entrance]) =>
      (window as any).__sock.fire("party", {
        code: "PARTYE",
        leader,
        members: [
          { id: me, name: "tester", character: "voltkit" },
          { id: pal, name: "Pal", character: "tidefin", look: { entrance } },
        ],
      }),
    [leader, ME, PAL, WIDE] as const,
  );

test("in a party, the menu makes way for the leader's effect your tap plays", async ({
  browser,
}, info) => {
  const page = await lobbyWearing(browser, PHONE, {});
  await joinParty(page, PAL);
  const middle = page.locator("#lobby-fighter-art");
  await expect(middle).toHaveAttribute("data-preview-champion", "tidefin");
  await expect(middle).toHaveClass(/is-ready/, { timeout: 40_000 });
  await poke(page, "wave");
  await expect.poll(() => menuOpacity(page)).toBe(0);
  await snap(page, info, "lobby-menu-aside-party");
  await expect.poll(() => menuOpacity(page), { timeout: 10_000 }).toBe(1);
  await page.context().close();
});

test("a friend's entrance as they join leaves the menu", async ({
  browser,
}) => {
  const page = await lobbyWearing(browser, PHONE, {});
  await joinParty(page, ME);
  await expect(page.locator("#lobby-slot-0 .lobby-member-art")).toHaveAttribute(
    "data-rig-state",
    "wave",
    { timeout: 40_000 },
  );
  for (let i = 0; i < 20; i++) {
    expect(await menuOpacity(page)).toBe(1);
    await page.waitForTimeout(100);
  }
  await page.context().close();
});

/**
 * While the effect plays, ten times a second: how much of its ink lies over
 * the menu (px², `faint` with its softest edges), and how solid the menu is.
 */
const inkOverMenu = (page: Page) =>
  page.evaluate(async () => {
    const canvas = document.querySelector<HTMLCanvasElement>(
        "#lobby-fighter-art > canvas",
      )!,
      ctx = canvas.getContext("2d")!,
      box = canvas.getBoundingClientRect(),
      edge = document
        .querySelector(".lobby-menu-edge")!
        .getBoundingClientRect(),
      px = canvas.width / box.width,
      width = Math.floor((edge.right - box.left) * px),
      // The menu's edge slants: how far right it is in each row of pixels.
      menuTo = Array.from({ length: canvas.height }, (_, y) => {
        const down = (box.top + y / px - edge.top) / edge.height;
        return (edge.right - edge.width * down - box.left) * px;
      }),
      seen: { ms: number; ink: number; faint: number; menu: number }[] = [],
      start = performance.now();
    while (performance.now() - start < 3300) {
      let ink = 0,
        faint = 0;
      if (width > 0) {
        const { data } = ctx.getImageData(0, 0, width, canvas.height);
        for (let i = 0; i * 4 < data.length; i++) {
          const alpha = data[i * 4 + 3];
          if (alpha <= 20 || i % width > menuTo[Math.floor(i / width)])
            continue;
          faint++;
          if (alpha > 60) ink++;
        }
      }
      seen.push({
        ms: performance.now() - start,
        ink: ink / px / px,
        faint: faint / px / px,
        menu: Number(
          getComputedStyle(document.querySelector(".lobby-rail")!).opacity,
        ),
      });
      await new Promise((done) => setTimeout(done, 100));
    }
    return seen;
  });

// The table and the stage agree on the real page: no effect plays over a
// menu that shows, and the menu never goes for one that stays clear of it.
// MENU_ASIDE_ALL=1 plays every entrance and victory.
const ALL = !!process.env.MENU_ASIDE_ALL;
const played = [
  ...(ALL ? wornEffects("entrance") : [WIDE, SMALL]).map(
    (id) => ["wave", id] as const,
  ),
  ...(ALL ? wornEffects("victory") : ["meteor-victory"]).map(
    (id) => ["victory", id] as const,
  ),
];
test("no effect plays over the menu while it shows", async ({ browser }) => {
  test.setTimeout(90_000 + played.length * 15_000);
  const wrong: string[] = [];
  for (const [move, id] of played) {
    const page = await lobbyWearing(browser, PHONE, {
      [move === "wave" ? "entrance" : "victory"]: id,
    });
    await poke(page, move);
    const seen = await inkOverMenu(page),
      // The menu fades in the effect's first moments, as it fades in.
      over = seen.filter((s) => s.ms > 350 && s.menu > 0.5 && s.ink > 40),
      went = seen.some((s) => s.menu < 0.5),
      reached = Math.max(...seen.map((s) => s.faint));
    if (process.env.MENU_ASIDE_ALL)
      console.log(`${id}: ${reached.toFixed(0)} px over it, went: ${went}`);
    for (const s of over)
      wrong.push(`${id}: ${s.ink.toFixed(0)} px at ${s.ms.toFixed(0)} ms`);
    if (went && reached < 1) wrong.push(`${id}: the menu went for nothing`);
    await page.context().close();
  }
  expect(wrong).toEqual([]);
});
