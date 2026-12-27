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
  line?: { top: number; foot: number };
}
/**
 * One going or coming back of the menu or INVITE, read from its parts'
 * transitions the moment the layer's class changes: how long each fades,
 * from what to what, and how solid it is held at the fade's middle. A part
 * with no fade (it would blink) is undefined.
 *
 * Read from the transitions, not from the frames: on a slow renderer one
 * frame outlasts the 0.2 s fade, and the frames show only whole and gone
 * (main's full run 51597691644, 24 Dec: with the CPU slowed eight times
 * the menu read 1.00 then 0.02 a frame later, its transition running all
 * the while).
 */
interface Fade {
  what: "menu" | "invite";
  away: boolean;
  parts: ({ ms: number; from: number; to: number; half: number } | undefined)[];
}
/** Tap the fighter so it plays `move`, watching the stage every frame. */
const poke = (page: Page, move: "wave" | "victory" | "basic") =>
  page.evaluate((move) => {
    const layer = document.querySelector<HTMLElement>(".lobby-layer")!,
      shown = (el: Element, pseudo?: string) =>
        Number(getComputedStyle(el, pseudo).opacity),
      fades: Fade[] = ((window as any).__fades = []),
      parts: Record<Fade["what"], [Element, string?][]> = {
        // One thing: the buttons, the slab and its cream edge.
        menu: [
          [layer.querySelector(".lobby-rail")!],
          [layer, "::after"],
          [layer.querySelector(".lobby-backdrop")!, "::after"],
        ],
        invite: [[layer.querySelector("#lobby-invite")!]],
      },
      isAway = (what: Fade["what"]) =>
        layer.classList.contains(`is-${what}-aside`),
      was = { menu: isAway("menu"), invite: isAway("invite") },
      fadeOf = ([el, pseudo]: [Element, string?]) => {
        // Reading the style starts the transition the new class asks for.
        shown(el, pseudo);
        const fade = el.getAnimations({ subtree: true }).find((a) => {
          const effect = a.effect as KeyframeEffect | null;
          return (
            a instanceof CSSTransition &&
            a.transitionProperty === "opacity" &&
            effect?.target === el &&
            (effect.pseudoElement ?? undefined) === pseudo
          );
        });
        if (!fade) return undefined;
        const effect = fade.effect as KeyframeEffect,
          frames = effect.getKeyframes(),
          ms = Number(effect.getTiming().duration);
        // Held at its middle to look at, then played from its start.
        fade.pause();
        fade.currentTime = ms / 2;
        const half = shown(el, pseudo);
        fade.currentTime = 0;
        fade.play();
        return {
          ms,
          from: Number(frames[0].opacity),
          to: Number(frames.at(-1)!.opacity),
          half,
        };
      };
    (window as any).__fadeWatch?.disconnect();
    ((window as any).__fadeWatch = new MutationObserver(() => {
      for (const what of ["menu", "invite"] as const) {
        const away = isAway(what);
        if (away === was[what]) continue;
        was[what] = away;
        fades.push({ what, away, parts: parts[what].map(fadeOf) });
      }
    })).observe(layer, { attributes: true, attributeFilter: ["class"] });
    const seen: Seen[] = ((window as any).__seen = []),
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
            : {
                top: bubble.offsetTop,
                foot: bubble.offsetTop + bubble.offsetHeight,
              },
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
const stageFades = (page: Page): Promise<Fade[]> =>
  page.evaluate(() => (window as any).__fades);
/** Went once and came back once, every part of it fading as one. */
const fadedOnce = (fades: Fade[], what: Fade["what"]) => {
  const mine = fades.filter((fade) => fade.what === what);
  expect(mine.map(({ away }) => away)).toEqual([true, false]);
  for (const { away, parts } of mine) {
    for (const part of parts) {
      expect(
        part,
        `${what} ${away ? "goes" : "comes back"} with no fade`,
      ).toBeDefined();
      expect([part!.from, part!.to]).toEqual(away ? [1, 0] : [0, 1]);
      // 0.2 s out, 0.3 s back (lobby-stage-aside.css): never a blink.
      expect(part!.ms).toBeGreaterThanOrEqual(150);
      expect(part!.half).toBeGreaterThan(0.05);
      expect(part!.half).toBeLessThan(0.95);
      expect(part!.ms).toBe(parts[0]!.ms);
      expect(Math.abs(part!.half - parts[0]!.half)).toBeLessThan(0.02);
    }
  }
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
    // Whole again at the end.
    await expect.poll(() => menuOpacity(page), { timeout: 10_000 }).toBe(1);
    await expect.poll(() => inviteOpacity(page), { timeout: 10_000 }).toBe(1);
    // One thing in every frame seen: the buttons, the slab and its cream
    // edge.
    for (const {
      menu: [rail, slab, edge],
    } of await stageSeen(page)) {
      expect(Math.abs(rail - slab)).toBeLessThan(0.02);
      expect(Math.abs(rail - edge)).toBeLessThan(0.02);
    }
    const fades = await stageFades(page);
    fadedOnce(fades, "menu");
    fadedOnce(fades, "invite");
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
    // Never lower than that: the scene's own ink is not its head. (One of two
    // rows is held by the top bar over a tall head: it starts higher then.)
    for (const { line: said } of line)
      if (said!.top >= still.top)
        expect(said!.foot).toBeLessThanOrEqual(still.foot + 2);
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
  // INVITE stands on the fighter's left here, and goes on its own time.
  await expect.poll(() => inviteOpacity(page)).toBe(0);
  await snap(page, info, "lobby-stage-aside-party");
  await expect.poll(() => menuOpacity(page), { timeout: 10_000 }).toBe(1);
  await expect.poll(() => inviteOpacity(page), { timeout: 10_000 }).toBe(1);
  await page.context().close();
});

test("INVITE makes way for a friend's entrance as they join, the menu stays", async ({
  browser,
}, info) => {
  const page = await lobbyWearing(browser, PHONE, {});
  // By their classes: INVITE itself pops in at the row's new end.
  const layer = page.locator(".lobby-layer");
  await layer.evaluate((el) => {
    const went: string[] = ((window as any).__went = []);
    new MutationObserver(() => {
      if (el.classList.contains("is-menu-aside")) went.push("menu");
    }).observe(el, { attributes: true, attributeFilter: ["class"] });
  });
  await joinParty(page, ME);
  await expect(layer).toHaveClass(/is-invite-aside/, { timeout: 40_000 });
  await expect.poll(() => inviteOpacity(page)).toBe(0);
  await snap(page, info, "lobby-stage-aside-join");
  await expect(layer).not.toHaveClass(/is-invite-aside/, { timeout: 10_000 });
  await expect.poll(() => inviteOpacity(page)).toBe(1);
  expect(await page.evaluate(() => (window as any).__went)).toEqual([]);
  await page.context().close();
});

/** How far into INVITE's word a scene may brush, in px on this phone
 *  (lobby/stage-aside.ts, 4 rig units). */
const BRUSH = 8;
interface Ink {
  ms: number;
  /** Ink over it (px²), past a brush; `faint` with the softest edges. */
  ink: number;
  faint: number;
  /** How solid it is. */
  shown: number;
  /** The game has sent it away (the layer's class). */
  away: boolean;
  /** Its fade under way, by the fade's own clock: how long it takes (ms). */
  fade?: number;
}
/** The fade out, in ms (lobby-stage-aside.css). */
const FADE_OUT = 200;
/**
 * Whether an effect's ink lies over something the player still sees in full.
 * Each sample is one moment of the game: its canvases, the layer's class and
 * the fade are read in one go, with no frame or timer of the game's between.
 *
 * Fine while it fades out, in a fade no longer than the stylesheet's: it
 * goes in the effect's first moments, as the effect fades in. No clock of
 * this test's judges it. It used to: ink over a menu more than half
 * solid counted from 350 ms after the tap. But a sample reads back every
 * canvas on the stage, and on a slow machine that takes longer than the
 * frames it reads, so the game's timer and its next frames wait behind it,
 * and the opacity read here is the last frame's. At an eighth of this
 * machine's speed the samples came 150 to 900 ms apart and the menu still
 * read solid 735 ms after the tap, though it had been sent away at the tap
 * (main red, the issue #1696, 25 Dec 2026).
 */
const overSolid = (s: Ink) =>
  s.ink > 40 &&
  s.shown > 0.5 &&
  !(s.away && s.fade !== undefined && s.fade <= FADE_OUT);
/**
 * While the effect plays, ten times a second: how much of its ink lies over
 * the menu and over INVITE, how solid each is, and whether it was sent away.
 */
const inkOver = (page: Page) =>
  page.evaluate(async (brush) => {
    const rect = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect(),
      edge = rect(".lobby-menu-edge"),
      slot = rect("#lobby-invite .lobby-slot"),
      word = rect("#lobby-invite small");
    /** One canvas's ink from `left` to `right(y)`, down to `bottom` (px). */
    const inkOf = (
      canvas: HTMLCanvasElement,
      left: number,
      right: (y: number) => number,
      top: number,
      bottom: number,
    ) => {
      const box = canvas.getBoundingClientRect(),
        px = canvas.width / box.width,
        across = (x: number) =>
          Math.min(canvas.width, Math.max(0, Math.floor((x - box.left) * px))),
        down = (y: number) =>
          Math.min(canvas.height, Math.max(0, Math.floor((y - box.top) * px))),
        x0 = across(left),
        y0 = down(top),
        width = Math.max(across(right(top)), across(right(bottom))) - x0,
        height = down(bottom) - y0;
      let ink = 0,
        faint = 0;
      if (width > 0 && height > 0) {
        const { data } = canvas
          .getContext("2d")!
          .getImageData(x0, y0, width, height);
        for (let row = 0; row < height; row++) {
          const end = across(right(box.top + (y0 + row) / px)) - x0;
          for (let x = 0; x < end; x++) {
            const alpha = data[(row * width + x) * 4 + 3];
            if (alpha > 20) faint++;
            if (alpha > 60) ink++;
          }
        }
      }
      return { ink: ink / px / px, faint: faint / px / px };
    };
    /** Over the stage: the fighter's canvas and its scene's (scene-canvas.ts). */
    const inkIn = (...area: [number, (y: number) => number, number, number]) =>
      [...document.querySelectorAll<HTMLCanvasElement>("#lobby-fighter canvas")]
        .filter((canvas) => canvas.width > 0)
        .map((canvas) => inkOf(canvas, ...area))
        .reduce(
          (sum, one) => ({
            ink: sum.ink + one.ink,
            faint: sum.faint + one.faint,
          }),
          { ink: 0, faint: 0 },
        );
    const layer = document.querySelector(".lobby-layer")!,
      solid = (what: "menu" | "invite", selector: string) => {
        const el = document.querySelector(selector)!,
          // Reading the style starts the fade a new class asks for.
          shown = Number(getComputedStyle(el).opacity);
        return {
          shown,
          away: layer.classList.contains(`is-${what}-aside`),
          fade: el
            .getAnimations()
            .filter(
              (fade) =>
                fade instanceof CSSTransition &&
                fade.transitionProperty === "opacity",
            )
            .map((fade) => Number(fade.effect!.getTiming().duration))[0],
        };
      },
      seen: { menu: Ink[]; invite: Ink[] } = { menu: [], invite: [] },
      start = performance.now();
    while (performance.now() - start < 3300) {
      const ms = performance.now() - start;
      seen.menu.push({
        ms,
        // The menu's edge slants: how far right it is at each height.
        ...inkIn(
          0,
          (y) => edge.right - (edge.width * (y - edge.top)) / edge.height,
          0,
          innerHeight,
        ),
        ...solid("menu", ".lobby-rail"),
      });
      seen.invite.push({
        ms,
        // Its plus and its word.
        ink: inkIn(
          word.left + brush,
          () => word.right,
          slot.top,
          word.bottom - brush,
        ).ink,
        faint: inkIn(word.left, () => word.right, slot.top, word.bottom).faint,
        ...solid("invite", "#lobby-invite"),
      });
      await new Promise((done) => setTimeout(done, 100));
    }
    return seen;
  }, BRUSH);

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
      const over = seen.filter(overSolid),
        went = seen.some((s) => s.shown < 0.5),
        reached = Math.max(...seen.map((s) => s.faint));
      if (ALL)
        console.log(
          `${id}, ${what}: ${reached.toFixed(0)} px over it, went: ${went}`,
        );
      for (const s of over)
        wrong.push(
          `${id}, ${what}: ${s.ink.toFixed(0)} px at ${s.ms.toFixed(0)} ms, ` +
            `${s.shown.toFixed(2)} solid, ${s.away ? "sent away" : "not sent away"}`,
        );
      if (went && reached < 1) wrong.push(`${id}: ${what} went for nothing`);
    }
    await page.context().close();
  }
  expect(wrong).toEqual([]);
});
