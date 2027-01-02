/**
 * The lab (lab.ts) from the command line: README.md beside this file.
 */
import { test } from "@playwright/test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Frame } from "./feet";
import type { LabLook, Leg, Walker } from "./lab";
import { walkNumbers } from "./walk-numbers";

const env = process.env,
  HERE = resolve(fileURLToPath(new URL(".", import.meta.url))),
  LAB = `/@fs${HERE}/lab.ts`,
  OUT = resolve(env.OUT ?? "walk-lab"),
  NAME = env.NAME ?? "lab";
const IDS = (env.HEROES ?? "voltkit,terradon,coilemur,wombolder,lumoth").split(
    ",",
  ),
  SKINS = (env.SKINS ?? "").split(","),
  SPEEDS = (env.SPEEDS ?? "60,350").split(",").map(Number),
  WAYS = (env.WAYS ?? "right").split(","),
  SECONDS = Number(env.SECONDS ?? 2),
  STANDS = Number(env.STANDS ?? 0.4),
  FPS = Number(env.FPS ?? 60);
const TO: Record<string, [number, number, number?]> = {
  right: [1, 0],
  left: [-1, 0],
  down: [0, 1],
  up: [0, -1],
  slant: [0.8, 0.6],
  back: [-1, 0, 0],
  strafe: [1, 0, Math.PI / 2],
};
const legsFor = (way: string, speed: number): Leg[] => {
  const [x, y, angle] = TO[way];
  const go = { vx: x * speed, vy: y * speed, angle },
    still = { vx: 0, vy: 0, angle: angle ?? Math.atan2(y, x) };
  if (env.KO || env.SITS) {
    const down = env.SITS ? { sits: true } : { out: true },
      after = env.UP ? STANDS : 0;
    return [
      { ...still, seconds: STANDS },
      { ...still, seconds: SECONDS - STANDS - after, ...down },
      { ...still, seconds: after },
    ];
  }
  return env.STOPS
    ? [
        { ...still, seconds: STANDS },
        { ...go, seconds: SECONDS - STANDS - 0.6 },
        { ...still, seconds: 0.6 },
      ]
    : [{ ...go, seconds: SECONDS }];
};

test("walk lab", async ({ page }) => {
  const walkers: Walker[] = IDS.flatMap((id, i) =>
    WAYS.flatMap((way) =>
      SPEEDS.map((speed) => ({
        id: id as Walker["id"],
        skin: SKINS[i] && `${id}-${SKINS[i]}`,
        legs: legsFor(way, speed),
      })),
    ),
  );
  const films = env.FILM === "1";
  const look: LabLook = {
    cell: { width: Number(env.W ?? 260), height: Number(env.H ?? 260) },
    across: WAYS.length * SPEEDS.length,
    scale: Number(env.SCALE ?? 2.4),
    fps: FPS,
    numbers: !films,
  };
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await page.route("**/blank", (route) =>
    route.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/blank");
  await page.evaluate(
    async ([lab, walkers, look]) => {
      const m = await import(/* @vite-ignore */ lab as string);
      (window as any).__lab = await m.openLab(walkers, look);
    },
    [LAB, walkers, look] as const,
  );
  const count = Math.round(SECONDS * FPS);
  mkdirSync(OUT, { recursive: true });
  if (films) {
    const folder = join(OUT, `${NAME}-frames`);
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });
    for (let f = 0; f < count; f++) {
      const url: string = await page.evaluate(() =>
        (window as any).__lab.next(),
      );
      writeFileSync(
        join(folder, `${String(f).padStart(4, "0")}.jpg`),
        Buffer.from(url.slice(url.indexOf(",") + 1), "base64"),
      );
    }
  }
  const all: Frame[][] = await page.evaluate(
    (n) => (window as any).__lab.numbers(n),
    films ? 0 : count,
  );
  // (The first half second is its start.)
  const steady = all.map((frames) => walkNumbers(frames.slice(FPS / 2)));
  console.table(
    steady.map((n, i) => ({
      who: walkers[i].skin ?? walkers[i].id,
      way: WAYS[Math.floor(i / SPEEDS.length) % WAYS.length],
      ...n,
    })),
  );
  writeFileSync(join(OUT, `${NAME}.json`), JSON.stringify({ walkers, all }));
});
