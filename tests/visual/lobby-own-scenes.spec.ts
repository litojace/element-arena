import { expect, test, type Page } from "@playwright/test";
import { openLobby, openWardrobe, snap } from "./helpers";
import { partyOf } from "./party-joins";
import { shopServer } from "./shop-server";

// A skin's own entrance or victory (skins/own-scene.ts), played by a tap in
// the Lobby, has the room a worn one has: its own canvas (scene-canvas.ts),
// and INVITE makes way for it (lobby/stage-aside.ts). Until 25 Dec 2026 it was
// drawn on the fighter's canvas, which cut the widest flat at both sides, over
// INVITE's word.
test.use({
  viewport: { width: 667, height: 375 },
  isMobile: true,
  hasTouch: true,
});
test.setTimeout(120_000);

type Move = "wave" | "victory";
/** One a drawing, and whether it reaches INVITE's word on this phone. */
const SCENES: [skin: string, move: Move, wide: boolean][] = [
  ["voltkit-stormcrown", "wave", true],
  ["voltkit-goldmend", "wave", true],
  ["voltkit-stormcrown", "victory", true],
  ["voltkit-goldmend", "victory", true],
  ["voltkit-stars-stripes", "victory", true],
  ["voltkit-wa-no-kokoro", "victory", true],
  ["voltkit-alma-mexicana", "victory", true],
  ["voltkit-sky-pirates", "victory", true],
  ["voltkit-hua-yun", "victory", true],
  ["voltkit-hon-viet", "victory", true],
  ["voltkit-arirang", "victory", true],
  ["voltkit-sun-dynasty", "victory", true],
  ["voltkit-nova-vanguard", "victory", true],
];

/** The Lobby with this skin on your fighter, its rig ready. */
async function lobbyIn(page: Page, skin: string, still = false) {
  const [champ] = skin.split("-");
  await page.addInitScript((c) => ((window as any).__savedFighter = c), champ);
  await shopServer(page, {
    looks: { [champ]: { skin, stage: 3 } },
    owned: [skin],
  });
  await openLobby(page);
  if (!still)
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
      timeout: 40_000,
    });
}

/** Ink on the outermost columns of a canvas that shows some, at any moment. */
interface Seen {
  /** The scene's canvas: how often it had ink, and how much on its edges. */
  scene: { frames: number; edges: number };
  /** Rows of ink on the same edges of the fighter's own canvas that don't go
   *  on past them on the scene's (stage-scene/scene-canvas.ts). */
  fighter: number;
  /** INVITE went out of the way. */
  aside: boolean;
}
/** Tap the fighter so it makes this move. */
const tap = (page: Page, move: Move) =>
  page.evaluate((move) => {
    // The line is picked at random (lobby-quips.ts): one waves, one cheers.
    const real = Math.random,
      picks = [0.99, { wave: 0.01, victory: 2.5 / 30 }[move]];
    Math.random = () => picks.shift() ?? real();
    document.getElementById("lobby-fighter-tap")!.click();
    Math.random = real;
  }, move);
/** Watch the figure on its stage to the end of the move. */
const watched = (page: Page, figure = "#lobby-fighter") =>
  page.evaluate(async (figure): Promise<Seen> => {
    const inked = (canvas: HTMLCanvasElement, x: number, width: number) => {
        const { data } = canvas
          .getContext("2d")!
          .getImageData(x, 0, width, canvas.height);
        let count = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 40) count++;
        return count;
      },
      edges = (canvas: HTMLCanvasElement) =>
        inked(canvas, 0, 1) + inked(canvas, canvas.width - 1, 1),
      alphaAt = (canvas: HTMLCanvasElement, x: number) => {
        const column = canvas
          .getContext("2d")!
          .getImageData(x, 0, 1, canvas.height).data;
        return (row: number) => column[row * 4 + 3] ?? 0;
      },
      /** Rows with ink on the fighter's sides, and none beside it there. */
      cut = (fighter: HTMLCanvasElement, scene: HTMLCanvasElement | null) => {
        if (!edges(fighter)) return 0;
        if (!scene?.width) return edges(fighter);
        const a = fighter.getBoundingClientRect(),
          b = scene.getBoundingClientRect(),
          fine = scene.width / b.width;
        let rows = 0;
        for (const [x, beside] of [
          [0, a.left - 1.5],
          [fighter.width - 1, a.right + 1.5],
        ]) {
          const own = alphaAt(fighter, x),
            near = [-1, 0, 1].map((off) =>
              alphaAt(scene, Math.round((beside - b.left) * fine) + off),
            );
          for (let row = 0; row < fighter.height; row++) {
            if (own(row) <= 40) continue;
            const y = a.top + ((row + 0.5) * a.height) / fighter.height,
              at = Math.round((y - b.top) * fine);
            // A sloping line is a pixel or two higher or lower there.
            if (
              ![-3, -2, -1, 0, 1, 2, 3].some((d) =>
                near.some((n) => n(at + d) > 0),
              )
            )
              rows++;
          }
        }
        return rows;
      },
      layer = document.querySelector(".lobby-layer")!,
      seen: Seen = {
        scene: { frames: 0, edges: 0 },
        fighter: 0,
        aside: false,
      },
      start = performance.now();
    while (performance.now() - start < 2600) {
      const scene = document.querySelector<HTMLCanvasElement>(
          `${figure} .stage-scene`,
        ),
        fighter = document.querySelector<HTMLCanvasElement>(
          `${figure} [data-rig-state] canvas`,
        )!;
      if (scene?.width && inked(scene, 0, scene.width)) {
        seen.scene.frames++;
        seen.scene.edges = Math.max(seen.scene.edges, edges(scene));
      }
      seen.fighter = Math.max(seen.fighter, cut(fighter, scene));
      seen.aside ||= layer.classList.contains("is-invite-aside");
      await new Promise((done) => setTimeout(done, 80));
    }
    return seen;
  }, figure);

for (const [skin, move, wide] of SCENES)
  test(`${skin}'s own ${move === "wave" ? "entrance" : "victory"} plays whole in the Lobby`, async ({
    page,
  }, info) => {
    await lobbyIn(page, skin);
    await tap(page, move);
    const watching = watched(page);
    await page.waitForTimeout(1000);
    await snap(page, info, `lobby-own-${move}-${skin}`);
    const { scene, fighter, aside } = await watching;
    expect(scene.frames, "plays on the scene's canvas").toBeGreaterThan(0);
    expect(scene.edges, "cut at the scene's canvas").toBe(0);
    expect(fighter, "cut at the fighter's canvas").toBe(0);
    expect(aside, "INVITE makes way").toBe(wide);
  });

for (const skin of ["tidefin-goldmend", "tidefin-moontide"])
  test(`a friend in ${skin} arrives with its own entrance whole`, async ({
    page,
  }, info) => {
    await openLobby(page);
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
      timeout: 40_000,
    });
    await partyOf(page, [
      {
        id: "33333333-3333-4333-8333-333333333333",
        name: "Pal",
        character: "tidefin",
        skin: { skin, stage: 3 },
      },
    ]);
    await expect(
      page.locator('#lobby-slot-0 [data-rig-state="wave"]'),
    ).toBeVisible({ timeout: 15_000 });
    const watching = watched(page, "#lobby-slot-0");
    await page.waitForTimeout(700);
    await snap(page, info, `lobby-friend-arrives-${skin}`);
    // Not the fighter's own canvas: it is smaller in a seat, and what flies
    // in front of the fighter goes on past it, on the scene's.
    const { scene } = await watching;
    expect(scene.frames, "plays on the scene's canvas").toBeGreaterThan(0);
    expect(scene.edges, "cut at the scene's canvas").toBe(0);
  });

for (const [how, set] of [
  [
    "Reduce motion",
    (page: Page) => page.emulateMedia({ reducedMotion: "reduce" }),
  ],
  [
    "Low",
    (page: Page) =>
      page.addInitScript(() => localStorage.setItem("ea-graphics", "low")),
  ],
] as const)
  test(`INVITE makes way for a skin's own scene that stands still (${how})`, async ({
    page,
  }) => {
    const skin = "voltkit-sky-pirates";
    await set(page);
    await lobbyIn(page, skin, true);
    const scene = page.locator(`#lobby-fighter .lobby-still-scene.is-behind`),
      layer = page.locator(".lobby-layer");
    await expect(
      scene.and(page.locator(`[data-piece="${skin}"]`)).last(),
    ).toBeAttached({ timeout: 40_000 });
    await tap(page, "victory");
    await expect(layer).toHaveClass(/is-invite-aside/, { timeout: 15_000 });
    await expect
      .poll(() =>
        page
          .locator("#lobby-invite")
          .evaluate((el) => Number(getComputedStyle(el).opacity)),
      )
      .toBe(0);
    await expect(layer).not.toHaveClass(/is-invite-aside/, { timeout: 10_000 });
  });

/** Looks at the wide stage a victory is judged by, and the plays it may take
 *  a slow runner to get them. */
const LOOKS = 4,
  PLAYS = 5;

/** Plays the victory in the Wardrobe once, looking at the stage as it plays. */
async function watchVictory(page: Page) {
  // Its button is covered until the stage is back from the play before.
  await expect(page.locator("[data-wide-stage]")).toHaveCount(0);
  await page.click('[data-fit-play="victory"]');
  return page.evaluate(async () => {
    const clip = document.querySelector(".fit-stage")!,
      live = clip.querySelector(".shop-live-stage")!,
      canvas = document.querySelector<HTMLCanvasElement>(
        ".fit-stage .shop-live-stage canvas",
      )!,
      start = performance.now();
    let most = 0,
      drawn = 0,
      wide = 0;
    while (performance.now() - start < 2200) {
      // As it grows over the list and goes back (screens/wide-stage.ts) its
      // edge crosses the scene by design: judged where it stands.
      if (live.getAnimations().length) {
        await new Promise(requestAnimationFrame);
        continue;
      }
      if (clip.closest("[data-wide-stage]")) wide++;
      const box = canvas.getBoundingClientRect(),
        shown = clip.getBoundingClientRect(),
        px = canvas.width / box.width,
        ink = (x: number, width: number) => {
          const { data } = canvas
            .getContext("2d")!
            .getImageData(x, 0, width, canvas.height);
          let count = 0;
          for (let i = 3; i < data.length; i += 4) if (data[i] > 40) count++;
          return count;
        },
        left = Math.max(0, Math.ceil((shown.left - box.left) * px)),
        right =
          Math.min(canvas.width, Math.floor((shown.right - box.left) * px)) - 1;
      most = Math.max(most, ink(left, 1) + ink(right, 1));
      drawn = Math.max(drawn, ink(left, right - left));
      await new Promise((done) => setTimeout(done, 80));
    }
    return { most, drawn, wide };
  });
}

for (const skin of ["voltkit-sky-pirates", "voltkit-hua-yun"])
  test(`${skin}'s own victory fits the Wardrobe's stage`, async ({
    page,
  }, info) => {
    await lobbyIn(page, skin);
    await openWardrobe(page);
    const stage = page.locator(".fit-stage .shop-live-stage");
    await expect(stage).toHaveClass(/is-ready/, { timeout: 40_000 });
    // A play gives a quick machine over twenty looks and a slow CI runner
    // three (27 Dec): it plays again until there are enough.
    let wide = 0,
      drawn = 0;
    for (let play = 0; play < PLAYS && wide < LOOKS; play++) {
      const cut = await watchVictory(page);
      if (!play) await snap(page, info, `wardrobe-own-victory-${skin}`);
      expect(cut.most, "ink on the stage's edges").toBe(0);
      wide += cut.wide;
      drawn = Math.max(drawn, cut.drawn);
    }
    expect(drawn, "ink on the stage").toBeGreaterThan(0);
    expect(wide, "looks at the wide stage").toBeGreaterThanOrEqual(LOOKS);
  });
