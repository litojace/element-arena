/**
 * Clips of ultimates for the owner to review (scripts/ult-video/README.md):
 * each champion casts its ultimate at a training dummy, then the dummy
 * casts its own back, at 844×390 (a phone in landscape). Run once on
 * origin/main and once on the branch to compare.
 *
 *   CHAMPIONS=voltkit,cindrake OUT=/tmp/clips \
 *     npx playwright test --config scripts/ult-video/playwright.config.ts
 *
 * The container draws on the CPU, a few frames a second, so a plain screen
 * recording would stutter. Instead the page runs on Playwright's clock:
 * time stands still between frames, each frame is stepped by 1/30 s (the
 * game's loop, the arena's ticks and the page's CSS animations alike) and
 * captured, and ffmpeg joins the frames at 30 fps. The clip shows the game
 * as a phone at 30 fps would, whatever this machine's speed.
 *
 * GRAPHICS=low|medium|high (default high), MOTION=reduced for Reduce
 * motion, FRAMES=<n> per champion (default 150, five seconds), SHOTS=1 to
 * keep every frame's PNG.
 *
 * SEQUENCE=basic,0,1,2,ult films one champion's whole kit instead: each in
 * turn, GAP seconds apart (default 1.6), the dummy not casting back, and
 * writes <champion>-casts.json, the frame of each cast event, for laying
 * sound under the clip (scripts/skill-sfx/clips.ts). It may also hold
 * "idle" and "left", "right", "up", "down": stand still, or walk that way,
 * until the next one.
 *
 * ULT_READY=1 keeps the filmed champion's ultimate ready, so its fighting face
 * (the lowered brow) is on for the whole clip.
 *
 * CHAMPIONS=cindrake:goldmend films one in a skin, at its last stage. The
 * skin is the end of its Shop id (cindrake-goldmend), not its art's name.
 *
 * EVERY=5 draws and keeps only every fifth frame (the fight still steps
 * through them all), and SCALE=1 draws at the screen's own size: many times
 * faster, for looking a kit over rather than showing it.
 *
 * AIMS="900,300 700,560" aims at these spots of the court in turn, AIM_FOR
 * seconds each (default 1), from the cast on: a steered ultimate goes round
 * the bend. After the last it stays there.
 *
 * DUMMY=890,440 stands the dummy elsewhere. LIGHT=0 films skills without
 * their light (apps/client/src/skill-light). SEED=7 throws the same dice every
 * run, so two clips show the same fight, spark for spark.
 *
 * REDESIGN=classic films version 1's champions in place of the game's own
 * (apps/client/src/champion-redesign).
 */
import { test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { CHAMPION_SKIN_BY_ID } from "../../packages/shared/src/shop";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import { installAnimationSteps } from "../shared/step-animations";

const CHAMPIONS = (process.env.CHAMPIONS ?? "voltkit,cindrake").split(",");
/** Each champion to film, in its skin; an unknown skin would film without one. */
const FILMED = CHAMPIONS.map((filmed) => {
  const [champion, skin] = filmed.split(":"),
    name = skin ? `${champion}-${skin}` : champion;
  if (skin && !CHAMPION_SKIN_BY_ID[name])
    throw new Error(`CHAMPIONS=${filmed}: the Shop has no skin "${name}"`);
  return { champion, skin, name };
});
const OUT = resolve(process.env.OUT ?? "ult-video");
const GRAPHICS = process.env.GRAPHICS ?? "high";
const REDUCED = process.env.MOTION === "reduced";
const FPS = 30;
/**
 * The walks a sequence can hold, as an input's direction. On a phone a
 * fighter faces its nearest opponent, so the dummy keeps ahead of it.
 */
const WALKS: Record<string, readonly [number, number]> = {
  idle: [0, 0],
  left: [-1, 0],
  right: [1, 0],
  up: [0, -1],
  down: [0, 1],
};
/** Where the filmed champion starts on the court: START=560,330. */
const START = (process.env.START ?? "640,470").split(",").map(Number);
/** Where its dummy stands. */
const DUMMY = (process.env.DUMMY ?? "940,430").split(",").map(Number);
/** Where to aim in turn, in place of the dummy, and for how long (s). */
const AIMS = (process.env.AIMS ?? "")
  .split(" ")
  .filter(Boolean)
  .map((at) => at.split(",").map(Number));
const AIM_FOR = Number(process.env.AIM_FOR) || 1;
/** LIGHT=0: skills without their light. */
const UNLIT = process.env.LIGHT === "0";
const SEED = Number(process.env.SEED) || 0;
/** The court to film on, by id (COURT=frostbite-lake); the game's own if unset. */
const COURT = process.env.COURT;
/** A kit to film in turn: "basic", a skill's index (0–2), "ult", a walk. */
const SEQUENCE = (process.env.SEQUENCE ?? "").split(",").filter(Boolean);
const ULT_READY = !!process.env.ULT_READY;
const GAP = Number(process.env.GAP) || 1.6;
/** Only each so many frames is drawn and kept. */
const EVERY = Number(process.env.EVERY) || 1;
const SCALE = Number(process.env.SCALE) || 2;
const FRAMES =
  Number(process.env.FRAMES) ||
  (SEQUENCE.length
    ? Math.ceil((0.3 + SEQUENCE.length * GAP + 0.6) * FPS)
    : 150);
const VIEW = {
  width: Number(process.env.WIDTH) || 844,
  height: Number(process.env.HEIGHT) || 390,
};
/** How far the clock jumps as it is stopped (ms): past what the page has run. */
const CLOCK_JUMP = 1000;
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";

test("ultimate clips", async ({ browser }) => {
  // About two minutes a champion on the container's CPU renderer.
  test.setTimeout(60_000 + CHAMPIONS.length * 240_000);
  const context = await browser.newContext({
    viewport: VIEW,
    deviceScaleFactor: SCALE,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  // An error thrown while drawing an effect blanks it in the clip: print it.
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(`[console error] ${m.text()}`);
  });
  await page.addInitScript(
    ([graphics, reduced, redesign]) => {
      // Unnamed, the game's own: null would ask the harness for version 1.
      if (redesign) (window as any).__redesign = redesign;
      try {
        localStorage.setItem("ea-graphics", graphics as string);
        if (reduced) localStorage.setItem("ea-reduce-motion", "on");
      } catch {}
    },
    [GRAPHICS, REDUCED, process.env.REDESIGN] as const,
  );
  await page.addInitScript(
    ([unlit, seed]) => {
      try {
        if (unlit) localStorage.setItem("ea-skill-light", "off");
      } catch {}
      let state = seed as number;
      if (state)
        Math.random = () => {
          // mulberry32
          state = (state + 0x6d2b79f5) | 0;
          let t = Math.imul(state ^ (state >>> 15), 1 | state);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    },
    [UNLIT, SEED] as const,
  );
  // While `__skipped` is set the page draws nothing: a frame nobody keeps.
  await page.addInitScript(() => {
    for (const type of [WebGLRenderingContext, WebGL2RenderingContext])
      for (const name of ["drawArrays", "drawElements"] as const) {
        const draw = type.prototype[name] as (...args: number[]) => void;
        (type.prototype as any)[name] = function (...args: number[]) {
          if (!(window as any).__skipped) draw.apply(this, args);
        };
      }
  });
  await page.clock.install();
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  mkdirSync(OUT, { recursive: true });

  for (const { champion, skin, name } of FILMED) {
    // The arena, driven by the frame steps below rather than a timer.
    await page.evaluate(
      async ([
        champion,
        start,
        dummyAt,
        court,
        ultReady,
        skin,
        aims,
        aimTicks,
      ]) => {
        const w = window as any;
        const m = await import("/rooms.ts");
        const a = new m.Arena("PVP123", "duel");
        // Carry on the event numbering (the client skips events it has passed).
        a.serial = w.__arena?.serial ?? 0;
        a.add("me", "Player 1", champion);
        a.add(
          "dummy",
          "Dummy",
          champion === "voltkit" ? "cindrake" : "voltkit",
        );
        if (court) a.fixedCourt = court;
        if (skin)
          a.players[0].championLooks = {
            [champion]: { skin: `${champion}-${skin}`, stage: 3 },
          };
        a.start();
        a.phase = "playing";
        a.deadline = a.time + 185;
        const [me, dummy] = a.players;
        [me.x, me.y] = start;
        [dummy.x, dummy.y] = dummyAt;
        // A heal stops at full health, less than the 500 held below: that drop
        // looked like a hit, and its flinch cut Sunbara's ultimate short.
        const heal = a.heal.bind(a);
        a.heal = (p: typeof me, ...rest: any[]) => {
          const { hp } = p;
          heal(p, ...rest);
          p.hp = Math.max(p.hp, hp);
        };
        w.__arena = a;
        w.__cast = { me: -2, dummy: -2 };
        w.__walk = [0, 0];
        w.__casts = [];
        w.__frame = 0;
        // Answer the inputs the page sends, as the server does: unanswered,
        // it draws 0.3 s ahead, and a warning shows its end from its start.
        let heard = 0,
          aimedFrom = 0;
        w.__emit = (event: string, input: any) => {
          if (event === "input") heard = Math.max(heard, input.seq);
        };
        w.__tick = () => {
          if (w.__walk.some(Boolean)) {
            dummy.x = me.x + w.__walk[0] * 260;
            dummy.y = me.y + w.__walk[1] * 260;
          }
          for (const [p, other, key] of [
            [me, dummy, "me"],
            [dummy, me, "dummy"],
          ] as const) {
            p.hp = Math.max(p.hp, 500);
            const cast = w.__cast[key];
            if (key === "me" && cast === -1) aimedFrom = w.__frame;
            const [aimX, aimY] = (key === "me" &&
              aims[
                Math.min(
                  aims.length - 1,
                  Math.floor((w.__frame - aimedFrom) / aimTicks),
                )
              ]) || [other.x, other.y];
            w.__cast[key] = -2;
            if (cast === -1 || (ultReady && key === "me")) p.ult = 100;
            a.submit(p, {
              ...m.blankInput(),
              seq: Math.max(p.ack + 1, key === "me" ? heard : 0),
              ...(key === "me" ? { dx: w.__walk[0], dy: w.__walk[1] } : {}),
              aimX,
              aimY,
              basic: cast === "basic",
              skill:
                cast === -1 ? m.ULT_SLOT : typeof cast === "number" ? cast : -1,
            });
          }
          a.tick();
          const snap = a.snapshot();
          for (const e of snap.events ?? [])
            // A snapshot carries recent events again: each counts once, by id.
            if (
              e.owner === "me" &&
              (e.kind === "cast" || e.kind === "beam") &&
              !w.__casts.some((c: any) => c.id === e.id)
            )
              w.__casts.push({
                id: e.id,
                frame: w.__frame,
                kind: e.kind,
                abilityId: e.abilityId,
              });
          w.__snap = m.packSnapshot(snap);
          w.__push();
        };
      },
      [
        champion,
        START,
        DUMMY,
        COURT,
        ULT_READY,
        skin,
        AIMS,
        AIM_FOR * FPS,
      ] as const,
    );
    // The new fighter's art loads (real time: not filmed).
    for (let i = 0; i < 40; i++) {
      await page.evaluate(() => (window as any).__tick());
      await page.clock.runFor(1000 / FPS);
    }
    await page.waitForTimeout(1500);
    // From here time moves only in frame steps.
    await page.clock.pauseAt(
      (await page.evaluate(() => Date.now())) + CLOCK_JUMP,
    );
    // Now and then the battle draws nothing until the clock has run on by as
    // much as it jumped, and the film misses the warning: that time goes first.
    await page.clock.runFor(CLOCK_JUMP + 100);
    const dir = join(OUT, `${name}-frames`);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    // The page's CSS animations follow the stepped clock too.
    await page.evaluate(installAnimationSteps);
    await page.evaluate(() => ((window as any).__casts = []));
    for (let f = 0; f < FRAMES; f++) {
      const kept = f % EVERY === 0;
      await page.evaluate(
        ([f, kept]) => Object.assign(window, { __frame: f, __skipped: !kept }),
        [f, kept] as const,
      );
      if (SEQUENCE.length) {
        // The kit in turn, GAP seconds apart.
        const i = SEQUENCE.findIndex(
          (_, i) => f === Math.round((0.3 + i * GAP) * FPS),
        );
        if (i >= 0) {
          const token = SEQUENCE[i];
          await page.evaluate(
            (walk) => ((window as any).__walk = walk),
            WALKS[token] ?? WALKS.idle,
          );
          const cast =
            token === "ult" ? -1 : token === "basic" ? "basic" : Number(token);
          if (!WALKS[token])
            await page.evaluate((c) => ((window as any).__cast.me = c), cast);
        }
      } else {
        // Me at 0.3 s, the dummy's ultimate back at 2.6 s.
        if (f === Math.round(0.3 * FPS))
          await page.evaluate(() => ((window as any).__cast.me = -1));
        if (f === Math.round(2.6 * FPS))
          await page.evaluate(() => ((window as any).__cast.dummy = -1));
      }
      await page.evaluate(() => (window as any).__tick());
      await page.clock.runFor(1000 / FPS);
      await page.evaluate(
        (ms) => (window as any).__stepAnimations(ms),
        1000 / FPS,
      );
      if (!kept) continue;
      writeFileSync(
        join(dir, `${String(f / EVERY).padStart(4, "0")}.png`),
        await page.screenshot({ animations: "allow" }),
      );
    }
    if (SEQUENCE.length)
      writeFileSync(
        join(OUT, `${name}-casts.json`),
        JSON.stringify(
          {
            fps: FPS,
            every: EVERY,
            frames: FRAMES,
            casts: await page.evaluate(() => (window as any).__casts),
          },
          null,
          2,
        ),
      );
    const clip = join(OUT, `${name}.mp4`);
    execFileSync(FFMPEG, [
      "-y",
      "-loglevel",
      "error",
      "-framerate",
      String(FPS / EVERY),
      "-i",
      join(dir, "%04d.png"),
      // H.264 in MP4 plays on any phone.
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "18",
      "-movflags",
      "+faststart",
      clip,
    ]);
    if (!process.env.SHOTS) rmSync(dir, { recursive: true, force: true });
  }
  await context.close();
});
