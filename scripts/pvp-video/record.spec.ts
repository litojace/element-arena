/**
 * Records a dumped round (dump.ts) in the real client, frame by frame
 * (scripts/pvp-video/README.md).
 *
 *   ROUND=pvp-video/round.json VIEW=wide OUT=pvp-video \
 *     npx playwright test --config scripts/pvp-video/playwright.config.ts
 *
 * The page runs on Playwright's clock, as scripts/ult-video does: time stands
 * still between frames and moves 1/FPS a frame (the game loop, the client's
 * interpolation between snapshots, CSS animations), and each frame goes
 * straight to ffmpeg. The server's snapshots (30 a second) are fed as the
 * clock passes their time, so the client draws them as it would online.
 *
 * VIEW=wide: the whole court as a desktop shows it, no HUD (the website,
 * and the master for close-ups). VIEW=phone: a phone held sideways with the
 * HUD, joystick and skill buttons, following "me".
 * FPS (default 60), SCALE (device pixel ratio, default 2), FROM/TO (seconds
 * of the dump to record, default all), STILLS=1 to save a PNG every second,
 * HOLD (seconds after the last knockout, default 1.5).
 */
import { test } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import { setInsets } from "../../tests/visual/ui-measure";
import { CLEAN } from "../site-clips/scenes";

const ROUND = resolve(process.env.ROUND ?? "pvp-video/round.json");
const OUT = resolve(process.env.OUT ?? "pvp-video");
const VIEW = process.env.VIEW ?? "wide";
const FPS = Number(process.env.FPS) || 60;
const SCALE = Number(process.env.SCALE) || 2;
const phone = VIEW === "phone";
/** The names over the fighters, by seat (gamer tags, as players have). */
const NAMES = (process.env.NAMES ?? "Mochi,Kairo,Pip,Nova").split(",");
/** Wide: the court only, without the ping and the menu button over it. */
const WIDE = `${CLEAN} .ping-badge, #battle-menu { display: none !important; }`;

/**
 * Swaps two player ids everywhere in a snapshot (keys and values alike), so
 * the client ("me") plays as another seat.
 */
function swapIds(value: unknown, a: string, b: string): unknown {
  if (value === a) return b;
  if (value === b) return a;
  if (Array.isArray(value)) return value.map((v) => swapIds(v, a, b));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        k === a ? b : k === b ? a : k,
        swapIds(v, a, b),
      ]),
    );
  return value;
}
/** An iPhone Pro Max held sideways (points) and its safe areas. */
const PRO_MAX = { left: 62, right: 62, bottom: 21, top: 0 };

test("pvp round", async ({ browser }) => {
  test.setTimeout(4 * 3600_000);
  const dump = JSON.parse(readFileSync(ROUND, "utf8"));
  const seats = ["me", "p2", "p3", "p4"];
  // PLAYER=<seat 0-3>: the phone view plays as that fighter. The wide view
  // plays as nobody: "me" is a fifth player standing far off the court, so
  // all four fighters look as anyone else's do (no "YOU", no own-colour
  // health) and the desktop camera keeps the whole court in view (a
  // knocked-out "me" would make it follow a survivor, zoomed in).
  const player = Number(process.env.PLAYER ?? dump.round.winner ?? 0);
  const snaps: unknown[] = dump.snaps.map((raw: any) => {
    // Names by fighter, before any seat changes hands.
    raw.players.forEach((p: any, i: number) => (p.name = NAMES[i]));
    if (phone) return player ? swapIds(raw, "me", seats[player]) : raw;
    const s = swapIds(raw, "me", "p1") as any;
    s.players.push({
      ...s.players[0],
      id: "me",
      name: "",
      // Standing, whatever the fighter copied for its shape is doing.
      hp: 100,
      out: false,
      statuses: [],
      x: -4000,
      y: -4000,
    });
    return s;
  });
  const tick: number = dump.tick;
  // The match's last knockout is its last snapshot (the server stops
  // there), so the clip would end on the blow. HOLD seconds (default 1.5)
  // let it land: the last moment held as play, time still running, with
  // nothing in flight and no tether to the fighter who fell. (As
  // "finished", the client would open its results.)
  const last = snaps[snaps.length - 1] as any;
  if (last.phase === "finished")
    for (let k = 1; k <= (Number(process.env.HOLD) || 1.5) * tick; k++) {
      const time = last.time + k / tick;
      snaps.push({
        ...last,
        phase: "playing",
        time,
        projectiles: [],
        zones: last.zones.filter((z: any) => z.until > time),
        players: last.players.map(({ tether, ...p }: any) => p),
      });
    }
  const from = Number(process.env.FROM) || 0;
  const to = Number(process.env.TO) || snaps.length / tick;
  const context = await browser.newContext({
    viewport: phone
      ? { width: 956, height: 440 }
      : { width: 1600, height: 900 },
    deviceScaleFactor: SCALE,
    isMobile: phone,
    hasTouch: phone,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning")
      console.log(`[console ${m.type()}] ${m.text()}`);
  });
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ea-graphics", "high");
    } catch {}
  });
  await page.clock.install();
  await openHub(page);
  if (phone) await setInsets(page, PRO_MAX);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "ffa", phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.addStyleTag({
    content: phone ? "#toast { display: none !important; }" : WIDE,
  });
  await page.evaluate((snaps) => {
    (window as any).__promo = snaps;
  }, snaps);
  const push = (i: number) =>
    page.evaluate((i) => {
      const w = window as any;
      w.__snap = w.__promo[Math.min(i, w.__promo.length - 1)];
      w.__push();
    }, i);
  // The fighters' art loads (real time, not recorded).
  for (let i = 0; i < 30; i++) {
    await push(Math.round(from * tick));
    await page.clock.runFor(1000 / tick);
  }
  await page.waitForTimeout(2000);
  if (process.env.PROBE)
    console.log(
      "plates",
      await page.evaluate(() =>
        [...document.querySelectorAll(".battle-nameplate")].map(
          (e) =>
            `${(e as HTMLElement).dataset.fighter}:${e.textContent}:${(e as HTMLElement).hidden}`,
        ),
      ),
    );
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  await page.evaluate(() => {
    const w = window as any;
    w.__animClock = 0;
    w.__animStart = new WeakMap();
    w.__stepAnimations = (ms: number) => {
      w.__animClock += ms;
      for (const a of document.getAnimations()) {
        if (!w.__animStart.has(a)) {
          w.__animStart.set(
            a,
            w.__animClock - ms - (Number(a.currentTime) || 0),
          );
          a.pause();
        }
        a.currentTime = w.__animClock - w.__animStart.get(a);
      }
    };
  });

  // Wide: only the court's canvas, not the page's margins around it.
  const clip = phone
    ? undefined
    : await page.evaluate(() => {
        const r = document
          .querySelector("#game canvas")!
          .getBoundingClientRect();
        // Whole CSS pixels inside the canvas: even sizes for H.264.
        const x = Math.ceil(r.x),
          y = Math.ceil(r.y);
        return {
          x,
          y,
          width: Math.floor(r.right) - x,
          height: Math.floor(r.bottom) - y,
        };
      });
  console.log(`clip ${JSON.stringify(clip)}`);
  mkdirSync(OUT, { recursive: true });
  const name = `${VIEW}-${FPS}fps`;
  const stills = join(OUT, `${name}-stills`);
  if (process.env.STILLS) mkdirSync(stills, { recursive: true });
  const ffmpeg = spawn(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-f",
      "image2pipe",
      "-framerate",
      String(FPS),
      "-i",
      "-",
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      "12",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      join(OUT, `${name}.mp4`),
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const done = new Promise((r) => ffmpeg.on("exit", r));
  let pushed = -1;
  const frames = Math.round((to - from) * FPS);
  const started = Date.now();
  for (let f = 0; f < frames; f++) {
    const i = Math.floor((from + f / FPS) * tick + 1e-6);
    if (i !== pushed) {
      await push(i);
      pushed = i;
    }
    await page.clock.runFor(1000 / FPS);
    await page.evaluate(
      (ms) => (window as any).__stepAnimations(ms),
      1000 / FPS,
    );
    const png = await page.screenshot({ animations: "allow", clip });
    if (!ffmpeg.stdin.write(png))
      await new Promise((r) => ffmpeg.stdin.once("drain", r));
    if (process.env.STILLS && f % FPS === 0)
      writeFileSync(
        join(stills, `${String(f / FPS).padStart(3, "0")}.png`),
        png,
      );
    if (f % (FPS * 2) === 0)
      console.log(
        `frame ${f}/${frames} (${((Date.now() - started) / 1000).toFixed(0)} s)`,
      );
  }
  ffmpeg.stdin.end();
  await done;
  await context.close();
});
