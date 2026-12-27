/**
 * The game's Plaza, opened to be filmed (README.md here): only its picture,
 * its camera steered by the shot, and the shot's people walked through it.
 */
import { expect, type Browser, type Page } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { ORB_SHOWER, PLAZA_SQUARE } from "../../../packages/shared/src/plaza";
import { openPlaza } from "../../../tests/visual/helpers";
import { freezeClock } from "../../app-store/preview/film";
import { steerCamera, type Patches } from "../../app-store/preview/battles";
import { player } from "../../app-store/scenes";
import { PAGE, PART } from "./plan";
import { GASP, gaspFace } from "./gasp";
import type { MatchState, Place, PlazaScene, Visitor } from "./plaza-scene";

/** As near as the game's own zoom goes (plazaZoomRange), for the page's size. */
const NEAREST = 99;
/** How far left of the picture's middle the one who watches stands (px). */
const ASIDE = 430;

const FILMED: Patches = {
  "plaza/plaza-scene.ts": [
    [
      "cam.x += (want.x - cam.x) * camK(5);",
      "if (window.__plazaLook) cam = { x: window.__plazaLook[0], y: window.__plazaLook[1] }; else cam.x += (want.x - cam.x) * camK(5);",
      "the camera's x",
    ],
    [
      "cam.y += (want.y - cam.y) * camK(5);",
      "if (!window.__plazaLook) cam.y += (want.y - cam.y) * camK(5);",
      "the camera's y",
    ],
    // Closer than the game's own nearest, for a Reel (plaza-direct.ts
    // look.closer); the game's zoom otherwise.
    [
      "const look = frame ?? { x: P.x + lead.x, y: P.y - 40 + lead.y };",
      "Z = zBase * fz * (window.__plazaZoomMul || 1); const look = frame ?? { x: P.x + lead.x, y: P.y - 40 + lead.y };",
      "the zoom",
    ],
    // The page draws everybody else a moment in the past, but the ball and
    // the pitch's bots now: our champion trailed its own ball by about 60
    // px. Drawn now, as on its own player's screen (keepThemNow).
    [
      "net.tracks.get(b.id)?.at(seenT - seenDelay)",
      "(window.__plazaNow?.(b.id) || net.tracks.get(b.id)?.at(seenT - seenDelay))",
      "our champions, drawn now",
    ],
    // ...and looking the way they go now, not a network trip ago.
    [
      "move?.turned ? -b.face : b.face",
      "(move?.turned ? -1 : 1) * (window.__plazaFace?.(b.id) ?? b.face)",
      "the side our champions look to",
    ],
    // ...and the ball and the bots where they are then too, not a network trip
    // on: it met our champions' feet about 0.3 s before it hit them.
    [
      "orbBall.news(s, net.lag)",
      "orbBall.news(s, window.__plazaNow ? 0 : net.lag)",
      "the ball, drawn now",
    ],
    // The GOAL! sign keeps to the screen free of HUD. The film's screen is
    // the page's middle (PART) with no HUD but Instagram's own top row.
    [
      "view = viewOf()",
      `view = { ...viewOf(), covers: [${JSON.stringify({
        x0: PART.x + 24,
        x1: PART.x + PART.width - 24,
        y0: 0,
        y1: 120,
      })}] }`,
      "the GOAL! sign's screen",
    ],
    // The film gives the page's own player's emote (fishing.spec.ts).
    [
      "const freshEmote = (b, e) =>",
      "window.__myEmote = (e) => emote(e); const freshEmote = (b, e) =>",
      "your own emote",
    ],
    // What Orb Ball would sound like (the game's PitchAudio calls), kept for
    // the Reel's sound (orb-sound.ts): heard from the picture's middle.
    [
      "options.pitch?.observe(options.onScreen() ? moment : null, dt, {",
      "void window.__tell?.('observe', moment, dt) || options.pitch?.observe(options.onScreen() ? moment : null, dt, {",
      "the ball as heard",
    ],
    [
      "if (options.onScreen()) options.pitch?.goal(mouth, P);",
      "window.__tell?.('goal', mouth); if (options.onScreen()) options.pitch?.goal(mouth, P);",
      "a goal as heard",
    ],
    [
      "const tagA = photo ? 1 :",
      "const tagA = true ? 0 :",
      "the names over heads",
    ],
    // Its words and pictures would lie over whoever stands behind.
    [
      "drawPlazaBubble(g, b, ny - 26 - lift);",
      "window.__plazaBubbles && drawPlazaBubble(g, b, ny - 26 - lift);",
      "the bubble over whoever plays an emote",
    ],
    // (Its rig is asked for the first time an emote plays: painted by then.)
    [
      "const rig = b.rig;",
      'if (window.__gasp?.[b.id]?.till > Date.now()) b.view = "down"; const rig = b.rig || (window.__plazaNow && b.character === "astrabun" ? (b.rig = plazaRig(b.character, b.skin, "down", true)) : b.rig);',
      "the rig of whoever gasps",
    ],
    // Who gasps, since when (window.__gasp, plaza-direct.ts).
    [
      "let m, age, left;",
      `let m, age, left; const gasp = window.__gasp?.[b.id]; if (gasp && gasp.till > Date.now()) { b.pose = rigEmote(rig, ${JSON.stringify(GASP)}, (Date.now() - gasp.at) / 1000, (gasp.till - Date.now()) / 1000, { calm: reduced, out: b.pose, face: b.face }); return { pose: b.pose, step: 0, turned: false }; }`,
      "a gasp",
    ],
    // Now and then a flock of birds crosses the Plaza: not over the board or
    // the sign a film is about (scene.clearSky).
    [
      "if (!flock && Math.random() < dt * 0.04) {",
      "if (!flock && !window.__clearSky && Math.random() < dt * 0.04) {",
      "the flock of birds",
    ],
    // The colours chance gives the shower's orbs (scene.gold).
    [
      "c: pick(ORB_COLORS)",
      "c: window.__orbColour ? window.__orbColour(x, y, ORB_COLORS) : pick(ORB_COLORS)",
      "an orb's colour",
    ],
    // The harness's made-up lap times: the signs as before anybody ran.
    [
      "progress?.bestLapMs ? progress.bestLapMs / 1e3 : null",
      "null",
      "the best lap",
    ],
    ["(progress?.board ?? [])", "[]", "the week's board"],
    // Whose screen it is (scene.you): the gold ring, and a buff's.
    [
      "{ me: !!b.me && !photo, buff: b.buff, time }",
      "{ me: window.__plazaYou != null && b.id === window.__plazaYou, buff: b.buff, time }",
      "the ring under whose screen it is",
    ],
    // The bolts that burst from whoever drinks, on their own screen.
    [
      "function buyTea() {",
      "window.__bobaBurst = (x, y) => burst(x, y, 60, '\u26a1', 10, '#ffd84a'); function buyTea() {",
      "the drink's bolts",
    ],
    // The game walks the five nearest you on their legs; in a film nobody is
    // "you", and everybody in the picture is near.
    [
      "const FULL_FX_NEAREST = 5;",
      "const FULL_FX_NEAREST = 40;",
      "how many walk on their legs",
    ],
  ],
  // A champion's surprise (gasp.ts): the face, baked with the emotes' own...
  "plaza/plaza-emote-moves.ts": [
    [
      'EMOTE_MOODS = ["normal", "happy", "focus"]',
      'EMOTE_MOODS = ["normal", "happy", "focus", "hurt"]',
      "the faces baked for emotes",
    ],
  ],
  "creature-design.ts": [
    [
      "marked: !!costume,",
      `marked: (mood === "hurt" && id === "astrabun" && dir === "down" && (layers.eyes = ${JSON.stringify(gaspFace(-3.4))}), !!costume),`,
      "Astrabun's surprised face",
    ],
  ],
  // (The served code calls the inner `parts` parts2.)
  // ...with room for its brows and its open mouth in the eyes' picture...
  "plaza/plaza-rig-paint.ts": [
    [
      `if (name === "eyes") {
      for (const mood of moods) {`,
      `if (name === "eyes") {
      if (id === "astrabun" && view === "down") Object.assign(parts2[0], { bx: 48, by: 50, bw: 104, bh: 84 });
      for (const mood of moods) {`,
      "the room for a gasp",
    ],
  ],
  // ...and a film may come nearer than the game: its pictures twice as fine.
  "plaza/plaza-sprite.ts": [
    ["return ratio > 1.25 ? 2 : 1;", "return 4;", "how fine a rig is painted"],
  ],
  // Whose side each of the pitch's four is on, for a film seen on a phone
  // (scene.teamRings): your own ring's shape, in the goals' colors.
  "plaza/plaza-ground-marks.ts": [
    [
      "if (!mine.me) return;",
      "const team = window.__teamRings?.[b.id]; if (team) { const r = onPlazaGround(b, YOU_RING_R); g.strokeStyle = team; g.lineWidth = 3; g.beginPath(); g.ellipse(r.x, r.y, r.rx, r.ry, 0, 0, 7); g.stroke(); } if (!mine.me) return;",
      "the ring in a side's color",
    ],
  ],
  // Gone fishing: the shortest waits the game has for a nibble, each told
  // to the film (the friend hops at it).
  "plaza/plaza-fishing.ts": [
    [
      "nibbleIn = 1 + Math.random() * 1.6;",
      "nibbleIn = 1;",
      "the first nibble",
    ],
    [
      "nibbleIn = 0.9 + Math.random() * 2.2;",
      "nibbleIn = 0.9;",
      "the next nibbles",
    ],
    [
      "nibbleT = 0;",
      "(nibbleT = 0, window.__nibbles = (window.__nibbles || 0) + 1);",
      "a nibble, told",
    ],
  ],
};

/** Chance, from a seed (mulberry32), before the page's own scripts run. */
const seeded = (page: Page, seed: number) =>
  page.addInitScript((seed) => {
    let a = seed;
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
    };
  }, seed);

/**
 * A quarter past, `shower` seconds into its Orb Shower as the shot opens; or
 * five minutes on, clear of any.
 */
const QUARTER = Math.floor(Date.UTC(2026, 11, 26, 18) / ORB_SHOWER.everyMs);
const clockAt = ({ shower, warm }: PlazaScene) =>
  QUARTER * ORB_SHOWER.everyMs +
  (shower === undefined ? 300_000 : (shower - warm) * 1000);

export async function openThePlaza(browser: Browser, scene: PlazaScene) {
  const context = await browser.newContext({
    viewport: { width: PAGE.width, height: PAGE.height },
    deviceScaleFactor: PAGE.scale,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await seeded(page, scene.seed);
  if (scene.clearSky)
    await page.addInitScript(() => ((window as any).__clearSky = true));
  await player(page);
  if (scene.me)
    await page.addInitScript(
      (me) => ((window as any).__savedFighter = me),
      scene.me,
    );
  await steerCamera(page, FILMED);
  if (scene.noReeds)
    await page.route(/\/packages\/shared\/src\/plaza\.ts/, async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      const reeds = /\{ x: 1996, y: 1350, kind: "reeds"[^}]*\},?/;
      if (!reeds.test(body)) throw new Error("the reeds by the dock moved");
      await route.fulfill({ response, body: body.replace(reeds, "") });
    });
  await page.clock.install({ time: clockAt(scene) - 120_000 });
  await openPlaza(page);
  await page.addStyleTag({
    content: `body *:not(:has(#pz-cv)):not(#pz-cv) { visibility: hidden !important; }
      #pz-cv { visibility: visible !important; }`,
  });
  await page.evaluate((z) => (window as any).__plaza.setZoom(z), NEAREST);
  return { page, context };
}

/** The two draws that drop an orb there (apps/server/src/plaza.ts). */
function orbChances([x, y]: Place) {
  const dx = (x - PLAZA_SQUARE.x) / PLAZA_SQUARE.rx / 1.1,
    dy = (y - PLAZA_SQUARE.y) / PLAZA_SQUARE.ry / 1.1,
    r = (Math.hypot(dx, dy) - 0.3) / 0.75;
  if (r < 0 || r >= 1) throw new Error(`no orb falls at ${x}, ${y}`);
  return [(Math.atan2(dy, dx) / (Math.PI * 2) + 1) % 1, r];
}

/** Puts the shot's people in, once the clock stands still, and nobody else. */
export async function gather(page: Page, scene: PlazaScene) {
  const [x, y] =
    "over" in scene.look ? scene.look.over : scene.look.watchedFrom;
  const watch = [x - ASIDE, y];
  await page.evaluate(
    ({ people, watch, tod, ball, pitch, you, bubbles, chances, gold }) => {
      const w = window as any,
        world = w.__plazaWorld;
      w.__plaza.setTod(tod);
      w.__plazaPosition(watch[0], watch[1]);
      w.__plaza.place({ x: watch[0], y: watch[1], vx: 0, vy: 0 });
      for (const { id, character, from, pet } of people as Visitor[]) {
        // It knows today's ball rules (plaza-ball.ts PLAZA_BALL_RULES), so it
        // may KICK.
        world.join(
          id,
          `acct-${id}`,
          {
            name: id,
            title: null,
            titleColor: null,
            level: 9,
            character,
            skin: null,
            pet: pet ?? null,
          },
          Date.now(),
          3,
        );
        Object.assign(world.bodyOf(id), { x: from[0], y: from[1] });
      }
      if (gold)
        w.__orbColour = (x: number, y: number, [first, ...rest]: string[]) =>
          Math.hypot(x - gold[0], y - gold[1]) < 3
            ? first
            : rest[Math.floor(Math.random() * rest.length)];
      if (chances.length) {
        const any = world.random;
        world.random = () => chances.shift() ?? any();
      }
      w.__plazaBubbles = !!bubbles;
      w.__plazaYou = you ? world.profileOf(you).id : null;
      // The Plaza would send its own townsfolk in, in outfits.
      world.syncFolk = () => {};
      for (const copy of world.copies.values()) {
        copy.folk = [];
        const match = copy.pitch?.match ?? copy;
        if (!pitch) match.bots = [];
        if (ball)
          Object.assign(match.ball, { x: ball[0], y: ball[1], vx: 0, vy: 0 });
      }
    },
    {
      people: scene.people,
      watch,
      tod: scene.tod,
      ball: scene.ball,
      pitch: scene.pitch,
      you: scene.you,
      bubbles: scene.bubbles,
      gold: scene.gold,
      chances: (scene.orbs ?? []).flatMap(orbChances),
    },
  );
}

/**
 * Waits until everybody's legs are painted from every side (asking has them
 * painted), so that nobody turns into a picture without legs mid-shot.
 */
export const everybodyReady = (page: Page, characters: string[]) =>
  expect
    .poll(
      () =>
        page.evaluate((who) => {
          const { gaitStrip } = (window as any).__plaza;
          return who.filter((c) =>
            ["down", "left", "up"].some((view) => !gaitStrip(c, view, [0])),
          );
        }, characters),
      { timeout: 120_000 },
    )
    .toEqual([]);

/** Stops the clock at the scene's own time, `warm` seconds before it opens. */
export async function stopTheClock(page: Page, scene: PlazaScene) {
  // freezeClock stops it a second on from now.
  await page.clock.pauseAt(clockAt(scene) - 1000);
  await freezeClock(page);
}

/**
 * The ball where the scene lays it, once the clock has stopped: while the
 * page waited for everybody's legs the pitch's bots played on and kicked it
 * off its spot.
 */
export async function layTheBall(
  page: Page,
  scene: PlazaScene,
  /** Nobody shoots it yet (scene.waits). */
  waits = false,
) {
  if (!scene.ball) return;
  await page.evaluate(
    ({ ball, roll, bots, score, rest }) => {
      for (const copy of (window as any).__plazaWorld.copies.values()) {
        if (score && copy.pitch)
          [copy.pitch.score[0], copy.pitch.score[1]] = score;
        const match = copy.pitch?.match ?? copy;
        for (const bot of match.bots ?? []) {
          const at = (bots as any)[
            `${bot.keeper ? "keeper" : "field"}${bot.side}`
          ];
          if (!at) continue;
          // As a fresh bot (plazaBody, pitchBot), so the take plays as
          // tools/orb-play-search.ts played it.
          Object.assign(bot.body, {
            x: at[0],
            y: at[1],
            z: 0,
            air: 0,
            airDur: 0,
            airH: 0,
            dash: 0,
            dashCd: 0,
            dashX: 1,
            dashY: 0,
            stun: 0,
            stumbled: false,
            face: 1,
            lastX: 0,
            lastY: 0,
            boost: 0,
            vx: 0,
            vy: 0,
            speed: 0,
          });
          Object.assign(bot, {
            stick: { x: 0, y: 0 },
            aim: { x: bot.side === 0 ? 1 : -1, y: 0 },
            rest,
            job: 0,
            kept: 0,
          });
        }
        Object.assign(match.ball, {
          x: ball[0],
          y: ball[1],
          vx: roll[0],
          vy: roll[1],
          // (A bot beside a held ball boots it up a little every frame.)
          z: 0,
          vz: 0,
          lock: 0,
        });
        Object.assign(match, { last: null, shy: null, think: 0, shots: 0 });
      }
    },
    {
      ball: scene.ball,
      roll: scene.roll ?? [0, 0],
      bots: scene.bots ?? {},
      score: scene.score,
      rest: waits ? 9 : 0,
    },
  );
}

/** Blue's and red's, as the goals' own bursts (plaza-scene.ts). */
export const SIDES = ["#5ab0ff", "#ff5d6c"];
export const ringTheTeams = (page: Page) =>
  page.evaluate((colors) => {
    const w = window as any,
      [copy] = w.__plazaWorld.copies.values();
    w.__teamRings = Object.fromEntries(
      copy.pitch.match.bots.map((b: any) => [b.id, colors[b.side]]),
    );
  }, SIDES);

/** The match exactly as it stood at a moment of a real one (scene.match). */
export async function layTheMatch(page: Page, state: MatchState) {
  await page.evaluate(({ match, score }) => {
    for (const copy of (window as any).__plazaWorld.copies.values()) {
      const game = copy.pitch,
        now = game.match,
        { t: _, bots, last, shy, ...rest } = structuredClone(match) as any;
      // The page's own clock and its own ids for the four.
      const mine = (id: number | null) =>
        now.bots[bots.findIndex((b: any) => b.id === id)]?.id ?? null;
      Object.assign(now, rest, {
        last: mine(last),
        shy: shy && { ...shy, id: mine(shy.id) },
      });
      bots.forEach(({ id, key, profile, ...bot }: any, i: number) =>
        Object.assign(now.bots[i], bot),
      );
      [game.score[0], game.score[1]] = score;
    }
  }, state);
}

/**
 * Keeps what the Plaza tells Orb Ball's sound each frame (the FILMED patch
 * "the ball as heard"), as scripts/game-sfx/pitch-offline.ts reads it: the
 * film's time (window.__filmT, set each frame), the call, and an ear at the
 * picture's middle (window.__plazaLook), not at the page's own player, who
 * stands off the picture.
 */
export async function keepWhatIsHeard(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__told = [];
    w.__tell = (fn: string, ...args: unknown[]) => {
      if (w.__filmT === undefined || w.__quiet) return;
      const look = w.__plazaLook ?? [0, 0];
      const [copy] = w.__plazaWorld.copies.values();
      const match = copy.pitch?.match ?? copy;
      w.__told.push({
        t: Math.round(w.__filmT * 1000),
        fn,
        args: JSON.parse(JSON.stringify(args)),
        ear: { x: look[0], y: look[1], me: null },
        bots: (match.bots ?? []).map((b: { id: number }) => b.id),
      });
    };
  });
}

const SHARED = fileURLToPath(
  new URL("../../../packages/shared/src/plaza.ts", import.meta.url),
);

/**
 * Our people as they are now (the FILMED patch "our champions, drawn now"):
 * the world's own bodies, run on from its last tick (20 a second) to the
 * frame by the Plaza's own step, as a player's screen runs its own. Run on
 * in a straight line they slid past a hurdle they trip on, and turned their
 * back as they jumped home.
 */
export async function keepThemNow(page: Page, people: { id: string }[]) {
  await page.evaluate(
    async ({ keys, shared }) => {
      const { plazaStep } = await import(/* @vite-ignore */ `/@fs${shared}`);
      const w = window as any,
        world = w.__plazaWorld;
      const byId = new Map<number, string>();
      const drawn = new Map<number, { x: number; y: number }>(),
        faces = new Map<number, number>();
      w.__plazaFace = (id: number) => faces.get(id);
      /** The most one tick can end behind (px): a tick at Boba speed. */
      const SLIP = 16;
      for (const key of keys) byId.set(world.profileOf(key).id, key);
      w.__plazaNow = (id: number) => {
        const key = byId.get(id);
        const v = key && world.visitors.get(key);
        if (!v) return null;
        const body = { ...v.body },
          rest = Math.max(0, Math.min(60, Date.now() - world.movedTo)) / 1000;
        plazaStep(body, { x: v.dir?.x ?? 0, y: v.dir?.y ?? 0 }, rest);
        // Slowing down between two ticks, the tick can end a little behind
        // what was drawn: wait there, never slip back (a slip turns them).
        const was = drawn.get(id),
          back =
            was &&
            (body.x - was.x) * body.lastX + (body.y - was.y) * body.lastY < 0 &&
            Math.hypot(body.x - was.x, body.y - was.y) < SLIP;
        const at = back ? was : { x: body.x, y: body.y };
        drawn.set(id, at);
        faces.set(id, body.face);
        return { ...at, z: body.z };
      };
    },
    { keys: people.map((p) => p.id), shared: SHARED },
  );
}
