import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { stillSkinPiece } from "../../apps/client/src/skins/still-skin-piece";
import { wornEffects } from "../../scripts/effect-spread/measure";
import { openLobby } from "./helpers";
import { shopServer } from "./shop-server";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const ME = "11111111-1111-4111-8111-111111111111";
const WIDE = "borealis-entrance";
/** Voltkit in every Legendary collection. */
const LEGENDARIES = CHAMPION_SKINS.filter(
  ({ id, rarity }) => rarity === "legendary" && id.startsWith("voltkit-"),
).map(({ id }) => id);

/**
 * What a player owns never disappears (owner, 22 Dec 2026): on the Lobby's
 * stage at Low and with Reduce motion an entrance or victory shows its still
 * version (lobby/still-stage.ts), which fades in, stays and fades out.
 */
test.use({
  viewport: { width: 667, height: 375 },
  hasTouch: true,
  isMobile: true,
});

/** The Lobby on a stage where nothing moves, wearing a wide entrance. */
async function stillLobby(page: Page, how: "low" | "reduced") {
  if (how === "reduced") await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(
    ({ id, low }) => {
      if (low) localStorage.setItem("ea-graphics", "low");
      (window as any).__raids = {
        stats: {},
        unlocked: [],
        cosmetics: [id],
        earned: [],
        loadout: { entrance: id },
      };
    },
    { id: WIDE, low: how === "low" },
  );
  const errors = await openLobby(page);
  await watch(page);
  return errors;
}
/** How something comes and goes: the ramps it is seen through, in ms. */
interface Fades {
  /** Each scene seen, once: the strength its fade starts and ends at, and
   *  how long it takes to come whole and to go. All 1 and 0 with no fade. */
  scenes: {
    piece: string;
    from: number;
    to: number;
    in: number;
    out: number;
  }[];
  /** The shortest fade the menu had on any frame; 0 if it had none. */
  menu: number;
}
/**
 * Notes every scene on the stage and the menu, frame by frame, and the fades
 * they are seen through. The fades are read from the page, not from the
 * strengths seen: they run on the browser's compositor, so the player sees
 * them whole while this thread, held up by the game's start-up work, can see
 * none of their frames (the issue #1682, 24 Dec 2026: on a slow runner the
 * first strength seen was 1).
 */
const watch = (page: Page) =>
  page.evaluate(() => {
    const opacity = (e: Element) => Number(getComputedStyle(e).opacity);
    const seen: { shown: [string, number][]; menu: number; invite: number }[] =
      [];
    const fades: Fades = { scenes: [], menu: Infinity };
    const noted = new WeakSet<Element>();
    (window as any).__seen = seen;
    (window as any).__fades = fades;
    const fadeOf = (e: HTMLElement): Fades["scenes"][number] => {
      const effect = e.getAnimations()[0]?.effect,
        frames = effect instanceof KeyframeEffect ? effect.getKeyframes() : [],
        ms = Number(effect?.getComputedTiming().duration ?? 0),
        whole = frames
          .filter((f) => Number(f.opacity) === 1)
          .map((f) => f.computedOffset);
      const strength = (f?: ComputedKeyframe) => Number(f?.opacity ?? 1);
      return {
        piece: e.dataset.piece!,
        from: strength(frames[0]),
        to: strength(frames.at(-1)),
        in: whole.length ? Math.round(Math.min(...whole) * ms) : 0,
        out: whole.length ? Math.round((1 - Math.max(...whole)) * ms) : 0,
      };
    };
    const look = () => {
      const scenes = Array.from(
        document.querySelectorAll<HTMLElement>(".lobby-still-scene.is-behind"),
      );
      for (const e of scenes)
        if (opacity(e) > 0 && !noted.has(e)) {
          noted.add(e);
          fades.scenes.push(fadeOf(e));
        }
      const rail = getComputedStyle(document.querySelector(".lobby-rail")!);
      fades.menu = Math.min(
        fades.menu,
        rail.transitionProperty === "opacity"
          ? parseFloat(rail.transitionDuration) * 1000
          : 0,
      );
      seen.push({
        shown: scenes
          .map((e): [string, number] => [e.dataset.piece!, opacity(e)])
          .filter(([, o]) => o > 0),
        menu: opacity(document.querySelector(".lobby-rail")!),
        invite: opacity(document.querySelector("#lobby-invite")!),
      });
      requestAnimationFrame(look);
    };
    look();
  });
type Seen = { shown: [string, number][]; menu: number; invite: number }[];
const seen = (page: Page): Promise<Seen> =>
  page.evaluate(() => (window as any).__seen);
const fades = (page: Page): Promise<Fades> =>
  page.evaluate(() => (window as any).__fades);
/** The shortest ramp that is a fade and not a blink (ms). */
const A_FADE = 200;
const painted = (page: Page) =>
  expect
    .poll(
      () =>
        page.locator("#lobby-fighter .lobby-still-scene image[href]").count(),
      { timeout: 20_000 },
    )
    .toBeGreaterThan(0);
/** A tap whose line brings the entrance. */
const tapForEntrance = (page: Page) =>
  page.evaluate(() => {
    const real = Math.random,
      rolls = [0.99, 0.01];
    Math.random = () => rolls.shift() ?? real();
    document.getElementById("lobby-fighter-tap")!.click();
    Math.random = real;
  });
const friend = (n: number, character: string, entrance: string) => ({
  id: `${n}`.repeat(8) + "-3333-4333-8333-333333333333",
  name: `Pal ${n}`,
  character,
  look: { entrance },
});
const join = (page: Page, friends: unknown[]) =>
  page.evaluate(
    ([me, friends]) =>
      (window as any).__sock.fire("party", {
        code: "PARTYE",
        leader: me,
        members: [
          { id: me, name: "tester", character: "voltkit" },
          ...(friends as unknown[]),
        ],
      }),
    [ME, friends] as const,
  );
const showing = (id: string) => (frames: Seen) =>
  frames.some(({ shown }) => shown.some(([was, o]) => was === id && o === 1));

for (const how of ["low", "reduced"] as const) {
  test(`${how}: a tap shows the entrance, still, and the menu makes way`, async ({
    page,
  }) => {
    const errors = await stillLobby(page, how);
    await painted(page);
    // Its pictures lie in the fighter's own box, so it stands in its scene.
    const boxes = await page.evaluate(() =>
      [
        "#lobby-fighter-art > svg",
        "#lobby-fighter > .lobby-still-scene.is-behind",
        "#lobby-fighter > .lobby-still-scene.is-front",
      ].map((q) => {
        const { x, y, width, height } = document
          .querySelector(q)!
          .getBoundingClientRect();
        return { x, y, width, height };
      }),
    );
    // The still fighter breathes at Low, by under two pixels.
    for (const side of ["x", "y", "width", "height"] as const)
      for (const box of boxes)
        expect(Math.abs(box[side] - boxes[0][side])).toBeLessThan(4);
    await tapForEntrance(page);
    await expect.poll(async () => showing(WIDE)(await seen(page))).toBe(true);
    await page.waitForTimeout(2500);
    const frames = await seen(page);
    // Faded both ways, never from nothing to whole: seen once, through one
    // fade that starts and ends at nothing.
    const { scenes, menu } = await fades(page);
    expect(scenes.map(({ piece, from, to }) => ({ piece, from, to }))).toEqual([
      { piece: WIDE, from: 0, to: 0 },
    ]);
    expect(scenes[0].in).toBeGreaterThanOrEqual(A_FADE);
    expect(scenes[0].out).toBeGreaterThanOrEqual(A_FADE);
    // The menu went, and by a fade.
    expect(Math.min(...frames.map((f) => f.menu))).toBe(0);
    expect(menu).toBeGreaterThanOrEqual(A_FADE);
    expect(frames.at(-1)).toEqual({ shown: [], menu: 1, invite: 1 });
    expect(errors).toEqual([]);
  });

  test(`${how}: friends who join together show theirs one after another`, async ({
    page,
  }) => {
    const errors = await stillLobby(page, how);
    await painted(page);
    await join(page, [
      friend(3, "tidefin", WIDE),
      friend(7, "lumoth", "smoke-entrance"),
    ]);
    for (const id of [WIDE, "smoke-entrance"])
      await expect
        .poll(async () => showing(id)(await seen(page)), { timeout: 20_000 })
        .toBe(true);
    await expect(
      page.locator(".lobby-slot-wrap .lobby-still-scene"),
    ).toHaveCount(0, { timeout: 10_000 });
    const frames = await seen(page);
    expect(Math.max(...frames.map((f) => f.shown.length))).toBe(1);
    // INVITE goes for the wide one alone, and the menu for neither.
    const at = (id: string) =>
      frames.filter((f) => f.shown.some(([was, o]) => was === id && o === 1));
    expect(Math.max(...at(WIDE).map((f) => f.invite))).toBe(0);
    expect(at("smoke-entrance").at(-1)!.invite).toBe(1);
    expect(Math.min(...frames.map((f) => f.menu))).toBe(1);
    expect(errors).toEqual([]);
  });
}

test("a Legendary skin's own landing shows with no Entrance worn, yours and a friend's", async ({
  page,
}) => {
  const mine = "voltkit-stars-stripes",
    theirs = "tidefin-wa-no-kokoro";
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  await shopServer(page, {
    owned: [mine],
    looks: { voltkit: { skin: mine, stage: 1 } },
  });
  const errors = await openLobby(page);
  await watch(page);
  await painted(page);
  await tapForEntrance(page);
  await expect.poll(async () => showing(mine)(await seen(page))).toBe(true);
  const pal = friend(3, "tidefin", "");
  await join(page, [
    { ...pal, look: {}, skin: { skin: theirs, stage: 1 } },
    { ...friend(7, "lumoth", ""), look: {} },
  ]);
  await expect
    .poll(async () => showing(theirs)(await seen(page)), { timeout: 20_000 })
    .toBe(true);
  await expect(page.locator(".lobby-slot-wrap .lobby-still-scene")).toHaveCount(
    0,
    { timeout: 10_000 },
  );
  // One fade each, and nothing for the friend in no skin.
  const { scenes } = await fades(page);
  expect(scenes.map(({ piece, from, to }) => ({ piece, from, to }))).toEqual([
    { piece: mine, from: 0, to: 0 },
    { piece: theirs, from: 0, to: 0 },
  ]);
  expect(errors).toEqual([]);
});

test("a friend who joins under a screen shows theirs once it closes", async ({
  page,
}) => {
  await stillLobby(page, "low");
  await painted(page);
  await page.click("#home-settings");
  await expect(page.locator(".lobby-layer")).toHaveClass(/is-covered/);
  await join(page, [friend(3, "tidefin", "smoke-entrance")]);
  await page.waitForTimeout(3500);
  expect(showing("smoke-entrance")(await seen(page))).toBe(false);
  await page.keyboard.press("Escape");
  await expect
    .poll(async () => showing("smoke-entrance")(await seen(page)), {
      timeout: 10_000,
    })
    .toBe(true);
});

test("no still entrance or victory lies over the fighter's face", async ({
  page,
}) => {
  await page.route("**/still-stage-page", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>pieces</title>",
    }),
  );
  await page.goto("/still-stage-page");
  await page.evaluate("window.__name = (f) => f");
  const pieces = (["entrance", "victory"] as const).flatMap((slot) => [
    ...wornEffects(slot).map((id) => ({ slot, id })),
    // One of each collection: what its skins bring themselves.
    ...LEGENDARIES.flatMap((skin) =>
      stillSkinPiece(slot, skin) ? [{ slot, skin }] : [],
    ),
  ]);
  const found = await page.evaluate(
    async ([root, pieces]) => {
      const { paintStillPiece, PIECE_BOX } = await import(
        `/@fs${root}/apps/client/src/art/still-piece-paint.ts`
      );
      const { x, y, w, h } = PIECE_BOX;
      const canvas = () => {
        const el = document.createElement("canvas");
        el.width = w;
        el.height = h;
        const ctx = el.getContext("2d", { willReadFrequently: true })!;
        ctx.translate(-x, -y);
        return ctx;
      };
      const ink = (ctx: CanvasRenderingContext2D, box: number[]) => {
        const { data } = ctx.getImageData(box[0], box[1], box[2], box[3]);
        return data.filter((a, i) => i % 4 === 3 && a > 20).length;
      };
      return pieces.map((piece) => {
        const behind = canvas(),
          front = canvas();
        paintStillPiece(behind, front, piece, "voltkit");
        return {
          id: piece.id ?? `${piece.skin} (${piece.slot})`,
          drawn: ink(behind, [0, 0, w, h]) + ink(front, [0, 0, w, h]),
          before: ink(front, [0, 0, w, h]),
          // The eyes, cheeks and mouth in the art.
          face: ink(front, [78 - x, 88 - y, 44, 32]),
        };
      });
    },
    [ROOT, pieces] as const,
  );
  expect(found.filter((f) => !f.drawn)).toEqual([]);
  // The measure sees what is drawn before a fighter, only not on its face.
  expect(found.some((f) => f.before > 100)).toBe(true);
  expect(found.filter((f) => f.face)).toEqual([]);
});
