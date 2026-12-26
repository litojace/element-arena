import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  skipTour,
} from "./helpers";
import { expectNoFontFallback } from "./font-fallback";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * An ultimate's name over its caster's head (battle/ult-callout.ts and
 * ult-name/): centered right above that caster's plate and there as the
 * caster walks (owner, 26 Dec), whole inside the view, clear of the score
 * and of the other ultimates' names, under every plate and the touch
 * controls. Someone else's is smaller than yours. It goes again after about
 * a second.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
type Size = (typeof SIZES)[number];

interface Seat {
  id: string;
  x: number;
  y: number;
  character?: string;
  /** A worn skin that colours its moves. */
  skin?: string;
}
interface Scene {
  mode: "duel" | "teams";
  arena?: string;
  seats: Seat[];
  /** Who casts, one right after another. */
  cast: string[];
}
const SCENES: Record<string, Scene> = {
  duel: {
    mode: "duel",
    seats: [
      { id: "me", x: 700, y: 560 },
      { id: "p2", x: 700, y: 500 },
    ],
    cast: ["me"],
  },
  // The others just above the caster: their plates are drawn over its name.
  teams: {
    mode: "teams",
    seats: [
      { id: "me", x: 700, y: 560 },
      { id: "p2", x: 700, y: 500 },
      { id: "p3", x: 790, y: 490 },
      { id: "p4", x: 880, y: 480 },
    ],
    cast: ["me"],
  },
  // At the court's top, under the score, where there is no room above.
  top: {
    mode: "duel",
    arena: "frostbite-lake",
    seats: [
      { id: "me", x: 700, y: 70, character: "glacelle" },
      { id: "p2", x: 900, y: 420 },
    ],
    cast: ["me"],
  },
  corner: {
    mode: "duel",
    arena: "ember-forge",
    seats: [
      { id: "me", x: 60, y: 90, character: "wombolder" },
      { id: "p2", x: 400, y: 420 },
    ],
    cast: ["me"],
  },
  // Near either side, where a long name has to come in to stay whole.
  left: {
    mode: "duel",
    seats: [
      { id: "me", x: 60, y: 500 },
      { id: "p2", x: 420, y: 420 },
    ],
    cast: ["me"],
  },
  right: {
    mode: "duel",
    seats: [
      { id: "me", x: 1340, y: 500 },
      { id: "p2", x: 1000, y: 420 },
    ],
    cast: ["me"],
  },
  // The rival casts beside DASH: the name runs under the button.
  dash: {
    mode: "duel",
    seats: [
      { id: "me", x: 600, y: 500 },
      { id: "p2", x: 1030, y: 560, character: "terradon" },
    ],
    cast: ["p2"],
  },
  // 3v3 around the caster, four ultimates in the same second.
  spread: {
    mode: "teams",
    arena: "crystal-hollow",
    seats: [
      { id: "me", x: 700, y: 600, character: "duskveil" },
      { id: "p2", x: 1060, y: 540, character: "cindrake" },
      { id: "p3", x: 400, y: 560, character: "tidefin" },
      { id: "p4", x: 800, y: 700, character: "sunbara" },
      { id: "p5", x: 520, y: 760, character: "pangrove" },
      { id: "p6", x: 620, y: 820, character: "shadopus" },
    ],
    cast: ["me", "p2", "p3", "p4"],
  },
  // The same with the others packed under the score, the tightest there is.
  crowd: {
    mode: "teams",
    arena: "crystal-hollow",
    seats: [
      { id: "me", x: 620, y: 600, character: "duskveil" },
      {
        id: "p2",
        x: 860,
        y: 470,
        character: "cindrake",
        skin: "cindrake-blue-flame",
      },
      { id: "p3", x: 480, y: 420, character: "tidefin" },
      { id: "p4", x: 760, y: 700, character: "sunbara" },
      { id: "p5", x: 640, y: 340, character: "pangrove" },
      { id: "p6", x: 420, y: 700, character: "shadopus" },
    ],
    cast: ["me", "p2", "p3", "p4"],
  },
};
interface Case {
  scene: string;
  size: Size;
  lang?: string;
  /** Your champion, in place of the scene's. */
  me?: string;
  low?: boolean;
  still?: boolean;
}
const CASES: Case[] = [
  ...SIZES.flatMap((size) =>
    Object.keys(SCENES).map((scene) => ({ scene, size })),
  ),
  // The longest names of each script.
  { scene: "teams", size: SIZES[0], lang: "vi", me: "halcyra" },
  { scene: "teams", size: SIZES[0], lang: "es", me: "pyranda" },
  { scene: "teams", size: SIZES[0], lang: "ja", me: "voltkit" },
  ...["left", "right"].flatMap((scene) => [
    { scene, size: SIZES[0], lang: "vi", me: "halcyra" },
    { scene, size: SIZES[0], lang: "vi", me: "glacelle" },
    { scene, size: SIZES[0], lang: "ja", me: "voltkit" },
    { scene, size: SIZES[0], lang: "ja", me: "shadopus" },
  ]),
  { scene: "duel", size: SIZES[0], low: true },
  { scene: "duel", size: SIZES[0], still: true },
];

/** Push the fake server's snapshot `n` times, a beat apart. */
async function beats(page: Page, n: number) {
  for (let i = 0; i < n; i++) {
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.time += 0.2;
      w.__push();
    });
    await page.waitForTimeout(200);
  }
}

/** The scene's fighters in the snapshot, before the fight's art loads. */
function seat(page: Page, scene: Scene, me?: string) {
  return page.evaluate(
    ({ scene, me }) => {
      const s = (window as any).__snap;
      for (const at of scene.seats) {
        let p = s.players.find((p: any) => p.id === at.id);
        if (!p) {
          // The harness's teams are 2v2: the third pair, one to each side.
          const like = s.players[s.players.length % 2];
          p = { ...structuredClone(like), id: at.id, name: at.id };
          s.players.push(p);
        }
        const character = (at.id === "me" && me) || at.character;
        if (character) p.character = character;
        if (at.skin) p.championLooks = { [p.character]: { skin: at.skin } };
        Object.assign(p, { x: at.x, y: at.y, vx: 0, vy: 0, hp: 100 });
      }
    },
    { scene, me },
  );
}

/** Every fighter drawn at its spot and the camera at rest: both move there
 * on the game's clock, which on CI's slow renderer runs behind the wall's,
 * and the names and plates are placed from what is drawn. */
async function atRest(page: Page) {
  let lastView = "";
  await expect
    .poll(
      async () => {
        await beats(page, 1);
        const now = await page.evaluate(() => {
          const w = window as any,
            scene = w.__ultGame.scene.getScene("arena"),
            at = scene.positions,
            v = scene.aimView;
          const placed = w.__snap.players.every((p: any) => {
            const d = at.get(p.id);
            return !!d && Math.hypot(d.x - p.x, d.y - p.y) < 2;
          });
          return placed && v
            ? [v.x, v.y, v.zoomX, v.zoomY].map((n) => n.toFixed(1)).join()
            : "";
        });
        const still = !!now && now === lastView;
        lastView = now;
        return still;
      },
      { timeout: 30_000, message: "fighters at their spots, camera still" },
    )
    .toBe(true);
}

/** Cast, then stop the names 400 ms in (landed at 260 ms, going from
 * 920 ms) and keep them: the measure and the picture see the same frame on
 * any renderer. */
function castAndHold(page: Page, cast: string[]) {
  return page.evaluate((cast) => {
    const w = window as any,
      scene = w.__ultGame.scene.getScene("arena");
    // Their time on show stops too, until the test lets go.
    const now = performance.now();
    scene.callouts.clock = () => now;
    for (const id of cast)
      scene.ultimateMoment(w.__snap.players.find((p: any) => p.id === id));
    for (const { timer } of scene.callouts.shown.values()) clearTimeout(timer);
    for (const el of document.querySelectorAll(".ult-callout"))
      for (const a of el.getAnimations({ subtree: true })) {
        a.pause();
        a.currentTime = 400;
      }
  }, cast);
}

/** What is wrong with the names on show ([] when nothing); `lowered`: there
 * is no room over the plate, so the name may stand behind it. */
function problems(page: Page, lowered: boolean) {
  return page.evaluate((lowered) => {
    const out: string[] = [];
    interface Box {
      left: number;
      top: number;
      right: number;
      bottom: number;
    }
    const at = (r: Box) =>
      [r.left, r.top, r.right, r.bottom].map(Math.round).join(",");
    /** Covered by more than a hair (rounding). */
    const covers = (a: Box, b: Box) =>
      Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1.5 &&
      Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1.5;
    const z = (e: Element) => Number(getComputedStyle(e).zIndex);
    const game = document.getElementById("game")!.getBoundingClientRect();
    // The letters as drawn: the title's own box is taller than its words
    // (room for marks), so its height is taken from the font's capitals.
    const names = [...document.querySelectorAll(".ult-callout")].map((el) => {
      const name = el.querySelector<HTMLElement>(".ult-callout-name")!,
        r = name.getBoundingClientRect(),
        scale = new DOMMatrix(getComputedStyle(el).transform).a,
        own = Number(
          getComputedStyle(el.querySelector(".ult-callout-box")!).scale,
        ),
        // Capitals and the 3 degree rise over the name's length.
        tall =
          (parseFloat(getComputedStyle(name).fontSize) * 0.86 +
            name.offsetWidth * 0.052) *
          scale *
          (own || 1),
        y = (r.top + r.bottom) / 2;
      return {
        el,
        text: name.textContent!,
        box: {
          left: r.left,
          right: r.right,
          top: y - tall / 2,
          bottom: y + tall / 2,
        },
      };
    });
    const board = (window as any).__ultGame.scene.getScene("arena").callouts;
    const held = [...board.shown].map(([caster, { callout }]: any) => ({
      caster: caster as string,
      box: callout.box() as Box,
      element: callout.element as Element,
    }));
    const plates = [
      ...document.querySelectorAll<HTMLElement>(".battle-nameplate"),
    ].filter((p) => !p.hidden && p.getBoundingClientRect().width > 0);
    const pad = document.querySelector<HTMLElement>(".touch-pad");
    const score = document.getElementById("hud")!;
    for (const { el, text, box } of names) {
      const say = (what: string) => out.push(`${text} (${at(box)}) ${what}`);
      if (
        box.left < game.left - 0.5 ||
        box.right > game.right + 0.5 ||
        box.top < game.top - 0.5 ||
        box.bottom > game.bottom + 0.5
      )
        say(`outside the view (${at(game)})`);
      // The ornaments, whole too, and inside the room kept for the name.
      for (const path of el.querySelectorAll(".ult-callout-ornament .is-ink")) {
        const r = path.getBoundingClientRect(),
          kept = held.find((h) => h.element === el)!.box;
        if (r.left < game.left || r.right > game.right || r.top < game.top)
          say(`has an ornament cut off (${at(r)})`);
        if (r.left < game.left + kept.left || r.right > game.left + kept.right)
          say(`has an ornament past its own box (${at(r)}, ${at(kept)})`);
      }
      if (score.classList.contains("hud-badge")) {
        const r = score.getBoundingClientRect();
        if (covers(box, r)) say(`covers the score (${at(r)})`);
      }
      for (const plate of plates) {
        const r = plate.getBoundingClientRect(),
          whose = plate.dataset.fighter;
        // Its own caster's: only where there is no room under the score.
        const { caster, box: whole } = held.find((h) => h.element === el)!;
        if (whose === caster) {
          const middle = (whole.left + whole.right) / 2 + game.left,
            off = (r.left + r.right) / 2 - middle,
            atEdge = whole.left < 1 || whole.right > game.width - 1;
          if (Math.abs(off) > 1.5 && !atEdge)
            say(`is ${Math.round(off)} px off its caster's middle`);
          if (!lowered && covers(box, r)) say(`covers its caster's plate`);
          if (names.length === 1 && !lowered && r.top - box.bottom > 14)
            say(`is ${Math.round(r.top - box.bottom)} px over its caster`);
        }
        if (z(el) >= z(plate)) say(`is layered over ${whose}'s plate`);
      }
      for (const other of names)
        // Packed under the score there is no line left to step up to.
        if (!lowered && other.text < text && covers(box, other.box))
          say(`covers ${other.text} (${at(other.box)})`);
      if (pad && getComputedStyle(pad).display !== "none" && z(el) >= z(pad))
        say("is over the touch controls");
    }
    return out;
  }, lowered);
}

async function savePicture(page: Page, info: TestInfo, name: string) {
  // snap() would finish the animations, which end with the name gone.
  const body = await page.screenshot();
  await info.attach(name, { body, contentType: "image/png" });
  if (!process.env.VISUAL_SHOTS) return;
  mkdirSync(process.env.VISUAL_SHOTS, { recursive: true });
  writeFileSync(`${process.env.VISUAL_SHOTS}/${name}.png`, body);
}

for (const c of CASES) {
  const { size, lang = "en" } = c,
    scene = SCENES[c.scene];
  const title = [
    c.scene,
    lang,
    ...(c.me ? [c.me] : []),
    size.name,
    ...(c.low ? ["low"] : []),
    ...(c.still ? ["still"] : []),
  ].join("-");
  test(`an ultimate's name stands over its caster's head (${title})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
      deviceScaleFactor: Number(process.env.VISUAL_DPR ?? 1),
      reducedMotion: c.still ? "reduce" : "no-preference",
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript(
        ({ lang, graphics }) => {
          localStorage.setItem("ea-locale", lang);
          localStorage.setItem("ea-graphics", graphics);
        },
        { lang, graphics: c.low ? "low" : "high" },
      );
      await exposeBattleGame(page, "__ultGame");
      const errors = await openHub(page);
      await page.evaluate(
        ({ mode, arena }) =>
          (window as any).__room("pvp", { mode, phase: "playing", arena }),
        { mode: scene.mode, arena: scene.arena ?? "classic" },
      );
      await seat(page, scene, c.me);
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      if (size.island) {
        await setInsets(page, ISLAND);
        // A phone has its insets before the fight; here the HUD is laid out
        // again for them.
        await page.evaluate(() => window.dispatchEvent(new Event("resize")));
      }
      await page.evaluate(() => {
        const s = (window as any).__snap;
        s.phase = "playing";
        s.remaining = 60;
      });
      await beats(page, 6);
      await atRest(page);
      await castAndHold(page, scene.cast);
      await expect(page.locator(".ult-callout")).toHaveCount(scene.cast.length);
      // A frame or two later: your own ultimate's punch is over, and each
      // name is placed again from the view as it is.
      await page.waitForTimeout(500);
      await savePicture(page, info, `ult-callout-${title}`);
      expect(await problems(page, ["top", "crowd"].includes(c.scene))).toEqual(
        [],
      );
      await expectNoFontFallback(page, "ult-callout", {
        root: ".ult-callout",
      });
      // Yours is the larger.
      const sizes = await page
        .locator(".ult-callout-box")
        .evaluateAll((all) =>
          all.map((e) => Number((e as HTMLElement).style.scale)),
        );
      scene.cast.forEach((id, n) => {
        if (id === "me") expect(sizes[n]).toBe(1);
        else expect(sizes[n]).toBeLessThan(1);
      });
      // Low keeps the words and drops the ornaments.
      await expect(page.locator(".ult-callout-ornament")).toHaveCount(
        c.low ? 0 : 2 * scene.cast.length,
      );
      if (c.still) {
        // Reduce motion: it fades where it stands.
        const moved = await page.evaluate(() =>
          document
            .querySelector(".ult-callout")!
            .getAnimations({ subtree: true })
            .flatMap((a) => (a.effect as KeyframeEffect).getKeyframes())
            .flatMap((k) => Object.keys(k)),
        );
        expect(moved).toContain("opacity");
        expect(moved).not.toContain("transform");
      }
      // Let go, gone within its own time: nothing stays in the way.
      await page.evaluate(() => {
        const w = window as any,
          board = w.__ultGame.scene.getScene("arena").callouts,
          from = performance.now(),
          held = board.clock();
        board.clock = () => held + performance.now() - from;
      });
      await expect(page.locator(".ult-callout")).toHaveCount(0, {
        timeout: 15_000,
      });
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

// The caster walks: its name keeps its place over the plate, step by step
// (VISUAL_SHOTS keeps each step's picture, for a clip).
test("an ultimate's name follows its caster", async ({ browser }, info) => {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: Number(process.env.VISUAL_DPR ?? 1),
  });
  try {
    const page = await context.newPage();
    await skipTour(page);
    await exposeBattleGame(page, "__ultGame");
    await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("pvp", {
        mode: "duel",
        phase: "playing",
        arena: "classic",
      }),
    );
    await seat(page, {
      mode: "duel",
      seats: [
        { id: "me", x: 700, y: 560 },
        { id: "p2", x: 420, y: 620, character: "tidefin" },
      ],
      cast: [],
    });
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.evaluate(() => {
      const s = (window as any).__snap;
      s.phase = "playing";
      s.remaining = 60;
    });
    await beats(page, 6);
    await atRest(page);
    await castAndHold(page, ["p2"]);
    const offsets: { x: number; y: number; at: number }[] = [];
    for (let step = 0; step < 24; step++) {
      await page.evaluate(() => {
        const w = window as any,
          p = w.__snap.players.find((p: any) => p.id === "p2");
        p.x += 16;
        p.y += 3;
        w.__snap.time += 0.05;
        w.__push();
      });
      await page.waitForTimeout(60);
      offsets.push(
        await page.evaluate(
          () =>
            new Promise((done) =>
              requestAnimationFrame(() => {
                const board = (window as any).__ultGame.scene.getScene(
                    "arena",
                  ).callouts,
                  name = board.shown.get("p2").callout.box(),
                  game = document
                    .getElementById("game")!
                    .getBoundingClientRect(),
                  plate = document
                    .querySelector('.battle-nameplate[data-fighter="p2"]')!
                    .getBoundingClientRect();
                done({
                  x:
                    (name.left + name.right - plate.left - plate.right) / 2 +
                    game.left,
                  y: plate.top - game.top - name.bottom,
                  at: plate.left,
                });
              }),
            ),
        ),
      );
      if (process.env.VISUAL_SHOTS)
        await savePicture(page, info, `walk-${String(step).padStart(2, "0")}`);
    }
    expect(
      Math.abs(offsets.at(-1)!.at - offsets[0].at),
      "the caster walked",
    ).toBeGreaterThan(60);
    for (const [step, o] of offsets.entries()) {
      expect(Math.abs(o.x), `step ${step}: across`).toBeLessThan(1.5);
      expect(Math.abs(o.y - offsets[0].y), `step ${step}: up`).toBeLessThan(
        1.5,
      );
    }
  } finally {
    await context.close();
  }
});
