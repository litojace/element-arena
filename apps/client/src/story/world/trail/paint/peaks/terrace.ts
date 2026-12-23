/**
 * The Sky Terrace, where the Peaks' road ends (story/comic/scenery/paint/
 * sky-terrace.ts): a deck of dressed basalt up four broad steps, the ritual
 * circle round the Keeper's stop, its bronze band, and the parapet with the
 * sky and the lava field past it. Everything on it is cold.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hex,
  ink,
  mix,
  pen,
  trace,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { circleOn, onFloor } from "../../../../comic/scenery/paint/floor-plane";
import { blocksAt } from "../../../../comic/scenery/paint/peaks-houses";
import {
  DUSK,
  PEAKS,
  aired,
  peaksShade,
} from "../../../../comic/scenery/paint/peaks-light";
import { brazier } from "../../../../comic/scenery/paint/peaks-terrace";
import {
  roundJoints,
  stoneAt,
  type RoundFloor,
} from "../../../../comic/scenery/paint/round-floor";
import type { TrailFrame } from "../trail-frame";
import type { Placement } from "../trail-placement";
import { planeAt } from "../trail-camera";
import type { Zone } from "./zones";

const BRONZE: RGB = hex("#b98a4e");
/** The deck's far and near edges, and how high it stands over the ground. */
const BACK = 452;
const FRONT = 700;
const HIGH = 40;
const STEPS = 4;
const STEP_W = 16;
/** The parapet, from its foot at the deck's far edge up. */
const PARAPET = 27;
const PIER_GAP = 262;

const R = 0.17;
const CIRCLE: RoundFloor = {
  rings: [0, 0.22, 0.42, 0.62, 0.81, 1].map((k) => k * R),
  stones: [1, 8, 14, 20, 30],
  turn: 0.031,
};
const BAND = R * 0.86;

/** Where the steps up to it start, and where the deck itself does. */
export const stepsX = (z: Zone) => z.x0 - 44;
const deckX = (z: Zone) => stepsX(z) + STEPS * STEP_W;

/** The deck's stone at (x, y): courses of long slabs, or the circle's. */
function slabAt(z: Zone, x: number, y: number): RGB {
  const { gx, gz } = onFloor(planeAt(z.x, z.y), x, y);
  const laid = stoneAt(CIRCLE, gx, gz);
  let id: number,
    k = 0.06;
  if (laid) {
    id = 100 + laid.ring * 40 + laid.stone;
  } else {
    const rows = Math.log(y - BACK + 60) * 7.5;
    const row = Math.floor(rows),
      v = rows - row;
    const wide = 34 + 0.2 * Math.exp((row + 0.5) / 7.5);
    const run = x / wide + hash01(row, 72) * 9;
    const n = Math.floor(run);
    id = row * 57 + n;
    if (Math.min(v, 1 - v) < 0.045 || Math.min(run - n, n + 1 - run) < 0.016)
      k -= 0.42;
  }
  const own = hash01(id, 73);
  k += (own - 0.5) * 0.32 + (fbm(x / 24, y / 8, 74, 4) - 0.5) * 0.6;
  const ash = clamp01((fbm(x / 110, y / 30, 76, 3) - 0.5) * 3.4) * 0.5;
  const col = mix(PEAKS.basaltLit, PEAKS.ash, ash + own * 0.14);
  return aired(DUSK, col, k);
}

/** Dressed blocks on an upright face. */
const blocks = (
  c: Ctx,
  box: { x: number; y: number; w: number; h: number },
  block: number,
  seed: number,
  k: number,
) => {
  c.beginPath();
  c.rect(box.x, box.y, box.w, box.h);
  grain(c, box, 1.3, (x, y) => [
    ...blocksAt(x, y, block, seed, k - ((y - box.y) / box.h) * 0.24, DUSK, 0),
    255,
  ]);
  c.beginPath();
  c.rect(box.x, box.y, box.w, box.h);
  ink(c, 1.5, 0.7);
};

/** The steps up from the road, seen from beside: each a tread and its end. */
function sideSteps(c: Ctx, z: Zone) {
  const from = stepsX(z);
  for (let i = 1; i <= STEPS; i++) {
    const up = (HIGH * i) / STEPS,
      x = from + (i - 1) * STEP_W;
    const top = BACK + HIGH - up,
      foot = FRONT + HIGH - up;
    c.beginPath();
    c.rect(x, top, STEP_W, foot - top);
    grain(c, { x, y: top, w: STEP_W, h: foot - top }, 1.3, (px, py) => {
      // Its west edge catches the last sun.
      const lit = clamp01(1 - (px - x) / 5) * 0.4;
      const worn = Math.exp(-(((py + up - z.y - 6) / 46) ** 2)) * 0.2;
      const n = fbm(px / 9, py / 22, 91 + i, 4);
      return [
        ...aired(
          DUSK,
          mix(PEAKS.stone, PEAKS.ash, 0.5),
          0.02 + lit + worn + (n - 0.5) * 0.5,
        ),
        255,
      ];
    });
    c.beginPath();
    c.rect(x, top, STEP_W, foot - top);
    ink(c, 1.5, 0.65);
    blocks(c, { x, y: foot, w: STEP_W, h: up }, 13, 92, -0.12);
  }
}

function parapet(c: Ctx, z: Zone, end: number) {
  const x0 = deckX(z),
    top = BACK - PARAPET;
  blocks(c, { x: x0, y: top, w: end - x0 + 8, h: PARAPET }, 12, 721, 0);
  c.beginPath();
  c.roundRect(x0 - 3, top - 5, end - x0 + 14, 8, 2);
  c.fillStyle = css(aired(DUSK, PEAKS.ashLit, 0));
  c.fill();
  ink(c, 1.5, 0.75);
  peaksShade(c, (g) => g.fillRect(x0, BACK - 2, end - x0, 9), 0.5, 4);
  for (let x = z.x + PIER_GAP * 1.04, i = 0; x < end - 40; x += PIER_GAP, i++)
    brazier(c, x, BACK + 3, PARAPET * 3.3, 731 + i, DUSK, 0.03);
}

/** A ring set in the floor round a brazier: the mark the fight lights. */
function mark(c: Ctx, z: Zone, p: Placement) {
  const plane = planeAt(z.x, z.y);
  const { gx, gz } = onFloor(plane, p.x, p.y - 4);
  for (const [k, w, a] of [
    [0.052, 2.6, 0.9],
    [0.043, 1.3, 0.7],
  ] as const) {
    trace(c, circleOn(plane, gx, gz, k));
    if (w > 2) {
      c.fillStyle = css(aired(DUSK, PEAKS.glass, -0.2), 0.36);
      c.fill();
      ink(c, 3.6, 0.5);
    }
    c.lineWidth = pen(w);
    c.strokeStyle = css(aired(DUSK, PEAKS.glassLit, 0.3), a);
    c.stroke();
  }
}

/** The circle's bronze band, let into its stones, worn duller in places. */
function bronzeBand(c: Ctx, z: Zone) {
  const band = circleOn(planeAt(z.x, z.y), 0, 1, BAND);
  trace(c, band);
  c.closePath();
  ink(c, 5.4, 0.55);
  c.lineWidth = pen(3.6);
  c.strokeStyle = css(aired(DUSK, BRONZE, 0.02));
  c.stroke();
  // Its lit edge, toward the west.
  c.save();
  c.setLineDash([26, 15, 40, 22]);
  c.lineWidth = pen(1.3);
  c.strokeStyle = css(aired(DUSK, BRONZE, 0.5), 0.8);
  c.stroke();
  c.restore();
}

/** The whole deck, from its steps to the trail's end. */
export function skyTerrace(
  c: Ctx,
  frame: TrailFrame,
  z: Zone,
  placements: readonly Placement[],
) {
  const x0 = deckX(z),
    end = frame.w;
  const front = FRONT + HIGH;
  peaksShade(
    c,
    (g) => g.fillRect(stepsX(z) + 14, front - 6, end - stepsX(z), 18),
    0.55,
    6,
  );
  sideSteps(c, z);
  c.beginPath();
  c.rect(x0, BACK, end - x0, FRONT - BACK);
  grain(c, { x: x0, y: BACK, w: end - x0, h: FRONT - BACK }, 1.3, (x, y) => [
    ...slabAt(z, x, y),
    255,
  ]);
  roundJoints(c, planeAt(z.x, z.y), CIRCLE);
  bronzeBand(c, z);
  blocks(c, { x: x0, y: FRONT, w: end - x0 + 8, h: HIGH }, 17, 93, -0.04);
  // The deck's lip, one long course, worn pale.
  c.beginPath();
  c.rect(x0, FRONT - 4, end - x0 + 8, 8);
  c.fillStyle = css(aired(DUSK, PEAKS.ashLit, -0.04));
  c.fill();
  ink(c, 1.5, 0.7);
  parapet(c, z, end);
  for (const p of placements) if (p.kind === "terraceBrazier") mark(c, z, p);
}
