/**
 * The Conductor Ring's own wall over the yards (the comic's is modeled:
 * scripts/comic-blender/ring_climb): two plated terraces with the copper barrier
 * and its coils over them, the yard's gate shut in it, and the great stair
 * up it with every flight's lamps alight.
 */
import {
  bloom,
  css,
  ink,
  mix,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  slab,
  stormShade,
} from "../../../../comic/scenery/paint/coilworks-form";
import {
  copperBarrier,
  hazardBand,
  standingCoil,
} from "../../../../comic/scenery/paint/coilworks-machines";
import { COIL } from "../../../../comic/scenery/paint/coilworks-palette";
import {
  FLIGHTS,
  darkStair,
  flightLight,
  pointOf,
  type StairView,
} from "../../../../comic/scenery/paint/ring-stair";
import { drawComic } from "../comic-prop";
import { BACK_Y, type Zone } from "./zones";

/** Where each terrace's face begins and ends, down the picture. */
const TOP = 346;
const LEDGE = 398;
const FOOT = BACK_Y + 12;
/** How far in from the wall's west end the upper terrace starts. */
const SET_BACK = 74;

/** The wall runs from before the gate to where the Ring's deck begins. */
const runOf = (gate: Zone, stair: Zone) =>
  ({ x0: gate.x0 - 34, x1: stair.x1 - 54 }) as const;

/** One terrace's plated face: seams, rivets, a pale steel lip. */
function face(c: Ctx, x0: number, x1: number, y0: number, y1: number) {
  slab(c, x0, y0, x1 - x0, y1 - y0, mix(COIL.steelDeep, COIL.steel, 0.42), {
    line: 1.8,
    grain: 0.7,
    cell: 1.5,
    brushed: "upright",
    foot: 0.45,
    round: 0.35,
    pattern: (p) => {
      for (let x = x0 + 40; x < x1; x += 40) {
        p.beginPath();
        p.moveTo(x, y0);
        p.lineTo(x, y1);
        ink(p, 1.5, 0.5);
        for (let y = y0 + 10; y < y1 - 3; y += 9) {
          p.beginPath();
          p.arc(x + 4, y, 0.9, 0, Math.PI * 2);
          p.fillStyle = css(COIL.steelLit, 0.6);
          p.fill();
        }
      }
    },
  });
  slab(c, x0 - 3, y0 - 3, x1 - x0 + 6, 6, COIL.steelLit, {
    line: 1.6,
    brushed: "along",
    foot: 0.4,
    round: 0.6,
  });
}

/** The wall, its barrier and its coils, and its shade along the ground. */
export function ringWall(c: Ctx, gate: Zone, stair: Zone) {
  const { x0, x1 } = runOf(gate, stair);
  stormShade(c, (g) => g.fillRect(x0 + 4, FOOT - 6, x1 - x0 + 4, 18), 7);
  const upper = x0 + SET_BACK;
  for (const [x, seed] of [
    [gate.x - 130, 4],
    [gate.x + 132, 9],
    [stair.x - 196, 14],
    [stair.x + 188, 5],
  ] as const)
    standingCoil(c, x, TOP - 8, 0.4, seed);
  // The barrier, open where the stair comes up.
  const open = STAIR.wide * 0.44;
  copperBarrier(c, upper, TOP + 1, stair.x - open - upper, 20, 17);
  copperBarrier(c, stair.x + open, TOP + 1, x1 - stair.x - open, 20, 4);
  face(c, upper, x1, TOP, LEDGE + 4);
  face(c, x0, x1, LEDGE, FOOT);
  // Small working lamps along the ledge.
  for (let x = upper + 26; x < x1 - 20; x += 118) {
    if (Math.abs(x - stair.x) < 160 || Math.abs(x - gate.x) < 76) continue;
    slab(c, x - 4, TOP + 16, 8, 4, COIL.iron, { line: 1.3, r: 1 });
    c.beginPath();
    c.arc(x, TOP + 23, 2.8, 0, Math.PI * 2);
    c.fillStyle = css(COIL.glassCore);
    c.fill();
    ink(c, 1.2);
    bloom(c, x, TOP + 32, 34, 26, COIL.glassLit, 0.4);
  }
  hazardBand(c, x0, FOOT - 7, x1 - x0, 8);
  yardDoor(c, gate.x);
}

/** The yard's gate in the wall: two steel leaves, shut, in a striped frame. */
function yardDoor(c: Ctx, x: number) {
  const half = 56,
    top = 374;
  slab(c, x - half - 9, top - 9, half * 2 + 18, FOOT - top + 9, COIL.iron, {
    line: 2,
    foot: 0.4,
  });
  hazardBand(c, x - half - 9, top - 10, half * 2 + 18, 9);
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? x - half : x + 1;
    slab(c, x0, top, half - 1, FOOT - top, COIL.steel, {
      line: 1.8,
      brushed: "upright",
      foot: 0.6,
      pattern: (p) => {
        for (const t of [0.3, 0.66]) {
          p.beginPath();
          p.rect(
            x0 + 7,
            top + (FOOT - top) * (t - 0.22),
            half - 15,
            (FOOT - top) * 0.28,
          );
          ink(p, 1.5, 0.5);
        }
      },
    });
    slab(c, x + side * 7 - 2, top + 38, 4, 14, COIL.copper, {
      line: 1.3,
      r: 2,
    });
  }
  // Its one lamp, over the lintel.
  bloom(c, x, top - 14, 40, 26, COIL.east, 0.35);
  c.beginPath();
  c.arc(x, top - 14, 3.6, 0, Math.PI * 2);
  c.fillStyle = css(COIL.eastCore);
  c.fill();
  ink(c, 1.4);
}

/**
 * The great stair from far enough back that its foot stands on the road's
 * ground and its head at the barrier; its size in the comic's own units.
 */
const VIEW: StairView = { x: 1800, eye: 1.55, f: 4170, from: 30 };
const STAIR = { half: 600, wide: 264, foot: 498 } as const;

/** The stair up the wall, every lamp on it alight. */
export function greatStair(c: Ctx, stair: Zone) {
  const [, foot] = pointOf(VIEW)(0, 0, 0);
  const [, top] = pointOf(VIEW)(0, 5.5, 7.92);
  const x = stair.x;
  // The dark of the cut it lies in, each side of it.
  stormShade(
    c,
    (g) => g.fillRect(x - STAIR.wide * 0.5, TOP + 6, STAIR.wide, 110),
    9,
  );
  drawComic(
    c,
    {
      box: {
        x: VIEW.x - STAIR.half,
        y: top,
        w: STAIR.half * 2,
        h: foot + 14 - top,
      },
      pad: 240,
      paint: (own) => {
        darkStair(own, VIEW);
        FLIGHTS.forEach((_, i) => flightLight(own, VIEW, i));
      },
    },
    { x, y: STAIR.foot, k: 1, seed: 0, haze: 0.03, flip: false },
    STAIR.wide,
    COIL.haze,
  );
  bloom(c, x, STAIR.foot + 12, 180, 22, COIL.glassLit, 0.24);
}
