// A walk through the Plaza, recorded from the page's screencast frames at
// the time each was shown (LOOK=clip; playwright.config.ts here says how to
// run it). Writes frames/NNNNN.jpg and frames.txt, an ffmpeg concat list
// with each frame's true duration, into LOOK_OUT/clip:
//
//   ffmpeg -f concat -safe 0 -i frames.txt -vsync vfr -pix_fmt yuv420p clip.mp4
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { openPlaza } from "../../tests/visual/helpers";

const OUT = (process.env.LOOK_OUT ?? "test-results/plaza-look/shots") + "/clip";
const SETS = process.env.LOOK?.split(",") ?? [];

/** The walk: which keys are held, and for how long (ms). */
const WALK: [string[], number][] = [
  [["w"], 2200],
  [["a"], 2600],
  [["w", "a"], 1200],
  [["d"], 3200],
  [["s", "d"], 1400],
];

test("plaza clip", async ({ browser }) => {
  test.skip(!SETS.includes("clip"));
  const ctx = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
  });
  const page = await ctx.newPage();
  await openPlaza(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__plazaPosition(1350, 1120);
    w.__plaza.place({ x: 1350, y: 1120, vx: 0, vy: 0 });
  });
  await page.waitForTimeout(1500);
  mkdirSync(`${OUT}/frames`, { recursive: true });
  const cdp = await ctx.newCDPSession(page);
  const frames: { t: number; file: string }[] = [];
  cdp.on("Page.screencastFrame", async (f) => {
    const file = `frames/${String(frames.length).padStart(5, "0")}.jpg`;
    frames.push({ t: f.metadata.timestamp ?? Date.now() / 1000, file });
    writeFileSync(`${OUT}/${file}`, Buffer.from(f.data, "base64"));
    await cdp
      .send("Page.screencastFrameAck", { sessionId: f.sessionId })
      .catch(() => {});
  });
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 88,
    maxWidth: 1688,
    maxHeight: 780,
    everyNthFrame: 1,
  });
  const layer = page.locator(".plaza-layer");
  await layer.focus().catch(() => {});
  for (const [keys, ms] of WALK) {
    for (const k of keys) await page.keyboard.down(k);
    await page.waitForTimeout(ms);
    for (const k of keys) await page.keyboard.up(k);
  }
  await page.waitForTimeout(300);
  await cdp.send("Page.stopScreencast");
  // Each frame lasts until the next one came.
  const lines = frames.map((f, i) => {
    const next = frames[i + 1]?.t ?? f.t + 1 / 30;
    return `file '${f.file}'\nduration ${Math.max(0.001, next - f.t).toFixed(4)}`;
  });
  lines.push(`file '${frames[frames.length - 1].file}'`);
  writeFileSync(`${OUT}/frames.txt`, lines.join("\n") + "\n");
  writeFileSync(
    `${OUT}/times.json`,
    JSON.stringify(frames.map((f) => f.t - frames[0].t)),
  );
  await ctx.close();
});
