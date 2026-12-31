/**
 * Coilworks' road: worn setts through the town, paler pavers over the roof,
 * trodden cinders across the yards, steel plate in the works; a steel curb
 * along it wherever it is built.
 */
import {
  clamp01,
  css,
  fbm,
  hash01,
  ink,
  mix,
  valueNoise,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { COIL } from "../../../../comic/scenery/paint/coilworks-palette";
import { NEON } from "../../../../comic/scenery/paint/neon-roof";
import { settAt } from "../courses";
import type { RoadLook } from "../trail-road";
import { laidAt } from "../zones";
import { wet } from "./cover";
import type { Cover, Zone } from "./zones";

/** Polished down the middle by feet, and by rain. */
const polish = (s: number, x: number, y: number) =>
  clamp01(0.62 - Math.abs(s)) * 0.34 + (fbm(x / 70, y / 9, 54, 3) - 0.5) * 0.4;

/** The steel curb along a built road's edges, dark each side of it. */
function curbed(col: RGB, s: number): RGB {
  const from = Math.abs(s) - 0.82;
  const dark = clamp01(from / 0.05),
    steel = clamp01((from - 0.06) / 0.03) * clamp01((0.16 - from) / 0.05);
  return mix(
    mix(col, COIL.night, dark * 0.55),
    mix(COIL.steelLit, COIL.night, 0.24),
    steel,
  );
}
function settsAt(s: number, x: number, y: number): RGB {
  const { n, row, edge } = settAt(s, x);
  const own = (hash01(n, row + 53) - 0.5) * 0.22;
  const col = mix(COIL.street, COIL.streetLit, 0.55);
  const k = own + polish(s, x, y);
  return curbed(edge < 0.12 ? wet(col, -0.5) : wet(col, k), s);
}

/** Square slabs, two across. */
function slabsAt(base: RGB, long: number, s: number, x: number, y: number) {
  const row = s < 0 ? 0 : 1;
  const run = x / long + row * 0.5;
  const n = Math.floor(run);
  const edge = Math.min(
    (run - n) * long,
    (n + 1 - run) * long,
    30 * Math.abs(s),
  );
  const own = (hash01(n, row + 91) - 0.5) * 0.16;
  return curbed(
    edge < 1.4 ? wet(base, -0.42) : wet(base, own + polish(s, x, y)),
    s,
  );
}

function trackAt(s: number, x: number, y: number): RGB {
  let k = 0.16 + (fbm(x / 55, y / 12, 55, 3) - 0.5) * 0.4;
  k += (fbm(x / 9, y / 4, 56, 2) - 0.5) * 0.24;
  for (const rut of [-0.44, 0.44]) {
    const d = Math.abs(s - rut - (fbm(x / 240, rut, 57, 2) - 0.5) * 0.14);
    k -= clamp01(1 - d / 0.15) * 0.22;
  }
  k -= clamp01(Math.abs(s) - 0.74) * 0.9;
  return wet(mix(COIL.cinder, COIL.streetLit, 0.5), k);
}

const TRODDEN: Readonly<
  Record<Cover, (s: number, x: number, y: number) => RGB>
> = {
  setts: settsAt,
  pavers: (s, x, y) =>
    slabsAt(mix(NEON.floor, NEON.floorLit, 0.42), 46, s, x, y),
  plates: (s, x, y) => slabsAt(mix(COIL.steel, COIL.night, 0.06), 84, s, x, y),
  cinders: trackAt,
};

export const coilworksRoad = (zones: readonly Zone[]): RoadLook => ({
  base: COIL.streetLit,
  shade: COIL.night,
  wear: 4,
  at(s, x, y) {
    const col = laidAt(zones, x, y, (cover) => TRODDEN[cover](s, x, y));
    return wet(col, (valueNoise(x / 1.6, y / 1.6, 58) - 0.5) * 0.14);
  },
  litter(c, x, y, size, seed) {
    c.beginPath();
    c.ellipse(x, y, size, size * 0.6, hash01(seed, 3), 0, Math.PI * 2);
    c.fillStyle = css(mix(COIL.cinder, COIL.steelLit, hash01(seed, 4) * 0.3));
    c.fill();
    ink(c, 1.2, 0.4);
  },
});
