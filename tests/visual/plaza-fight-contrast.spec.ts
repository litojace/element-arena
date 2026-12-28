import { expect, test } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { browserKeepsCanvasesInMemory } from "./memory-canvases";

/*
 * The fishing close-up's play stays clear of its scenery
 * (docs/fishing-scene.md, "Clear to play"): the fish's shape under the
 * water, the line, and the fish out of it, against the painted pond, by day
 * and by night. The floors are what the scene before the painted one
 * measured (WCAG contrast, the mean over a sway), so new paint can't cost
 * the player anything.
 */
// It reads every measured frame back: slow from CI's emulated GPU.
test.use(browserKeepsCanvasesInMemory);

const PLAZA = fileURLToPath(
  new URL("../../apps/client/src/plaza/", import.meta.url),
);
const FLOORS = {
  day: { under: 1.68, line: 3.7, out: 1.9 },
  night: { under: 1.3, line: 7.6, out: 4.5 },
};

for (const [name, night] of [
  ["day", 0],
  ["night", 1],
] as const)
  test(`the fish and the line stand clear of the pond by ${name}`, async ({
    page,
  }) => {
    await page.goto("/");
    const got = await page.evaluate(
      async ({ dir, night }) => {
        const load = (p: string) => import(/* @vite-ignore */ `/@fs${dir}${p}`);
        const pictures = await load("fight/fight-pictures.ts");
        await pictures.fightPicturesReady();
        const water = await load("../water/water-pictures.ts");
        await water.waterPicturesReady();
        const { createFightView } = await load("plaza-fight-view.ts"),
          { createFishPose, mouthOf } = await load("fight/fish-pose.ts");
        const w = 844,
          h = 390,
          ratio = 2,
          view = createFightView(),
          cv = document.createElement("canvas");
        cv.width = w * ratio;
        cv.height = h * ratio;
        const g = cv.getContext("2d", { willReadFrequently: true })!;
        g.scale(ratio, ratio);
        const lin = (v: number) =>
            v / 255 <= 0.04045
              ? v / 255 / 12.92
              : ((v / 255 + 0.055) / 1.055) ** 2.4,
          contrast = (a: number, b: number) =>
            (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
          mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
        /** The mean contrast of the fish, and of the line, over a sway. */
        const measure = (rarity: string, thrash: boolean, progress: number) => {
          // Each is a fight of its own: no splash left from the last one, and
          // the same spray every run.
          view.reset();
          const pose = createFishPose();
          let spot: any;
          let roll = 1;
          Math.random = () => (roll = (roll * 16807) % 2147483647) / 2147483647;
          const fish: number[] = [],
            line: number[] = [];
          for (let i = 0; i < 8; i++) {
            const time = 10 + i * 0.61,
              scene = { w, h, ratio, time, night, low: false, calm: false },
              v = {
                rarity,
                thrash,
                progress,
                tension: 0.55,
                strain: 0,
                lo: 0.4,
                hi: 0.72,
                holding: true,
              };
            // Up to this moment in frames, so a leap or a turn is finished.
            // Only the last is measured, so only it is painted: 1,664 whole
            // frames took CI's runner over 90 s (26 Dec).
            for (let back = 12; back >= 0; back--) {
              const at = { ...scene, time: time - back * 0.05 };
              spot = pose.step(v, at, at.time, back === 12 ? 0 : 0.05);
              g.save();
              if (back > 0) {
                g.beginPath();
                g.rect(0, 0, 0, 0);
                g.clip();
              }
              view.draw(g, v, {
                ...at,
                k: 1,
                room: { gx: 36, gy0: 110, gy1: 300 },
              });
              g.restore();
            }
            const d = g.getImageData(0, 0, cv.width, cv.height).data,
              light = (x: number, y: number) => {
                const p =
                  (Math.round(y * ratio) * cv.width + Math.round(x * ratio)) *
                  4;
                return (
                  0.2126 * lin(d[p]) +
                  0.7152 * lin(d[p + 1]) +
                  0.0722 * lin(d[p + 2])
                );
              };
            const f = spot,
              body: number[] = [],
              round: number[] = [];
            for (let lx = -16; lx <= 28; lx += 4) {
              for (const ly of thrash ? [-6, 0, 6] : [3, 6, 8])
                body.push(light(f.x + lx * f.s, f.y + ly * f.s));
              for (const ly of [-48, -44, -40, 40, 44, 48])
                round.push(light(f.x + lx * f.s, f.y + ly * f.s));
            }
            fish.push(contrast(mean(body), mean(round)));
            if (thrash) continue;
            // The line, taut from the rod's tip (rod.ts) to the mouth.
            const tip = { x: w * 0.5665, y: h * 0.399 },
              mouth = mouthOf(f);
            for (const u of [0.25, 0.4, 0.5]) {
              const x = tip.x + (mouth.x - tip.x) * u,
                y = tip.y + (mouth.y - tip.y) * u,
                water: number[] = [];
              let top = 0;
              for (let ex = -4; ex <= 4; ex++)
                for (let ey = -4; ey <= 4; ey += 0.5)
                  top = Math.max(top, light(x + ex, y + ey));
              for (let q = 0; q < 24; q++) {
                const a = (q / 24) * Math.PI * 2;
                water.push(light(x + Math.cos(a) * 10, y + Math.sin(a) * 10));
              }
              water.sort((p, q) => p - q);
              line.push(contrast(top, water[12]));
            }
          }
          return { fish: mean(fish), line: mean(line) };
        };
        const under: Record<string, number> = {},
          lines: Record<string, number> = {},
          out: Record<string, number> = {};
        for (const rarity of ["common", "uncommon", "rare", "legendary"]) {
          for (const progress of [0.05, 0.3, 0.8]) {
            const m = measure(rarity, false, progress);
            under[`${rarity} at ${progress}`] = m.fish;
            lines[`${rarity} at ${progress}`] = m.line;
          }
          out[rarity] = measure(rarity, true, 0.5).fish;
        }
        return {
          // The painted pictures are what was measured, not the plain
          // colour laid under them for when they don't load.
          painted: !!pictures.fightPicture(`water-${night ? "night" : "day"}`),
          under,
          lines,
          out,
        };
      },
      { dir: PLAZA, night },
    );
    expect(got.painted).toBe(true);
    const floor = FLOORS[name];
    for (const [what, values, least] of [
      ["the fish under the water", got.under, floor.under],
      ["the line", got.lines, floor.line],
      ["the fish out of the water", got.out, floor.out],
    ] as const)
      for (const [which, value] of Object.entries(values))
        expect
          .soft(value, `${what} (${which}) by ${name}`)
          .toBeGreaterThan(least);
    console.log(name, JSON.stringify(got));
  });
