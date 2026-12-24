/**
 * Clips of story mode's played scenes for review (README.md here). Like
 * scripts/ult-video, the page runs on Playwright's clock: each frame is one
 * tick of the room (1/30 s) and is saved, and ffmpeg joins them at 30 fps.
 * Beside the clip, <name>.json says for each frame which step the room was
 * in and where the two stood.
 *
 * Options: SCENE (scenes.ts), OUT (folder), LANG_ID (default en), WIDTH and
 * HEIGHT (default 844×390), CHAMPION, GRAPHICS (default high), SHOTS=1 to
 * keep every frame's PNG, EVERY=6 to save only frames 0.2 s apart (PNGs,
 * no clip): the quick look before filming; LENGTH=3 films only so many seconds;
 * MOTION=reduce films it with Reduce motion on (saved as <name>-reduce).
 */
import { test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import { SCENES } from "./scenes";

const FPS = 30;
const NAME = process.env.SCENE ?? "shy";
const scene = SCENES[NAME];
if (!scene)
  throw new Error(
    `story-clips: no scene "${NAME}" (have: ${Object.keys(SCENES).join(", ")})`,
  );
const EVERY = Number(process.env.EVERY) || 1;
const LENGTH = Number(process.env.LENGTH) || scene.seconds;
const LANG = process.env.LANG_ID ?? "en";
const REDUCE = process.env.MOTION === "reduce";
const FILE = `${NAME}-${LANG}${REDUCE ? "-reduce" : ""}`;
const OUT = resolve(process.env.OUT ?? "story-clips");
const VIEW = {
  width: Number(process.env.WIDTH) || 844,
  height: Number(process.env.HEIGHT) || 390,
};

test(`story clip: ${NAME} ${LANG}`, async ({ browser }) => {
  // A filmed frame takes about a second with another film beside it.
  test.setTimeout(180_000 + LENGTH * FPS * 2_000);
  const context = await browser.newContext({
    viewport: VIEW,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: REDUCE ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  // What the game's own frame loop catches and logs shows up only here.
  page.on("console", (m) => {
    if (m.type() === "error") console.log(`[page console] ${m.text()}`);
  });
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await page.addInitScript(
    ([graphics, lang, read]) => {
      localStorage.setItem("ea-graphics", graphics);
      localStorage.setItem("ea-locale", lang);
      // First Tussle opens its page only until it has been read.
      localStorage.setItem("ea-story-comics-read", read);
    },
    [
      process.env.GRAPHICS ?? "high",
      LANG,
      JSON.stringify(scene.page ? [] : ["c8.bump"]),
    ] as const,
  );
  await page.clock.install();
  await openHub(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__room("raid", { boss: "grumblecrag" });
    // As tests/visual/story-first-tussle.spec.ts: already in play, the
    // server refuses the Lobby fighter the client sends on entering.
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "browse" ? { ok: true } : reply(ev, data);
  });
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.evaluate(
    async ([game, champion]) => {
      const w = window as any;
      const m = await import("/story-floor-demo.ts");
      w.__floor = m.createFloorDemo(
        (w.__raidArena?.serial ?? 0) + 1000,
        champion,
        false,
        game,
      );
      w.__floor.playAs(() => w.__hands ?? {});
      w.__floor.snapshot();
      w.__told = () => {
        const s = w.__floor.arena.snapshot().story;
        return {
          time: w.__floor.arena.time,
          ...(s.shy ?? s.octave ?? s.tussle),
        };
      };
    },
    [scene.game, process.env.CHAMPION ?? scene.champion] as const,
  );
  const lastPageMade = () =>
    page.evaluate(async () =>
      (await import("/story-floor-demo.ts" as string)).lastPageMade(),
    );
  for (let i = 0; scene.page && i < 600 && !(await lastPageMade()); i++) {
    await page.clock.runFor(1000 / FPS);
    await page.waitForTimeout(50);
  }
  // The scene's art loads (real time: not filmed).
  for (let i = 0; i < 40; i++) await page.clock.runFor(1000 / FPS);
  await page.waitForTimeout(1500);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  // From here on no animation runs on real time: one made in a frame would
  // play for as long as that frame takes to film, a second, before
  // __stepAnimations first holds it (the last note's light was gone, and its
  // rings half way out, on the first frame of the page).
  const devtools = await context.newCDPSession(page);
  await devtools.send("Animation.enable");
  await devtools.send("Animation.setPlaybackRate", { playbackRate: 0 });
  await page.evaluate(() => {
    // The page's CSS animations follow the stepped clock too.
    const w = window as any;
    const started = new WeakMap<Animation, number>();
    let clock = 0;
    w.__stepAnimations = (ms: number) => {
      clock += ms;
      for (const a of document.getAnimations()) {
        if (!started.has(a)) {
          started.set(a, clock - ms - (Number(a.currentTime) || 0));
          a.pause();
        }
        a.currentTime = clock - started.get(a)!;
      }
    };
  });
  const dir = join(OUT, `${FILE}-frames`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const track: unknown[] = [];
  for (let f = 0; f < Math.round(LENGTH * FPS); f++) {
    const told = await page.evaluate(() => (window as any).__told());
    const hands = scene.hands(f / FPS, told.step, told.time - told.since);
    track.push(
      await page.evaluate(
        ([hands, f, dances]) => {
          const w = window as any,
            { arena, step } = w.__floor;
          w.__hands = dances
            ? "dance"
            : {
                dx: hands.dx ?? 0,
                dy: hands.dy ?? 0,
                basic: !!hands.basic,
                dash: !!hands.dash,
                ...(hands.eighth ? { skill: 3 } : {}),
              };
          step(1 / 30);
          const fawn = arena.players.find((p: any) => p.body);
          const me = arena.players.find((p: any) => p.id === "me");
          return {
            frame: f,
            ...w.__told(),
            fawn: [Math.round(fawn.x), Math.round(fawn.y)],
            me: [Math.round(me.x), Math.round(me.y)],
          };
        },
        [hands, f, scene.dances] as const,
      ),
    );
    await page.clock.runFor(1000 / FPS);
    await page.evaluate(
      (ms) => (window as any).__stepAnimations(ms),
      1000 / FPS,
    );
    const saved = f - Math.round((scene.from ?? 0) * FPS);
    if (saved < 0 || saved % EVERY) continue;
    writeFileSync(
      join(dir, `${String(saved).padStart(4, "0")}.png`),
      await page.screenshot({ animations: "allow" }),
    );
  }
  writeFileSync(join(OUT, `${FILE}.json`), JSON.stringify(track, null, 1));
  if (EVERY > 1) return context.close();
  execFileSync(process.env.FFMPEG ?? "ffmpeg", [
    ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
    ...["-i", join(dir, "%04d.png"), "-c:v", "libx264"],
    ...["-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart"],
    join(OUT, `${FILE}.mp4`),
  ]);
  if (!process.env.SHOTS) rmSync(dir, { recursive: true, force: true });
  await context.close();
});
