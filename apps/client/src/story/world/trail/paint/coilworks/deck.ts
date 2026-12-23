/**
 * The Conductor Ring's deck, where Coilworks' road ends (story/comic/
 * scenery/paint/conductor-ring.ts): riveted plates up a steel ramp, the
 * copper ring let into them round the Keepers' stop, the copper barrier
 * with the storm past it, and the current leaping between its two coils.
 */
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  trace,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import {
  plate,
  slab,
  stormShade,
} from "../../../../comic/scenery/paint/coilworks-form";
import {
  copperBarrier,
  hazardBand,
} from "../../../../comic/scenery/paint/coilworks-machines";
import { COIL } from "../../../../comic/scenery/paint/coilworks-palette";
import { lightning } from "../../../../comic/scenery/paint/coilworks-sky";
import { circleOn } from "../../../../comic/scenery/paint/floor-plane";
import { flagAt, type FlagCut } from "../courses";
import { planeAt } from "../trail-camera";
import type { TrailFrame } from "../trail-frame";
import { roadHalf, type Placement } from "../trail-placement";
import { wet } from "./cover";
import { COILWORKS_SHAPES } from "./shapes";
import type { Zone } from "./zones";

/** The deck's far and near edges, and how high it stands over the ground. */
const BACK = 454;
const FRONT = 700;
const HIGH = 33;
const BARRIER = 46;
/** The copper ring's radius, on the floor-plane's own scale. */
const RING = 0.2;

/** Where the ramp up to it starts, and where the deck itself does. */
export const rampX = (z: Zone) => z.x0 - 66;
export const deckX = (z: Zone) => z.x0 + 22;

const PLATES: FlagCut = {
  rows: 7.5,
  wide: 0.62,
  least: 20,
  seed: 191,
  stray: 0,
};

/** The deck's plates: brushed along, dark seams, a polished middle. */
function plateAt(x: number, y: number): RGB {
  const { row, own, edge } = flagAt(x, y, PLATES);
  const k =
    0.06 +
    (hash01(own * 1.7, row * 2.3) - 0.5) * 0.16 +
    (fbm(x / 170, y / 5, 192, 3) - 0.5) * 0.4 +
    (fbm(x / 60, y / 20, 193, 3) - 0.5) * 0.3;
  const seam = 1 - clamp01((edge - 0.004) / 0.006);
  return mix(wet(mix(COIL.steel, COIL.night, 0.12), k), COIL.night, seam * 0.6);
}

/**
 * The ramp up from the road, as wide as it is and climbing east: a ridged
 * steel plate between two striped edges, its near side a wedge.
 */
function ramp(c: Ctx, z: Zone) {
  const [x0, x1] = [rampX(z), deckX(z)];
  const half = roadHalf(z.y) + 8,
    far = z.y + 8 - half,
    near = z.y + 8 + half;
  const rise = (x: number) => (HIGH * (x - x0)) / (x1 - x0);
  stormShade(c, (g) => g.fillRect(x0 + 16, near - 7, x1 - x0 - 10, 14), 6);
  plate(
    c,
    [
      [x0, near],
      [x1, near - HIGH],
      [x1, near + 2],
    ],
    COIL.steelDeep,
    { line: 1.7, foot: 0.4 },
  );
  plate(
    c,
    [
      [x0, far],
      [x1, far - HIGH],
      [x1, near - HIGH],
      [x0, near],
    ],
    COIL.steel,
    {
      line: 1.8,
      brushed: "along",
      foot: 0.1,
      round: 0.1,
      pattern: (p) => {
        for (let x = x0 + 9; x < x1; x += 9)
          for (const [dx, col, a] of [
            [0, COIL.night, 0.5],
            [1.8, COIL.steelLit, 0.6],
          ] as const) {
            p.beginPath();
            p.moveTo(x + dx, far - rise(x));
            p.lineTo(x + dx, near - rise(x));
            p.lineWidth = pen(2.6);
            p.strokeStyle = css(col, a);
            p.stroke();
          }
        for (const edge of [far, near - 6])
          for (let x = x0; x < x1; x += 12) {
            trace(p, [
              [x, edge - rise(x)],
              [x + 12, edge - rise(x + 12)],
              [x + 12, edge + 6 - rise(x + 12)],
              [x, edge + 6 - rise(x)],
            ]);
            const yellow = Math.round((x - x0) / 12) % 2 === 0;
            p.fillStyle = css(yellow ? COIL.hazard : COIL.night);
            p.fill();
          }
      },
    },
  );
}

/** The ring of copper in the floor: live, blue one side, yellow the other. */
function copperRing(c: Ctx, z: Zone) {
  const plane = planeAt(z.x, z.y);
  bloom(c, z.x - 170, z.y, 150, 52, COIL.west, 0.32);
  bloom(c, z.x + 170, z.y, 150, 52, COIL.east, 0.28);
  for (const [r, w, col, a] of [
    [RING, 12, COIL.copperDeep, 1],
    [RING, 6, COIL.copperLit, 1],
    [RING * 0.84, 3, COIL.copper, 0.8],
  ] as const) {
    trace(c, circleOn(plane, 0, 1, r));
    c.closePath();
    if (w > 6) ink(c, w + 3, 0.6);
    c.lineWidth = pen(w);
    c.strokeStyle = css(col, a);
    c.stroke();
  }
}

/** The whole deck, from its ramp to the trail's end. */
export function ringDeck(c: Ctx, frame: TrailFrame, z: Zone) {
  const x0 = deckX(z),
    wide = frame.w - x0;
  const front = FRONT + HIGH;
  stormShade(c, (g) => g.fillRect(x0 - 8, front - 6, wide + 20, 18), 7);
  c.beginPath();
  c.rect(x0, BACK, wide, FRONT - BACK);
  grain(c, { x: x0, y: BACK, w: wide, h: FRONT - BACK }, 1.3, (x, y) => [
    ...plateAt(x, y),
    255,
  ]);
  copperRing(c, z);
  // The deck's west edge, then the ramp up to it.
  slab(c, x0 - 2, BACK, 6, FRONT - BACK, COIL.steelLit, { line: 1.6 });
  ramp(c, z);
  slab(c, x0, FRONT, wide + 8, HIGH, COIL.steelDeep, {
    line: 1.8,
    brushed: "along",
    foot: 0.4,
    round: 0.4,
  });
  hazardBand(c, x0, FRONT - 5, wide + 8, 11);
  stormShade(c, (g) => g.fillRect(x0, BACK - 2, wide, 12), 5);
  copperBarrier(c, x0 + 6, BACK + 2, wide + 20, BARRIER, 11);
}

/** The current between the deck's two great coils, a colour from each. */
export function coilArcs(c: Ctx, placements: readonly Placement[]) {
  const coils = placements
    .filter((p) => p.kind === "ringCoil")
    .sort((a, b) => a.x - b.x);
  if (coils.length < 2) return;
  const tip = (p: Placement): [number, number] => [
    p.x,
    p.y - COILWORKS_SHAPES.ringCoil.h * p.k * 0.95,
  ];
  const [from, to] = [tip(coils[0]), tip(coils[1])];
  const meet: [number, number] = [
    (from[0] + to[0]) / 2,
    (from[1] + to[1]) / 2 - 12,
  ];
  bloom(c, ...meet, 90, 60, COIL.westCore, 0.35);
  lightning(c, 61, from, meet, { col: COIL.west, core: COIL.westCore, w: 3 });
  lightning(c, 67, to, meet, { col: COIL.east, core: COIL.eastCore, w: 3 });
}
