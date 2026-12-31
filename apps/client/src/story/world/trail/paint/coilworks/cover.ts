/**
 * What Coilworks' trail lies on, wet and by night: the street's setts, the
 * depot roof's pavers, the yards' cinders, the works' steel plates; the
 * comic's materials (coilworks-street.ts, neon-roof.ts, coilworks-ground.ts,
 * coilworks-shed.ts) seen from the trail's camera.
 */
import {
  clamp01,
  fbm,
  hash01,
  mix,
  valueNoise,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { COIL } from "../../../../comic/scenery/paint/coilworks-palette";
import { NEON } from "../../../../comic/scenery/paint/neon-roof";
import { flagAt, type FlagCut } from "../courses";
import { hazeAt, nearness } from "../trail-camera";
import { laidAt } from "../zones";
import { BACK_Y, stormAt, type Cover, type Zone } from "./zones";

/** `col` with `k` of the sky's sheen on it (0..1), or of the night (< 0). */
export const wet = (col: RGB, k: number) =>
  mix(col, k > 0 ? COIL.steelLit : COIL.night, clamp01(Math.abs(k)));

/** Something laid in rows: its own shade, dark joints, long wet streaks. */
const laid =
  (col: RGB, cut: FlagCut, joint: number, streak: number) =>
  (x: number, y: number): RGB => {
    const { row, own, edge } = flagAt(x, y, cut);
    const z = 0.35 + nearness(y);
    const k =
      (hash01(own * 2.7, row * 1.3) - 0.5) * 0.2 +
      (fbm(x / (120 * z), y / (13 * z), cut.seed + 4, 3) - 0.48) * streak;
    const gap = 1 - clamp01((edge - joint) / (joint * 1.7));
    return mix(wet(col, k), COIL.night, gap * 0.6);
  };

/** Packed cinders, puddled light and dark. */
function cindersAt(x: number, y: number): RGB {
  const z = 0.35 + nearness(y);
  const n =
    fbm(x / (110 * z), y / (15 * z), 61, 4) * 0.7 +
    fbm(x / 9, y / 5, 62, 3) * 0.3;
  return wet(COIL.cinder, (n - 0.46) * 0.95);
}

const LAID: Readonly<Record<Cover, (x: number, y: number) => RGB>> = {
  setts: laid(
    COIL.street,
    { rows: 26, wide: 0.075, least: 5, seed: 171, stray: 0.6 },
    0.03,
    0.7,
  ),
  pavers: laid(
    NEON.floor,
    { rows: 13, wide: 0.21, least: 8, seed: 175, stray: 0.22 },
    0.018,
    0.6,
  ),
  plates: laid(
    mix(COIL.steel, COIL.night, 0.32),
    { rows: 7.5, wide: 0.4, least: 14, seed: 179, stray: 0 },
    0.005,
    0.55,
  ),
  cinders: cindersAt,
};

/** The ground's colour at a point, whatever it is laid with there. */
export function groundAt(zones: readonly Zone[], x: number, y: number): RGB {
  let col = laidAt(zones, x, y, (cover) => LAID[cover](x, y));
  // The back of it lies in the dark of what stands there.
  const back = clamp01(1 - (y - BACK_Y) / 34) * 0.42;
  col = mix(col, COIL.night, back);
  col = mix(col, COIL.haze, hazeAt(y) * 0.4);
  // The storm over it, in broad soft patches.
  const glow = clamp01(fbm(x / 210, y / 46, 63, 3) - 0.4) * 0.34;
  col = mix(col, stormAt(x, zones[zones.length - 1].x1), glow);
  const grit = (valueNoise(x / 1.7, y / 1.4, 823) - 0.5) * 0.12;
  return wet(col, grit);
}
