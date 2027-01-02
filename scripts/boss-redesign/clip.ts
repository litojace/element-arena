// A boss's fight in its own raid on a phone (844 × 390 unless its
// scene says), today's drawing
// beside the redesign's, from the running client and a real server arena, cut
// to the fight. Time stands still between frames, so it plays at a phone's 30 frames
// a second however slow this machine is (as scripts/ult-video does).
//   npx tsx scripts/boss-redesign/clip.ts <outDir> <scene,…> [look=2.0] [seconds,…] [before=]
// `before`: the look on the left, called Today ("2.0": the game's; none: version 1's).
// The look "game" is the boss as the game draws it, filmed alone.
// GRAPHICS=low films it at a graphics level, MOTION=reduced with Reduce motion on,
// PHONE=667x375 on a phone of that size.
// WHOLE=1 films the whole phone, controls and all, not only the fight.
// With seconds, it saves stills of those moments instead of a clip.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import { installAnimationSteps } from "../shared/step-animations";
import { HARNESS, withPage } from "./browser";
import { SCENES } from "./clip-scenes";
import type { Page } from "playwright";
import type { playRaid, Scene } from "./page/raid-clip";

const [, , out, asked, look = "2.0", moments, before = ""] = process.argv;
const FPS = 30;
const { PHONE: size = "844x390" } = process.env;
const [width, height] = size.split("x").map(Number);
const PHONE = { width, height };
const SCALE = 2;
const NEAR = 3;
/** The part of the phone's screen the fight is in, clear of the controls. */
const CUT = { x: 60, y: 30, width: 480, height: 335 };
const whole = process.env.WHOLE === "1";
/** Seconds of the arena at rest first, for the camera to arrive. */
const SETTLE = 1.5;
const stills = moments
  ? moments.split(",").map((s) => Math.round(Number(s) * FPS))
  : undefined;
const root = process.cwd();
type Played = { __clip: ReturnType<typeof playRaid> };

/** The boss as the game draws it: from its shipped picture, beside nothing. */
const AS_IN_THE_GAME = "game";
async function intoTheRaid(page: Page, name: string, look: string) {
  const scene = SCENES[name];
  await page.clock.install();
  await openHub(page);
  if (look !== AS_IN_THE_GAME)
    await page.evaluate(
      async ({ root, look }) => {
        const { showDesign } = await import(
          `/@fs${root}/scripts/boss-redesign/page/designs.ts`
        );
        showDesign(look, true);
      },
      { root, look },
    );
  await page.evaluate(
    (boss) => (window as any).__room("raid", { boss }),
    scene.boss,
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.evaluate(
    async ({ root, scene }) => {
      const { playRaid } = await import(
        `/@fs${root}/scripts/boss-redesign/page/raid-clip.ts`
      );
      (window as any).__clip = playRaid(scene);
    },
    { root, scene },
  );
}
/** Films one drawing; returns the folder of its frames. */
async function film(name: string, look: string) {
  const dir = `${out}/${name}-${look || "today"}`;
  mkdirSync(dir, { recursive: true });
  await withPage(
    {
      ...(SCENES[name].phone ?? PHONE),
      scale: SCENES[name].near ? NEAR : SCALE,
      phone: true,
      base: HARNESS,
    },
    async (page) => {
      await intoTheRaid(page, name, look);
      for (let i = 0; i < SETTLE * FPS; i++) {
        await page.evaluate(() =>
          (window as unknown as Played).__clip.settle(),
        );
        await page.clock.runFor(1000 / FPS);
      }
      // What the arena still loads, in real time.
      await page.waitForTimeout(1500);
      await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
      await page.evaluate(installAnimationSteps);
      const frames = stills
        ? Math.max(...stills) + 1
        : Math.round(SCENES[name].seconds * FPS);
      for (let f = 0; f < frames; f++) {
        await page.evaluate(
          (at) => (window as unknown as Played).__clip.step(at),
          f / FPS,
        );
        await page.clock.runFor(1000 / FPS);
        await page.evaluate(
          (ms) => (window as any).__stepAnimations(ms),
          1000 / FPS,
        );
        if (stills && !stills.includes(f)) continue;
        writeFileSync(
          `${dir}/${String(f).padStart(4, "0")}.png`,
          await page.screenshot({
            animations: "allow",
            clip: whole ? undefined : CUT,
          }),
        );
      }
    },
  );
  return dir;
}
const encoded = (file: string) => [
  "-c:v",
  "libx264",
  "-pix_fmt",
  "yuv420p",
  "-crf",
  "20",
  "-movflags",
  "+faststart",
  file,
];
/** One drawing's film by itself. */
const alone = (name: string, dir: string) =>
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-framerate",
    String(FPS),
    "-i",
    `${dir}/%04d.png`,
    ...encoded(`${out}/${name}.mp4`),
  ]);
/** Today's beside the redesign's, each named: all of it, or a part `near`. */
function join(name: string, [left, right]: string[], near?: Scene["near"]) {
  const part = near
    ? `crop=${[near.width, near.height, near.x - CUT.x, near.y - CUT.y].map((px) => px * NEAR).join(":")},`
    : "";
  const label = (words: string) =>
    `${part}drawtext=text='${words}':x=24:y=h-th-20:fontsize=34:fontcolor=white:borderw=3:bordercolor=black`;
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    ...[left, right].flatMap((dir) => [
      "-framerate",
      String(FPS),
      "-i",
      `${dir}/%04d.png`,
    ]),
    "-filter_complex",
    `[0]${label("Today")}[a];[1]${label(`Design ${look.replace("@shipped", "").toUpperCase()}`)}[b];[a][b]hstack,pad=ceil(iw/2)*2:ceil(ih/2)*2`,
    ...encoded(`${out}/${name}${near ? "-near" : ""}.mp4`),
  ]);
}

for (const name of asked.split(","))
  if (!SCENES[name])
    throw Error(`no scene "${name}": one of ${Object.keys(SCENES).join(", ")}`);
for (const name of asked.split(",")) {
  const looks = look === AS_IN_THE_GAME ? [look] : [before, look],
    dirs = await Promise.all(looks.map((l) => film(name, l)));
  if (!stills) {
    if (looks.length === 1) alone(name, dirs[0]);
    else {
      join(name, dirs);
      if (SCENES[name].near) join(name, dirs, SCENES[name].near);
    }
  }
  console.log(`${name}: ${SCENES[name].words}`);
}
