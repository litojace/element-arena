/**
 * Echo Canyon from inside (chapter 1, before the run through it): red walls
 * crowding in from both sides, each farther pair paler, a floor of washed
 * sand and fallen stones, and at the far end, small in the gap, the
 * Coliseum's gate. One picture, `canyon-deep`.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  clamp01,
  fbm,
  grain,
  hash01,
  hazed,
  ink,
  mix,
  rng,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { coliseum } from "./vale-land";
import { bush, pebble, rock } from "./vale-props";
import { skyDome, wisps } from "./vale-sky";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
const MOUTH = W * 0.505;

/** Water-cut sandstone: long beds that sag and swell, cracked downward. */
function rockAt(x: number, y: number, seed: number, size: number): RGB {
  const sag = (fbm(x / (420 * size), seed, seed, 3) - 0.5) * 120 * size;
  const yy = y + sag;
  const bed = Math.floor(yy / (30 * size) + fbm(x / 260, yy / 90, seed, 2));
  let col = mix(
    VALE.rockMid,
    VALE.rockLit,
    clamp01(0.45 + (hash01(bed, seed) - 0.5) * 0.9),
  );
  if (hash01(bed, seed + 2) > 0.8) col = mix(col, VALE.rockBand, 0.55);
  const lip = ((((yy / (30 * size)) % 1) + 1) % 1) - 0.5;
  col = tone(col, lip * 0.16);
  // Folds where the water scooped it out, joints straight down.
  col = tone(
    col,
    (fbm(x / (90 * size), y / (300 * size), seed + 4, 3) - 0.5) * 0.7,
  );
  const joint =
    1 - Math.abs(2 * fbm(x / (54 * size), y / 640, seed + 5, 2) - 1);
  if (joint > 0.95) col = tone(col, -(joint - 0.95) * 6);
  return tone(col, (valueNoise(x / 2.2, y / 2.2, seed + 7) - 0.5) * 0.16);
}

interface Wall {
  /** Which side it comes from, and how near the middle its foot gets. */
  side: -1 | 1;
  gap: number;
  foot: number;
  seed: number;
  far: number;
}

/** A wall from the frame's side to `gap` off the middle, over the top. */
function wall(c: Ctx, { side, gap, foot, seed, far }: Wall) {
  const r = rng(seed);
  const size = 1.25 - far;
  const edge: [number, number][] = [];
  for (let y = -20; y <= foot; y += 34) {
    // It leans back as it rises, with ledges.
    const lean = (1 - y / foot) * (gap * 0.55 + 90 * size);
    const ledge = (hash01(Math.floor(y / (74 * size)), seed) - 0.5) * 66 * size;
    edge.push([MOUTH + side * (gap + lean + ledge + r() * 8), y]);
  }
  edge.push([MOUTH + side * (gap - 26 * size), foot]);
  const out = side < 0 ? -20 : W + 20;
  const shape = (): void =>
    trace(c, [[out, -20], ...edge, [out, foot + (H - foot) * 0.4]]);
  shape();
  grain(c, { x: 0, y: 0, w: W, h: H }, 2, (x, y) => {
    let col = rockAt(x, y, seed, size);
    // The low sun reaches only the east walls, and those not to the foot.
    const lit = side > 0 ? 0.16 - (y / foot) * 0.14 : -0.24;
    const turn = clamp01(1 - (side * (x - MOUTH) - gap) / (260 * size));
    col = tone(col, lit - turn * (side > 0 ? 0.1 : 0.02));
    col = mix(col, VALE.talus, clamp01((y / foot - 0.86) / 0.14) * 0.4);
    return [...hazed(col, far, VALE.haze), 255];
  });
  c.beginPath();
  edge.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  ink(c, 2.6 - far * 2, 0.8 - far * 0.6);
}

/** The dry stream bed they stand in, winding off between the walls. */
function floor(c: Ctx) {
  const top = HY + 28;
  c.beginPath();
  c.rect(0, top, W, H - top);
  grain(c, { x: 0, y: top, w: W, h: H - top }, 1.5, (x, y) => {
    const near = (y - top) / (H - top);
    let col = mix(VALE.road, VALE.rockBand, 0.35);
    col = tone(
      col,
      (fbm(x / (40 + 90 * near), y / (5 + 9 * near), 32, 3) - 0.5) * 0.36,
    );
    // Ripples the last flood left.
    col = tone(
      col,
      Math.sin(y / (2 + near * 7) + fbm(x / 170, y / 40, 33, 2) * 9) * 0.06,
    );
    col = tone(col, (valueNoise(x / 1.8, y / 1.8, 34) - 0.5) * 0.2);
    const side = clamp01(Math.abs(x - MOUTH) / (W * 0.3) - 0.55);
    col = tone(col, -side * 0.3 - (1 - near) * 0.04);
    return [...hazed(col, (1 - near) ** 3 * 0.45, VALE.haze), 255];
  });
}

function deep(c: Ctx) {
  skyDome(c);
  wisps(c);
  // The Coliseum's gate, waiting at the end of the gap.
  coliseum(c, MOUTH, { k: 1.15, far: 0.36, gate: "shut", dust: 0.7 });
  floor(c);
  wall(c, { side: 1, gap: 150, foot: HY + 34, seed: 15, far: 0.5 });
  wall(c, { side: -1, gap: 176, foot: HY + 44, seed: 22, far: 0.4 });
  wall(c, { side: 1, gap: 420, foot: HY + 74, seed: 36, far: 0.22 });
  wall(c, { side: -1, gap: 480, foot: HY + 88, seed: 47, far: 0.14 });
  wall(c, { side: 1, gap: 880, foot: HY + 150, seed: 58, far: 0.04 });
  wall(c, { side: -1, gap: 930, foot: HY + 164, seed: 63, far: 0 });
  const r = rng(64);
  // What has come down already: at the walls' feet, thinning to the middle.
  for (let i = 0; i < 46; i++) {
    const side = i % 2 ? 1 : -1,
      off = 0.13 + r() ** 1.6 * 0.24;
    const y = HY + 90 + r() * 200;
    rock(
      c,
      MOUTH + side * W * off,
      y,
      7 + ((y - HY) / 200) * (8 + r() * 26),
      70 + i,
    );
  }
  for (const [k, y, s, seed] of [
    [0.27, HY + 170, 26, 5],
    [0.745, HY + 158, 24, 6],
  ] as const)
    bush(c, W * k, y, s, seed, 0.05);
  for (let i = 0; i < 90; i++)
    pebble(
      c,
      W * (0.16 + r() * 0.68),
      H * (0.76 + r() * 0.23),
      2 + r() * 6,
      160 + i,
    );
}

export const CANYON_SET = {
  id: "canyon",
  pictures: {
    "canyon-deep": { w: W, h: H, opaque: true, scale: DEN_SCALE, paint: deep },
  },
} satisfies ScenerySet;
