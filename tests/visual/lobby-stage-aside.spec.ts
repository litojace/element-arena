import { expect, test, type Browser, type Page } from "@playwright/test";
import { landing } from "../../apps/client/src/animation/move-rise";
import { wornEffects } from "../../scripts/effect-spread/measure";
import { openLobby, snap } from "./helpers";

// The Lobby's left menu and INVITE make way for a wide entrance or victory
// your tap plays (owner, 22 Dec 2026): each fades out and back in, the menu's
// buttons, slab and cream edge as one, only when the effect really reaches
// it, and a touch there still opens the button under it
// (lobby/stage-aside.ts). The fighter's line comes once it has landed
// (lobby/speech-bubble.ts).
const PHONE = { width: 667, height: 375 };
const WIDE = "borealis-entrance",
  SMALL = "smoke-entrance";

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

/** One frame of the stage: how solid each part is, the line's foot (px). */
interface Seen {
  ms: number;
  menu: number[];
  invite: number;
  line?: number;
}
/** Tap the fighter so it plays `move`, watching the stage every frame. */
const poke = (page: Page, move: "wave" | "victory" | "basic") =>
  page.evaluate((move) => {
    const layer = document.querySelector<HTMLElement>(".lobby-layer")!,
      shown = (el: Element, pseudo?: string) =>
        Number(getComputedStyle(el, pseudo).opacity),
      seen: Seen[] = ((window as any).__seen = []),
      bubble = document.getElementById("lobby-emote-bubble")!,
      start = performance.now(),
      watch = () => {
        seen.push({
          ms: performance.now() - start,
          menu: [
            shown(layer.querySelector(".lobby-rail")!),
            shown(layer, "::after"),
            shown(layer.querySelector(".lobby-backdrop")!, "::after"),
          ],
          invite: shown(layer.querySelector("#lobby-invite")!),
          line: bubble.hidden
            ? undefined
            : bubble.offsetTop + bubble.offsetHeight,
        });
        if (performance.now() - start < 4000) requestAnimationFrame(watch);
      };
    // The line is picked at random (lobby-quips.ts): "Oh hey!" waves, "Lobby
    // legend" cheers, "Hi-YAH!" swings on the spot.
    const real = Math.random,
      picks = [0.99, { wave: 0.01, victory: 2.5 / 30, basic: 12.5 / 30 }[move]];
    Math.random = () => picks.shift() ?? real();
    document.getElementById("lobby-fighter-tap")!.click();
    Math.random = real;
    requestAnimationFrame(watch);
  }, move);
const stageSeen = (page: Page): Promise<Seen[]> =>
  page.evaluate(() => (window as any).__seen);
const opacityOf = (page: Page, selector: string) =>
  page.evaluate(
    (s) => Number(getComputedStyle(document.querySelector(s)!).opacity),
    selector,
  );
const menuOpacity = (page: Page) => opacityOf(page, ".lobby-rail"),
  inviteOpacity = (page: Page) => opacityOf(page, "#lobby-invite");
/** Whole, faded away once, and whole again at the end. */
const fadedOnce = (opacity: number[]) => {
  expect(opacity.some((o) => o > 0.05 && o < 0.95)).toBe(true);
  const turns = opacity.filter((o, i) => i && o > 0 !== opacity[i - 1] > 0);
  expect(turns.length).toBeLessThanOrEqual(2);
  expect(opacity.at(-1)).toBe(1);
};

for (const [size, viewport] of [
  ["667", PHONE],
  ["844", { width: 844, height: 390 }],
] as const)
  test(`the menu and INVITE fade away from a wide effect and come back (${size})`, async ({
    browser,
  }, info) => {
    const page = await lobbyWearing(browser, viewport, { entrance: WIDE });
    await poke(page, "wave");
    await expect.poll(() => menuOpacity(page)).toBe(0);
    expect(await inviteOpacity(page)).toBe(0);
    await snap(page, info, `lobby-stage-aside-${size}`);
    await page.waitForTimeout(4100);
    const seen = await stageSeen(page);
    // One thing: the buttons, the slab and its cream edge.
    for (const {
      menu: [rail, slab, edge],
    } of seen) {
      expect(Math.abs(rail - slab)).toBeLessThan(0.02);
      expect(Math.abs(rail - edge)).toBeLessThan(0.02);
    }
    fadedOnce(seen.map(({ menu: [rail] }) => rail));
    fadedOnce(seen.map(({ invite }) => invite));
    await page.context().close();
  });

test("the menu and INVITE stay for an effect that doesn't reach them", async ({
  browser,
}) => {
  const page = await lobbyWearing(browser, PHONE, { entrance: SMALL });
  await poke(page, "wave");
  await page.waitForTimeout(4100);
  for (const { menu, invite } of await stageSeen(page))
    expect([...menu, invite]).toEqual([1, 1, 1, 1]);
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

test("a tap on the faded INVITE opens it and brings it back", async ({
  browser,
}) => {
  const page = await lobbyWearing(browser, PHONE, { entrance: WIDE });
  const invite = (await page.locator("#lobby-invite button").boundingBox())!;
  await poke(page, "wave");
  await expect.poll(() => inviteOpacity(page)).toBe(0);
  await page.touchscreen.tap(
    invite.x + invite.width / 2,
    invite.y + invite.height / 2,
  );
  await expect(page.locator(".ui-panel, dialog[open]").first()).toBeVisible();
  await expect.poll(() => inviteOpacity(page)).toBe(1);
  await page.context().close();
});

for (const move of ["wave", "victory"] as const)
  test(`the fighter's line waits until it has landed (${move})`, async ({
    browser,
  }) => {
    const page = await lobbyWearing(browser, PHONE, {
      entrance: WIDE,
      victory: "meteor-victory",
    });
    // Where a line goes over a fighter standing still.
    await poke(page, "basic");
    await page.waitForTimeout(4500);
    const still = (await stageSeen(page)).find((s) => s.line)!.line!;
    await poke(page, move);
    await page.waitForTimeout(4500);
    const line = (await stageSeen(page)).filter((s) => s.line !== undefined),
      lands = landing(move, "voltkit", null, move === "wave" ? 2.5 : 3).at;
    expect(lands).toBeGreaterThan(0.4);
    expect(line.length).toBeGreaterThan(0);
    expect(line[0].ms).toBeGreaterThan(lands * 1000 - 50);
    // Never lower than that: the scene's own ink is not its head.
    for (const { line: foot } of line)
      expect(foot!).toBeLessThanOrEqual(still + 2);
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

test("in a party, the menu and INVITE make way for the leader's effect your tap plays", async ({
  browser,
}, info) => {
  const page = await lobbyWearing(browser, PHONE, {});
  await joinParty(page, PAL);
  const middle = page.locator("#lobby-fighter-art");
  await expect(middle).toHaveAttribute("data-preview-champion", "tidefin");
  await expect(middle).toHaveClass(/is-ready/, { timeout: 40_000 });
  await poke(page, "wave");
  await expect.poll(() => menuOpacity(page)).toBe(0);
  // INVITE stands on the fighter's left here.
  expect(await inviteOpacity(page)).toBe(0);
  await snap(page, info, "lobby-stage-aside-party");
  await expect.poll(() => menuOpacity(page), { timeout: 10_000 }).toBe(1);
  await expect.poll(() => inviteOpacity(page), { timeout: 10_000 }).toBe(1);
  await page.context().close();
});

test("a friend's entrance as they join leaves the menu and INVITE", async ({
  browser,
}) => {
  const page = await lobbyWearing(browser, PHONE, {});
  await joinParty(page, ME);
  await expect(page.locator("#lobby-slot-0 .lobby-member-art")).toHaveAttribute(
    "data-rig-state",
    "wave",
    { timeout: 40_000 },
  );
  // By their classes: INVITE itself pops in at the row's new end.
  for (let i = 0; i < 20; i++) {
    await expect(page.locator(".lobby-layer")).not.toHaveClass(/is-\w+-aside/);
    await page.waitForTimeout(100);
  }
  await page.context().close();
});

interface Ink {
  ms: number;
  /** Ink over it (px²); `faint` with the softest edges. */
  ink: number;
  faint: number;
  /** How solid it is. */
  shown: number;
}
/**
 * While the effect plays, ten times a second: how much of its ink lies over
 * the menu and over INVITE, and how solid each is.
 */
const inkOver = (page: Page) =>
  page.evaluate(async () => {
    const canvas = document.querySelector<HTMLCanvasElement>(
        "#lobby-fighter-art > canvas",
      )!,
      ctx = canvas.getContext("2d")!,
      box = canvas.getBoundingClientRect(),
      edge = document
        .querySelector(".lobby-menu-edge")!
        .getBoundingClientRect(),
      slot = document
        .querySelector("#lobby-invite .lobby-slot")!
        .getBoundingClientRect(),
      word = document
        .querySelector("#lobby-invite small")!
        .getBoundingClientRect(),
      px = canvas.width / box.width,
      across = (x: number) =>
        Math.min(canvas.width, Math.max(0, Math.floor((x - box.left) * px))),
      down = (y: number) =>
        Math.min(canvas.height, Math.max(0, Math.floor((y - box.top) * px)));
    /** Ink from `left` to `right(y)`, in the canvas's pixels. */
    const inkIn = (
      left: number,
      right: (y: number) => number,
      top = 0,
      bottom = canvas.height,
    ) => {
      const width =
        Math.max(...[top, bottom - 1].map((y) => Math.floor(right(y)))) - left;
      let ink = 0,
        faint = 0;
      if (width > 0 && bottom > top) {
        const { data } = ctx.getImageData(left, top, width, bottom - top);
        for (let i = 0; i * 4 < data.length; i++) {
          const alpha = data[i * 4 + 3];
          if (
            alpha <= 20 ||
            left + (i % width) > right(top + Math.floor(i / width))
          )
            continue;
          faint++;
          if (alpha > 60) ink++;
        }
      }
      return { ink: ink / px / px, faint: faint / px / px };
    };
    const shown = (selector: string) =>
        Number(getComputedStyle(document.querySelector(selector)!).opacity),
      seen: { menu: Ink[]; invite: Ink[] } = { menu: [], invite: [] },
      start = performance.now();
    while (performance.now() - start < 3300) {
      const ms = performance.now() - start;
      seen.menu.push({
        ms,
        // The menu's edge slants: how far right it is in each row of pixels.
        ...inkIn(0, (y) => {
          const part = (box.top + y / px - edge.top) / edge.height;
          return (edge.right - edge.width * part - box.left) * px;
        }),
        shown: shown(".lobby-rail"),
      });
      seen.invite.push({
        ms,
        ...inkIn(
          // Its plus and its word.
          across(word.left),
          () => across(word.right),
          down(slot.top),
          down(word.bottom),
        ),
        shown: shown("#lobby-invite"),
      });
      await new Promise((done) => setTimeout(done, 100));
    }
    return seen;
  });

// The table and the stage agree on the real page: no effect plays over the
// menu or INVITE while they show, and neither goes for one that stays clear.
// STAGE_ASIDE_ALL=1 plays every entrance and victory.
const ALL = !!process.env.STAGE_ASIDE_ALL;
const played = [
  ...(ALL ? wornEffects("entrance") : [WIDE, SMALL]).map(
    (id) => ["wave", id] as const,
  ),
  ...(ALL ? wornEffects("victory") : ["meteor-victory"]).map(
    (id) => ["victory", id] as const,
  ),
];
test("no effect plays over the menu or INVITE while they show", async ({
  browser,
}) => {
  test.setTimeout(90_000 + played.length * 15_000);
  const wrong: string[] = [];
  for (const [move, id] of played) {
    const page = await lobbyWearing(browser, PHONE, {
      [move === "wave" ? "entrance" : "victory"]: id,
    });
    await poke(page, move);
    for (const [what, seen] of Object.entries(await inkOver(page))) {
      // They fade in the effect's first moments, as it fades in.
      const over = seen.filter(
          (s) => s.ms > 350 && s.shown > 0.5 && s.ink > 40,
        ),
        went = seen.some((s) => s.shown < 0.5),
        reached = Math.max(...seen.map((s) => s.faint));
      if (ALL)
        console.log(
          `${id}, ${what}: ${reached.toFixed(0)} px over it, went: ${went}`,
        );
      for (const s of over)
        wrong.push(
          `${id}, ${what}: ${s.ink.toFixed(0)} px at ${s.ms.toFixed(0)} ms`,
        );
      if (went && reached < 1) wrong.push(`${id}: ${what} went for nothing`);
    }
    await page.context().close();
  }
  expect(wrong).toEqual([]);
});
