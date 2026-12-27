/**
 * A clip of Tide Needles knocking your own fighter back, as a phone on
 * Wi-Fi sees it (docs/network-performance.md, section 11): a Tidefin fires
 * its basic at you, the game's server runs in the page, and inputs and
 * snapshots each wait LATENCY ms on the way, so every push reaches the
 * phone a round trip late, as it does on a real network.
 *
 * Like scripts/ult-video, the page runs on Playwright's clock: each frame
 * is stepped by 1/FPS s and saved, and ffmpeg joins them at that rate. Beside
 * the clip it writes <name>.json: for each frame, where your fighter is
 * drawn (world px) and the hits on you so far, to read the push frame by
 * frame.
 *
 * Options: OUT (folder), NAME (default "knockback"), LATENCY (ms each way,
 * default 43), GRAPHICS (default low), FRAMES (default 90), FPS (default
 * 30), ENEMY and SKILL (default a Tidefin's basic; SKILL=0 to 3 for a skill,
 * strong enough to push the camera), SHOTS=1 to keep every frame's PNG. For a before/after pair, run it once in a worktree of
 * `origin/main` (with VISUAL_PORT=4180) and once on the branch.
 */
import { test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";

const OUT = resolve(process.env.OUT ?? "knockback-clip");
const NAME = process.env.NAME ?? "knockback";
const LATENCY = Number(process.env.LATENCY ?? 43);
const GRAPHICS = process.env.GRAPHICS ?? "low";
const FRAMES = Number(process.env.FRAMES) || 90;
const FPS = Number(process.env.FPS) || 30;
const ENEMY = process.env.ENEMY ?? "tidefin";
const SKILL = Number(process.env.SKILL ?? -1);
const VIEW = { width: 844, height: 390 };
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";

test("knockback clip", async ({ browser }) => {
  test.setTimeout(600_000);
  const context = await browser.newContext({
    viewport: VIEW,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await page.addInitScript((graphics) => {
    try {
      localStorage.setItem("ea-graphics", graphics);
    } catch {}
  }, GRAPHICS);
  await page.clock.install();
  await exposeBattleGame(page, "__clipGame");
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  mkdirSync(OUT, { recursive: true });

  // The server, on the page's clock: 30 ticks a second, a snapshot each,
  // inputs and snapshots each held LATENCY ms on the way.
  await page.evaluate(
    async ({ latency, enemy, skill }) => {
      const w = window as any;
      const m = await import("/rooms.ts");
      const a = new m.Arena("PVP123", "duel");
      a.serial = w.__arena?.serial ?? 0;
      a.add("me", "Player 1", "pyranda");
      a.add("them", enemy[0].toUpperCase() + enemy.slice(1), enemy);
      a.start();
      a.phase = "playing";
      a.deadline = a.time + 600;
      const [me, them] = a.players;
      // A clear line on the classic court (no rock between them).
      Object.assign(me, { x: 700, y: 370 });
      Object.assign(them, { x: 1000, y: 370 });
      w.__arena = a;
      w.__hits = 0;
      w.__emit = (ev: string, d: unknown) => {
        if (ev === "input") setTimeout(() => a.enqueue(me, d), latency);
      };
      let n = 0;
      w.__server = setInterval(() => {
        me.hp = Math.max(me.hp, 500);
        them.hp = Math.max(them.hp, 500);
        if (skill >= 0) them.cooldowns = them.cooldowns.map(() => 0);
        const fire = n++ % 24 === 0;
        // A basic (Tidefin's needle) or the skill, about every 0.8 s, at you.
        a.submit(them, {
          ...m.blankInput(),
          seq: them.ack + 1,
          aimX: me.x,
          aimY: me.y,
          basic: fire && skill < 0,
          skill: fire ? skill : -1,
        });
        a.tick();
        // Copied as it is sent: a wire never carries later changes.
        const snap = JSON.parse(JSON.stringify(m.packSnapshot(a.snapshot())));
        for (const e of a.events)
          if (e.kind === "hit" && e.target === "me" && e.id > (w.__seen ?? 0)) {
            w.__seen = e.id;
            w.__hits++;
          }
        setTimeout(() => {
          w.__snap = snap;
          w.__push();
        }, latency);
      }, 1000 / 30);
    },
    { latency: LATENCY, enemy: ENEMY, skill: SKILL },
  );
  // The fighters' art loads (real time: not filmed).
  for (let i = 0; i < 40; i++) await page.clock.runFor(1000 / FPS);
  await page.waitForTimeout(1500);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  const dir = join(OUT, `${NAME}-frames`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const track: {
    frame: number;
    x: number;
    y: number;
    hits: number;
    picture: number[];
  }[] = [];
  for (let f = 0; f < FRAMES; f++) {
    await page.clock.runFor(1000 / FPS);
    track.push({
      frame: f,
      ...(await page.evaluate(() => {
        const w = window as any;
        const scene = w.__clipGame?.scene.getScene("arena");
        const at = scene?.positions.get("me") ?? { x: NaN, y: NaN };
        // How far the picture is pushed off its place (CSS px): the
        // camera's matrix against the one its zoom alone would give.
        const cam = scene.cameras.main,
          m = cam.matrix.matrix,
          css = innerWidth / cam.width,
          ox = cam.width * cam.originX,
          oy = cam.height * cam.originY;
        const picture = [
          m[4] - (Math.floor(cam.x + ox + 0.5) - ox * m[0]),
          m[5] - (Math.floor(cam.y + oy + 0.5) - oy * m[3]),
        ].map((v) => Math.round(v * css * 10) / 10);
        return { x: at.x, y: at.y, hits: w.__hits, picture };
      })),
    });
    writeFileSync(
      join(dir, `${String(f).padStart(4, "0")}.png`),
      await page.screenshot({ animations: "allow" }),
    );
  }
  writeFileSync(join(OUT, `${NAME}.json`), JSON.stringify(track, null, 1));
  execFileSync(FFMPEG, [
    "-y",
    "-loglevel",
    "error",
    "-framerate",
    String(FPS),
    "-i",
    join(dir, "%04d.png"),
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "18",
    "-movflags",
    "+faststart",
    join(OUT, `${NAME}.mp4`),
  ]);
  if (!process.env.SHOTS) rmSync(dir, { recursive: true, force: true });
  await context.close();
});
