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
 * ult-name/): level, centered right above that caster's plate at the cast
 * and still there once the caster has gone (owner, 27 Dec), whole on the screen, over the plates'
 * layer (#320, task 3) and under the score and the touch controls. Someone
 * else's is smaller than yours. It shows for one second, so it avoids
 * nothing.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
type Size = (typeof SIZES)[number];
const IPAD: Size = { name: "ipad", width: 1180, height: 820, phone: true };

interface Seat {
  id: string;
  x: number;
  y: number;
  character?: string;
  /** A worn skin that colours its moves. */
  skin?: string;
}
interface Scene {
  mode: "duel" | "teams" | "raid";
  arena?: string;
  /** A raid's boss, in place of a mode's court. */
  boss?: string;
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
  // The others just above the caster: its name crosses their plates.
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
  // At the court's top, right under the score.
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
  // The rival casts beside DASH: the name may run under the button.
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
};
/** Your cast against a raid court's top wall, where its name would run into
 * the boss's bars. */
const RAID = (boss: string, character: string): Scene => ({
  mode: "raid",
  boss,
  seats: [
    { id: "me", x: 700, y: 30, character },
    { id: "p2", x: 480, y: 420 },
  ],
  cast: ["me"],
});
const RAIDS: Record<string, Scene> = {
  raid: RAID("grumblecrag", "glacelle"),
  // Two bosses: the tallest bars.
  "raid-twins": RAID("storm-twins", "cindrake"),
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
  ...[SIZES[0], SIZES[2], IPAD].flatMap((size) =>
    Object.keys(RAIDS).map((scene) => ({ scene, size })),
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
 * and the names and plates are placed from what is drawn. Two looks at the
 * camera count only with frames drawn between them: with none, a camera on
 * its way looks still. And the HUD is measured (hud-layout.ts) for the line
 * under the score that is on show: the camera moves down to clear it. */
const FRAMES_BETWEEN = 3;
async function atRest(page: Page) {
  let last = { view: "", frame: 0 };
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
          const bottom = (id: string) =>
            document.getElementById(id)?.getBoundingClientRect().bottom ?? 0;
          const height = Math.ceil(
            Math.max(bottom("hud"), bottom("phase-label")) -
              document.getElementById("hud")!.getBoundingClientRect().top,
          );
          const measured =
            document
              .getElementById("battle")!
              .style.getPropertyValue("--match-hud-height") ===
            `${height + 8}px`;
          const view =
            placed && measured && v
              ? [v.x, v.y, v.zoomX, v.zoomY].map((n) => n.toFixed(1)).join()
              : "";
          return { view, frame: w.__ultGame.loop.frame as number };
        });
        if (now.frame - last.frame < FRAMES_BETWEEN) return false;
        const still = !!now.view && now.view === last.view;
        last = now;
        return still;
      },
      {
        timeout: 30_000,
        message: "fighters at their spots, HUD measured, camera still",
      },
    )
    .toBe(true);
}

/** Cast, then stop the names 400 ms in (landed at 260 ms, going from
 * 780 ms) and keep them: the measure and the picture see the same frame on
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

/** What is wrong with the names on show ([] when nothing); `cast`: who cast
 * them, in order. */
function problems(page: Page, cast: string[]) {
  return page.evaluate((cast) => {
    const out: string[] = [];
    const at = (r: DOMRect) =>
      [r.left, r.top, r.right, r.bottom].map(Math.round).join(",");
    const z = (e: Element) => Number(getComputedStyle(e).zIndex);
    const game = document.getElementById("game")!.getBoundingClientRect();
    const pad = document.querySelector<HTMLElement>(".touch-pad"),
      hud = document.getElementById("hud")!,
      raidHud = document.getElementById("raid-hud");
    [...document.querySelectorAll(".ult-callout")].forEach((el, n) => {
      const name = el.querySelector<HTMLElement>(".ult-callout-name")!,
        words = name.getBoundingClientRect();
      const say = (what: string) =>
        out.push(`${name.textContent} (${at(words)}) ${what}`);
      // Whole on the screen, its ornaments too.
      let left = words.left,
        right = words.right;
      for (const path of el.querySelectorAll(".ult-callout-ornament .is-ink")) {
        const r = path.getBoundingClientRect();
        left = Math.min(left, r.left);
        right = Math.max(right, r.right);
        if (r.top < game.top - 0.5) say(`has an ornament cut off (${at(r)})`);
      }
      if (left < game.left - 0.5 || right > game.right + 0.5)
        say(`is cut at the side (${left}, ${right}; ${at(game)})`);
      const turned = getComputedStyle(
        el.querySelector(".ult-callout-title")!,
      ).rotate;
      if (!["none", "0deg"].includes(turned)) say(`is tilted (${turned})`);
      // Clear of the score and of the line under it, which are over it.
      const letters = parseFloat(getComputedStyle(name).fontSize) * 0.86,
        place = new DOMMatrix(getComputedStyle(el).transform),
        scale =
          place.a *
          Number(getComputedStyle(el.querySelector(".ult-callout-box")!).scale),
        head = place.f + game.top - (letters * scale) / 2,
        foot = head + letters * scale;
      let lowered = false;
      for (const over of [
        hud,
        document.getElementById("phase-label"),
        raidHud,
      ]) {
        const r = over?.getBoundingClientRect();
        if (!r?.height || r.left > right || r.right < left) continue;
        if (r.bottom > head + 1) say(`is behind the score (${at(r)})`);
        // Right under it: it came down to clear it.
        if (head - r.bottom < 12) lowered = true;
      }
      // Right above its caster's plate, unless a side or the score holds it.
      const plate = document.querySelector<HTMLElement>(
        `.battle-nameplate[data-fighter="${cast[n]}"]`,
      )!;
      const r = plate.getBoundingClientRect(),
        off = place.e + game.left - (r.left + r.right) / 2,
        held = left < game.left + 20 || right > game.right - 20;
      if (Math.abs(off) > 1.5 && !held)
        say(`is ${Math.round(off)} px off its caster's middle`);
      if (!lowered && Math.abs(r.top - foot) > 14)
        say(`is ${Math.round(r.top - foot)} px over its caster's plate`);
      // Over every plate, under the score and the touch controls.
      for (const other of document.querySelectorAll(".battle-nameplate")) {
        const after =
          other.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING;
        if (z(el) < z(other) || (z(el) === z(other) && !after))
          say("is layered under a plate");
      }
      if (hud.classList.contains("hud-badge") && z(el) >= z(hud))
        say(`is layered over the score (${z(hud)})`);
      if (raidHud && z(el) >= z(raidHud))
        say(`is layered over the raid's bars (${z(raidHud)})`);
      if (pad && getComputedStyle(pad).display !== "none" && z(el) >= z(pad))
        say("is over the touch controls");
    });
    return out;
  }, cast);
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
    scene = SCENES[c.scene] ?? RAIDS[c.scene];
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
        ({ mode, arena, boss }) =>
          boss
            ? (window as any).__room("raid", { boss })
            : (window as any).__room("pvp", { mode, phase: "playing", arena }),
        {
          mode: scene.mode,
          arena: scene.arena ?? "classic",
          boss: scene.boss,
        },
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
      expect(await problems(page, scene.cast)).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

/** Where the name and its caster's plate are now, on the court (world px):
 * the camera's own moves taken out. */
const onCourt = (page: Page, caster: string) =>
  page.evaluate(
    (caster) =>
      new Promise<{ name: number[]; plate: number[] }>((done) =>
        requestAnimationFrame(() => {
          const scene = (window as any).__ultGame.scene.getScene("arena"),
            { aimView: v, scale } = scene,
            game = document.getElementById("game")!.getBoundingClientRect();
          const court = (x: number, y: number) => [
            (x / scale.zoom - scale.width / 2) / v.zoomX + v.x,
            (y / scale.zoom - scale.height / 2) / v.zoomY + v.y,
          ];
          const at = new DOMMatrix(
              getComputedStyle(document.querySelector(".ult-callout")!)
                .transform,
            ),
            plate = document
              .querySelector(`.battle-nameplate[data-fighter="${caster}"]`)!
              .getBoundingClientRect();
          done({
            name: court(at.e, at.f),
            plate: court(
              (plate.left + plate.right) / 2 - game.left,
              plate.top - game.top,
            ),
          });
        }),
      ),
    caster,
  );

// The caster dashes off right after the cast: the name stays where it was
// cast, on the court (VISUAL_SHOTS keeps each step's picture, for a strip).
for (const size of [SIZES[0], SIZES[3]])
  for (const caster of ["me", "p2"])
    test(`an ultimate's name stays where it was cast (${caster}, ${size.name})`, async ({
      browser,
    }, info) => {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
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
            { id: "me", x: 620, y: 600 },
            { id: "p2", x: 500, y: 480, character: "tidefin" },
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
        await castAndHold(page, [caster]);
        const steps = [await onCourt(page, caster)];
        for (let step = 0; step < 12; step++) {
          if (process.env.VISUAL_SHOTS)
            await savePicture(
              page,
              info,
              `dash-off-${caster}-${size.name}-${String(step).padStart(2, "0")}`,
            );
          await page.evaluate((caster) => {
            const w = window as any,
              p = w.__snap.players.find((p: any) => p.id === caster);
            p.x += 18;
            p.y += 3;
            w.__snap.time += 0.05;
            w.__push();
          }, caster);
          await page.waitForTimeout(60);
          steps.push(await onCourt(page, caster));
        }
        expect(
          steps.at(-1)!.plate[0] - steps[0].plate[0],
          "the caster dashed off",
        ).toBeGreaterThan(60);
        for (const [step, { name }] of steps.entries())
          for (const axis of [0, 1])
            expect(
              Math.abs(name[axis] - steps[0].name[axis]),
              `step ${step}: ${"xy"[axis]}`,
            ).toBeLessThan(2);
      } finally {
        await context.close();
      }
    });
