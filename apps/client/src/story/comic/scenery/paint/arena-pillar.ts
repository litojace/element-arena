/**
 * The pillar Cragmuff holds the mountain still against (chapter 1, "Go
 * away"): whole up to its capital, cracked where the horns press. It stands off its picture's middle by as much as a bearing Cragmuff
 * (cast/cragmuff-rig.ts) reaches in front of itself, so a panel gives both
 * one spot and the horns meet the stone at every panel shape.
 */
import { ink, rng, type Ctx } from "./brush";
import type { ScenerySet } from "./scene-picture";
import { column } from "./stonework";

/** Ten px to a percent of the panel's height, at a spot 59 high. */
const PILLAR = { w: 1440, h: 590 } as const;
const SHAFT = { x: PILLAR.w / 2 + 344, foot: PILLAR.h - 30, r: 80 } as const;
/** Where the horns press, over its foot. */
const PRESSED = 260;

/** One crack from the horns into the stone, `up` radians from level. */
function crack(c: Ctx, seed: number, up: number, long: number) {
  const r = rng(seed);
  let x = SHAFT.x - SHAFT.r * 0.95,
    y = SHAFT.foot - PRESSED + (r() - 0.5) * 30;
  c.beginPath();
  c.moveTo(x, y);
  for (let gone = 0; gone < long; gone += 22) {
    const a = up + (r() - 0.5) * 1.1;
    x = Math.min(x + Math.cos(a) * 22, SHAFT.x + SHAFT.r * 0.8);
    y -= Math.sin(a) * 22;
    c.lineTo(x, y);
  }
  ink(c, 3, 0.85);
}

function pillar(c: Ctx) {
  column(c, { x: SHAFT.x, y: SHAFT.foot, h: 550, r: SHAFT.r, seed: 41 });
  crack(c, 5, 1.1, 230);
  crack(c, 9, 0.35, 120);
  crack(c, 12, -0.7, 110);
}

export const ARENA_PILLAR_SET = {
  id: "arena-pillar",
  pictures: { "arena-pillar": { ...PILLAR, paint: pillar } },
} satisfies ScenerySet;
