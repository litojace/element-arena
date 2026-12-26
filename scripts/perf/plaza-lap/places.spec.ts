/**
 * Standing at places round the lane, on the pitch and in the square: what a
 * frame asks of the canvas, by who asks, and what it costs (README.md).
 */
import { appendFileSync, readFileSync, readdirSync } from "node:fs";
import { test } from "@playwright/test";
import { openPlaza } from "../../../tests/visual/helpers";
import { census, installCensus } from "./census";
import { STRETCHES } from "./runner";
import { PHONE } from "./phone";

const TIME = process.env.TIME ?? "day";
const GRAPHICS = process.env.GRAPHICS ?? "high";
/** Callers left out in turn at each place ("" none). */
const WITHOUT = (process.env.WITHOUT ?? "").split(",");
const only = (process.env.PLACES ?? "").split(",").filter(Boolean);

const PLACES: Record<string, [number, number]> = {
  square: [1350, 1100],
  pitch: [2280, 900],
  "pitch-top": [2280, 690],
  "pitch-low": [2280, 1110],
};
for (let i = 0; i < STRETCHES; i++) {
  const a = -Math.PI / 2 + (i / STRETCHES) * Math.PI * 2;
  PLACES[`lane-${String(i).padStart(2, "0")}`] = [
    Math.round(540 + Math.cos(a) * 331),
    Math.round(930 + Math.sin(a) * 229),
  ];
}

/** Milliseconds of CPU a process has used so far: in all, and its first
 * thread, which hands the GPU its work (a phone does that on its CPU too). */
function cpuOf(pid: number) {
  const used = { all: 0, main: 0 };
  for (const task of readdirSync(`/proc/${pid}/task`)) {
    const stat = readFileSync(`/proc/${pid}/task/${task}/stat`, "utf8"),
      f = stat.slice(stat.lastIndexOf(")") + 2).split(" "),
      ms = (Number(f[11]) + Number(f[12])) * 10;
    used.all += ms;
    if (Number(task) === pid) used.main += ms;
  }
  return used;
}

test(`places, ${TIME}`, async ({ browser }) => {
  const context = await browser.newContext(PHONE);
  const page = await context.newPage();
  await page.addInitScript(
    (g) => localStorage.setItem("ea-graphics", g),
    GRAPHICS,
  );
  await installCensus(page);
  await openPlaza(page);
  await page.evaluate(
    (tod) => {
      const w = window as any;
      w.__plaza.setTod(tod);
      setInterval(() => w.__plaza.setTod(tod), 2000);
    },
    TIME === "night" ? 0.95 : 0.42,
  );
  await page.waitForTimeout(4000);
  const root = await browser.newBrowserCDPSession();
  const { processInfo } = (await root.send("SystemInfo.getProcessInfo")) as {
    processInfo: { type: string; id: number }[];
  };
  const gpu = processInfo.find((p) => p.type === "GPU")!.id;
  for (const [place, [x, y]] of Object.entries(PLACES)) {
    if (only.length && !only.includes(place)) continue;
    await page.evaluate(
      ([x, y]) => {
        const w = window as any;
        w.__plazaPosition(x, y);
        w.__plaza.place({ x, y, vx: 0, vy: 0 });
      },
      [x, y] as const,
    );
    await page.waitForTimeout(3500);
    const asks = await census(page);
    const inView = await page.evaluate(() =>
      (window as any).__plaza.drawOrder(),
    );
    for (const without of WITHOUT) {
      await page.evaluate((n) => ((window as any).__without = n), without);
      await page.waitForTimeout(700);
      const drawn = () =>
        page.evaluate(
          () => (window as any).__plaza.health().frames.drawn[0] as number,
        );
      const f0 = await drawn(),
        c0 = cpuOf(gpu);
      await page.waitForTimeout(Number(process.env.MS ?? 3000));
      const c1 = cpuOf(gpu),
        frames = (await drawn()) - f0,
        gpuMs = Math.round((c1.all - c0.all) / frames),
        gpuMain = +((c1.main - c0.main) / frames).toFixed(1);
      const sum = (k: string) =>
        +Object.values(asks)
          .reduce((n, r) => n + (r[k] ?? 0), 0)
          .toFixed(1);
      const totals = Object.fromEntries(
        [
          "calls",
          "images",
          "mips",
          "mipPx",
          "px",
          "paths",
          "gradients",
          "words",
        ].map((k) => [k, sum(k)]),
      );
      console.log(
        `\n${place} ${without && `-${without}`} gpu ${gpuMs}, its main thread ${gpuMain}`,
        JSON.stringify(totals),
      );
      if (process.env.OUT)
        appendFileSync(
          process.env.OUT,
          JSON.stringify({
            time: TIME,
            graphics: GRAPHICS,
            place,
            without,
            gpuMs,
            gpuMain,
            frames,
            totals,
            asks,
            inView,
          }) + "\n",
        );
    }
    await page.evaluate(() => ((window as any).__without = ""));
  }
  await context.close();
});
