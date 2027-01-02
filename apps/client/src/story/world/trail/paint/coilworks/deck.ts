/**
 * The Conductor Ring's deck, where Coilworks' road ends (the comic's
 * is modeled: scripts/comic-blender/ring_deck): riveted plates up a steel stair, the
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
import { cutDeck, stepsOf, type CornerSteps } from "../corner-steps";
import { flagAt, type FlagCut } from "../courses";
import { planeAt } from "../trail-camera";
import type { TrailFrame } from "../trail-frame";
import type { Placement } from "../trail-placement";
import { wet } from "./cover";
import { COILWORKS_SHAPES } from "./shapes";
import type { Zone } from "./zones";

/** The deck's far and near edges, and how high it stands over the ground. */
const BACK = 454;
const FRONT = 700;
const HIGH = 46;
const BARRIER = 46;
/** The copper ring's radius, on the floor-plane's own scale. */
const RING = 0.2;

/** The deck's west corner, cut back for the steps from the road. */
const stepsAt = (z: Zone): CornerSteps => ({
  x: z.x0 - 62,
  deckX: z.x0 + 26,
  landing: 534,
  foot: z.y + 52,
  high: HIGH,
  n: 4,
});
/** Where the landing starts, and where the whole deck does. */
export const landingX = (z: Zone) => stepsAt(z).x;
export const deckX = (z: Zone) => stepsAt(z).deckX;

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

/** The steps up to the landing, of the comic's steel (frontStair): dark
 * risers under bright treads, each nosing a worn yellow line. */
function deckSteps(c: Ctx, steps: CornerSteps) {
  const { x, foot, landing } = steps,
    w = steps.deckX - x;
  const tread = mix(COIL.steel, COIL.steelLit, 0.3),
    riser = mix(COIL.steelDeep, COIL.night, 0.35),
    nosing = mix(COIL.hazard, COIL.steelLit, 0.25);
  stormShade(c, (g) => g.fillRect(x - 4, foot - 5, w + 8, 12), 6);
  for (const step of stepsOf(steps)) {
    slab(c, x, step.riser.y, w, step.riser.h, riser, { line: 1.3, foot: 0.1 });
    slab(c, x - 2, step.riser.y - 3, w + 2, 4, nosing, { line: 1.2 });
    const t = step.tread;
    if (!t) break;
    slab(c, x, t.y, w, t.h - 3, tread, { line: 1.3, brushed: "along" });
    stormShade(c, (g) => g.fillRect(x, t.y, w, 3.5), 2);
  }
  c.beginPath();
  c.rect(x, landing, w, foot - landing);
  ink(c, 1.7, 0.7);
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

/** The whole deck, from its steps to the trail's end. */
export function ringDeck(c: Ctx, frame: TrailFrame, z: Zone) {
  const x0 = deckX(z),
    end = frame.w,
    wide = end - x0;
  const steps = stepsAt(z),
    west = steps.x;
  const top = cutDeck(steps, BACK, FRONT, end);
  const front = FRONT + HIGH;
  stormShade(c, (g) => g.fillRect(x0 - 8, front - 6, wide + 20, 18), 7);
  trace(c, top);
  c.closePath();
  grain(
    c,
    { x: west, y: BACK, w: end - west, h: FRONT - BACK },
    1.3,
    (x, y) => [...plateAt(x, y), 255],
  );
  copperRing(c, z);
  // The deck's west edges, then the steps between them.
  const edge = { line: 1.6 };
  slab(c, west - 2, BACK, 5, steps.landing - BACK, COIL.steelLit, edge);
  slab(c, x0 - 2, steps.landing, 5, FRONT - steps.landing, COIL.steelLit, edge);
  deckSteps(c, steps);
  slab(c, x0, FRONT, wide + 8, HIGH, COIL.steelDeep, {
    line: 1.8,
    brushed: "along",
    foot: 0.4,
    round: 0.4,
  });
  hazardBand(c, x0, FRONT - 5, wide + 8, 11);
  stormShade(c, (g) => g.fillRect(west, BACK - 2, end - west, 12), 5);
  copperBarrier(c, west + 6, BACK + 2, end - west + 20, BARRIER, 11);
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
