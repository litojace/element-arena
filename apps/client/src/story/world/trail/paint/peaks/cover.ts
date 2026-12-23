/**
 * What the Peaks' trail lies on: Hearthhollow's flags, the canyon's rippled
 * sand, the grove's earth under leaves, the packed ash of the High Steps;
 * the comic's materials (hearthhollow-parts.ts, sandstorm.ts,
 * hearthhollow-woodpile.ts, wish-wall.ts) seen from the trail's camera.
 */
import {
  clamp01,
  fbm,
  grain,
  hash01,
  hex,
  mix,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import {
  DUSK,
  PEAKS,
  aired,
} from "../../../../comic/scenery/paint/peaks-light";
import { HORIZON_Y, hazeAt, nearness } from "../trail-camera";
import { TRAIL_H } from "../trail-frame";
import { BACK_Y, coversAt, type Cover, type Zone } from "./zones";

/** The canyon court's sand (sandstorm.ts). */
export const SAND = hex("#c08d64");
export const DRIFT = hex("#d8bd99");

/** Fitted basalt flags in rows, bigger toward the eye, ash in the joints. */
function flagsAt(x: number, y: number): RGB {
  const deep = y - HORIZON_Y;
  const wander = (fbm(x / 60, y / 18, 31, 2) - 0.5) * 0.24;
  const rows = Math.log(deep) * 21 + wander;
  const row = Math.floor(rows),
    v = rows - row;
  // One width to a row: a flag's sides stand square to the road.
  const wide = 6 + 0.13 * Math.exp((row + 0.5) / 21);
  const run = x / wide + hash01(row, 32) * 7 + wander * 0.6;
  const cell = Math.floor(run);
  const joint = (n: number) => n + (hash01(n * 1.9, row + 33) - 0.5) * 0.44;
  const own =
    run < joint(cell) ? cell - 1 : run >= joint(cell + 1) ? cell + 1 : cell;
  const edge = Math.min(
    run - joint(own),
    joint(own + 1) - run,
    v * 0.6,
    (1 - v) * 0.6,
  );
  const ashy = clamp01((fbm(x / 90, y / 26, 35, 3) - 0.52) * 5);
  const k =
    0.1 +
    (hash01(own * 2.7, row * 1.3) - 0.5) * 0.34 +
    (fbm(x / 22, y / 7, 34, 4) - 0.5) * 0.5;
  const flag = aired(
    DUSK,
    mix(PEAKS.basaltLit, PEAKS.ash, 0.45 + ashy * 0.5),
    k,
  );
  const gap = 1 - clamp01((edge - 0.03) / 0.05);
  return mix(flag, aired(DUSK, PEAKS.ashShade, -0.24), gap * 0.85);
}

/** Sand in ripples, closer together the farther off, drifts paler. */
function sandAt(x: number, y: number): RGB {
  const z = 90 / (y - HORIZON_Y + 30);
  const warp = fbm(x / 110, y / 40, 911, 3) * 9;
  const wave = Math.sin(z * 260 + x * 0.012 + warp);
  const drift = clamp01((fbm(x / 170, y / 44, 912, 3) - 0.46) * 5);
  const k = 0.02 + wave * 0.13 + (fbm(x / 60, y / 15, 913, 4) - 0.5) * 0.36;
  return aired(DUSK, mix(SAND, DRIFT, drift * 0.6), k);
}

/** Packed ash, drifted in soft banks. */
function ashAt(x: number, y: number): RGB {
  const z = 0.35 + nearness(y);
  const n = fbm(x / 130, y / (16 * z), 822, 4);
  return aired(
    DUSK,
    mix(PEAKS.ash, PEAKS.basalt, 0.2),
    (n - 0.5) * 0.85 - 0.06,
  );
}

/** Warm earth under fallen leaves. */
function leavesAt(x: number, y: number): RGB {
  const z = 0.35 + nearness(y);
  const n = fbm(x / 64, y / (11 * z), 662, 4);
  const rust = clamp01((fbm(x / 120, y / (16 * z), 664, 3) - 0.46) * 3);
  const earth = mix(PEAKS.bark, PEAKS.ash, 0.45);
  return aired(
    DUSK,
    mix(earth, PEAKS.leaf, 0.12 + rust * 0.42),
    0.12 + (n - 0.5) * 0.6,
  );
}

const LAID: Readonly<Record<Cover, (x: number, y: number) => RGB>> = {
  flags: flagsAt,
  sand: sandAt,
  ash: ashAt,
  leaves: leavesAt,
};

/** The ground's colour at a point, whatever it is laid with there. */
export function groundAt(zones: readonly Zone[], x: number, y: number): RGB {
  const [[first, a], next] = coversAt(zones, x, y);
  let col = LAID[first](x, y);
  if (next) col = mix(col, LAID[next[0]](x, y), 1 - a);
  // The back of it lies in the shade of what stands there.
  const back = clamp01(1 - (y - BACK_Y) / 26) * 0.26;
  col = mix(col, DUSK.shade, back);
  col = mix(col, DUSK.haze, hazeAt(y) * 0.5);
  const grit = (valueNoise(x / 1.7, y / 1.4, 823) - 0.5) * 0.12;
  return mix(col, grit > 0 ? DUSK.sun : DUSK.shade, Math.abs(grit));
}

/** The ground from the foot of what rises behind it down, as far as `x1`. */
export function layGround(c: Ctx, zones: readonly Zone[], x1: number) {
  const rim: [number, number][] = [];
  for (let x = 0; x <= x1; x += 6)
    rim.push([x, BACK_Y + (fbm(x / 70, 4, 821, 3) - 0.5) * 18]);
  trace(c, [...rim, [x1, BACK_Y], [x1, TRAIL_H], [0, TRAIL_H]]);
  grain(
    c,
    { x: 0, y: BACK_Y - 12, w: x1, h: TRAIL_H - BACK_Y + 12 },
    1.5,
    (x, y) => [...groundAt(zones, x, y), 255],
  );
}
