// Cragmuff's world, shared by its attacks: heaved rock, thrown stone, dust,
// and the magma under the court that shows more with each chapter.
import { drawBand } from "../kit/band";
import {
  drawCracks,
  drawPlates,
  type CrackLook,
  type Fracture,
} from "../kit/court";
import {
  blend,
  clamp,
  easeOut,
  hash,
  overshoot,
  smooth,
  TAU,
} from "../kit/motion";
import type { Put, Stage } from "../kit/stage";
import { fillConvex, fillOval } from "../kit/plain";
import { flight, REST, type Throw } from "../kit/thrown";

/** Which of eight pictures leans this way. */
export const leaning = (angle: number) =>
  ((Math.round((angle / TAU) * 8) % 8) + 8) % 8;

/**
 * How the court's breaks look `age` seconds on: hot as they open, hotter with
 * each chapter, then cold and dark at once, since the danger is over.
 */
export function breakLook(chapter: number, alpha: number, age: number) {
  const cools = [0.24, 0.3, 0.36][chapter - 1],
    cold = smooth(age / cools);
  return {
    dark: 0x21130c,
    lip: 0xf0d6a4,
    heart:
      chapter === 3 && cold < 0.4 ? 0xffd05a : cold > 0.6 ? 0xc84a12 : 0xff942a,
    heat: [0.8, 0.95, 1][chapter - 1] * (1 - cold),
    alpha,
  } satisfies CrackLook;
}

export interface Heaved {
  x: number;
  y: number;
  /** The way it leans, outward from the blow. */
  angle: number;
  scale: number;
  /** When it comes up, and when it starts to sink back (s). */
  rises: number;
  sinks: number;
  seed: number;
}
/** Rings of rock about (x, y): `[radius, how many, size]` each. */
export function heavedRings(
  x: number,
  y: number,
  radius: number,
  rings: [number, number, number][],
  delay: number,
  holds: number,
  seed: number,
): Heaved[] {
  return rings.flatMap(([far, count, size], ring) =>
    Array.from({ length: count }, (_, i) => {
      const s = seed + ring * 101 + i * 17,
        angle = ((i + 0.5 * (ring % 2) + (hash(s) - 0.5) * 0.45) / count) * TAU,
        r = radius * (far + (hash(s + 1) - 0.5) * 0.09);
      return {
        x: x + Math.cos(angle) * r,
        y: y + Math.sin(angle) * r,
        angle,
        scale: size * (0.82 + 0.36 * hash(s + 2)),
        rises: ring * delay + hash(s + 3) * 0.025,
        sinks: holds + 0.3 * hash(s + 4) + (2 - ring) * 0.07,
        seed: s,
      };
    }),
  );
}
/** A standing pillar's block: half its width, and how far down it is drawn. */
const PILLAR = { half: 36, below: 100 };
/** Rock that would come up through a pillar still standing stays down. */
export const clearOfPillars = (
  rock: readonly Heaved[],
  pillars: readonly { x: number; y: number; broken?: boolean }[],
) =>
  rock.filter(
    (h) =>
      !pillars.some(
        (p) =>
          !p.broken &&
          Math.abs(h.x - p.x) < PILLAR.half + 34 * h.scale &&
          h.y > p.y - 30 &&
          h.y < p.y + PILLAR.below,
      ),
  );
/** How far a slab's picture reaches from its ground point, at its size 1 (px). */
const SLAB = { across: 58, up: 93, down: 55 };
/** Rock that would stand on another warning's circle, or hide its edge, stays
 * down: the next blow is what matters now. */
export const clearOfMarks = (
  rock: readonly Heaved[],
  marks: readonly { x: number; y: number; radius: number }[],
) =>
  rock.filter(
    ({ x, y, scale }) =>
      !marks.some((m) => {
        const dx = Math.max(0, Math.abs(m.x - x) - SLAB.across * scale),
          dy = Math.max(
            0,
            y - SLAB.up * scale - m.y,
            m.y - y - SLAB.down * scale,
          );
        return Math.hypot(dx, dy) < m.radius;
      }),
  );
/** The tint of rock whose heat has gone: dull, so it reads as harmless. */
export const COLD = 0xa39a98;
/** The tint of rock in the light of the seams beside it. */
const LIT = 0xffdca8;
/** A shadow under rock is soft to the eye with as many sides as this. */
const SHADOW_SIDES = 12;
/** The slab that leans as this piece does. */
export const slabOf = (h: Heaved) => `slab-${leaning(h.angle)}`;
/** One piece of heaved rock, up out of the floor and back into it. */
export function drawHeaved(
  stage: Stage,
  picture: string,
  h: Heaved,
  age: number,
  o: Put = {},
  /** How strong the light on its face is (0 to 1). */
  lit = 0,
) {
  const up = (age - h.rises) / 0.13,
    down = (age - h.sinks) / 0.42;
  if (up <= 0 || down >= 1) return;
  // Its shadow, away from the light.
  fillOval(
    stage.fx.floorSolid.fillStyle(
      0x1c0f08,
      0.34 * clamp(up) * (1 - smooth(down)),
    ),
    h.x + 9 * h.scale,
    h.y + 5,
    104 * h.scale,
    46 * h.scale,
    SHADOW_SIDES,
  );
  // It shivers before it gives way.
  const shake =
    down > -0.35 && down < 0.5 ? Math.sin(age * 70 + h.seed) * 1.6 : 0;
  stage.put(picture, h.x + shake, h.y, 0, {
    scale: h.scale,
    tall: Math.max(0.05, overshoot(up)) * (1 - 0.8 * smooth(down)),
    alpha: 1 - smooth((down - 0.45) / 0.55),
    tint: blend(
      blend(0xffffff, COLD, smooth((age - h.rises - 0.25) / 0.3)),
      LIT,
      0.8 * lit,
    ),
    ...o,
  });
}

/** Stones in the air, each over its shadow, then lying and fading. */
export function drawStones(
  stage: Stage,
  stones: readonly Throw[],
  age: number,
  life: number,
  size: number,
  o: Put = {},
) {
  if (age < 0 || age > life) return;
  const fade = smooth((life - age) / 0.35);
  for (const s of stones) {
    const at = flight(s, stage.calm ? REST : age),
      scale = size * (0.6 + 0.6 * hash(s.seed + 5));
    fillOval(
      stage.fx.floorSolid.fillStyle(0x2a1a10, 0.3 * fade),
      at.x + at.up * 0.25,
      at.y + 3 + at.up * 0.12,
      30 * scale,
      17 * scale,
      SHADOW_SIDES,
    );
    stage.put(`chunk-${s.seed % 6}`, at.x, at.y, at.up, {
      scale,
      turn: at.turn,
      alpha: fade,
      ...o,
    });
  }
}

/** A billow of dust `age` seconds old, rolling along `angle` as it thins. */
export function drawBillow(
  stage: Stage,
  x: number,
  y: number,
  angle: number,
  age: number,
  life: number,
  scale: number,
  seed: number,
  o: Put = {},
) {
  const u = age / life;
  if (stage.calm || u <= 0 || u >= 1) return;
  const far = easeOut(u) * 34 * scale;
  stage.put(
    `billow-${(seed % 2) * 5 + Math.min(4, Math.floor(u * 5))}`,
    x + Math.cos(angle) * far,
    y + Math.sin(angle) * far,
    u * 10 * scale,
    {
      scale: scale * (0.75 + 0.4 * easeOut(u)),
      alpha: 0.92 * smooth(u / 0.08) * smooth((1 - u) / 0.45),
      flip: hash(seed) > 0.5,
      ...o,
    },
  );
}
/** Light from under the floor as it breaks: up at once, then dying. */
export const breakLight = (age: number, life: number) =>
  smooth(age / 0.05) * (1 - clamp(age / life)) ** 2;

/** The court's floor, broken: its plates tipped, its cracks hot, then cold. */
export function drawBroken(
  stage: Stage,
  floor: Fracture,
  reach: number,
  alpha: number,
  age: number,
  light?: CrackLook["light"],
) {
  const g = stage.fx.floorSolid;
  drawPlates(g, floor.plates, reach, alpha);
  drawCracks(g, floor.cracks, reach, {
    ...breakLook(stage.chapter, alpha, age),
    light,
  });
}
/** Dust rolling out from all round a circle's edge. */
export function drawPuffs(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  count: number,
  age: number,
  scale: number,
  seed: number,
) {
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5 * hash(seed + i)) / count) * TAU;
    drawBillow(
      stage,
      x + Math.cos(a) * radius,
      y + Math.sin(a) * radius,
      a,
      age,
      0.95,
      scale * (0.8 + 0.35 * hash(seed + i * 3)),
      seed + i,
    );
  }
}
/** The blow running out through the floor as a ring of grit, to its edge. */
export function drawShock(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  age: number,
) {
  const u = age / 0.22;
  if (stage.calm || u >= 1) return;
  const r = radius * (0.25 + 0.72 * smooth(u * 1.6)),
    fade = 1 - smooth((u - 0.4) / 0.6);
  for (const [wide, alpha] of [
    [34, 0.22],
    [16, 0.4],
    [5, 0.75],
  ])
    drawBand(
      stage,
      x,
      y,
      r - wide / 2,
      wide * (1 - 0.5 * u),
      0xfff0cf,
      alpha * fade,
    );
}
/** The edge of what it hit, cut into the floor: a ring that breaks up. */
export function drawRim(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  age: number,
  pieces = 26,
) {
  const seen = smooth(age / 0.04) * smooth((0.9 - age) / 0.6);
  if (seen <= 0.01) return;
  const g = stage.fx.floorSolid.fillStyle(0x4a2f1c, 0.8 * seen);
  for (let i = 0; i < pieces; i++) {
    const a = ((i + 0.6 * hash(i)) / pieces) * TAU,
      span = (TAU / pieces) * (0.5 + 0.45 * hash(i + 9)) * (1 - 0.4 * age),
      wide = 5 + 5 * hash(i + 4);
    const at = (r: number, k: number) => ({
      x: x + Math.cos(a + k * span) * r,
      y: y + Math.sin(a + k * span) * r,
    });
    const shard = [
      at(radius, 0),
      at(radius, 1),
      at(radius - wide, 0.8),
      at(radius - wide * 0.7, 0.15),
    ];
    fillConvex(g, shard);
  }
}
