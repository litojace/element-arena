/**
 * The Plaza by its wishing fountain, for the chapters that end at home (4,
 * 5, 7 and the finale): the painting (scenery/paint/plaza.ts) and the
 * fountain's water as props, so a panel says which jets play, how high, and
 * when they falter.
 */
import type { PictureProp } from "../comic-types";
import { FRAME } from "../scenery/vale-frame";
import type { Backdrop, Floor, FloorThing } from "./backdrop";
import { LOW_LEFT } from "./ground-lights";

/** The square (scenery/paint/plaza-view.ts): the houses stand at its end. */
const square = (...things: FloorThing[]): Floor => ({
  eye: 44,
  wall: 28,
  things: [
    { what: "the fountain", from: 1430, to: 2170, foot: 8.5 },
    ...things,
  ],
});
const GATE_FLOOR = square(
  { what: "the gate", from: 470, to: 560, foot: 13 },
  { what: "the gate", from: 838, to: 928, foot: 13 },
);

/** The Plaza from just inside its gate. */
const BY_THE_GATE = {
  far: [{ picture: "fountain-sky" }],
  mid: [
    { picture: "fountain-square" },
    { picture: "plaza-gate", box: { x: 440, y: 212, w: 620, h: 600 } },
  ],
} satisfies Backdrop["layers"];

export const PLAZA_BACKDROPS = {
  "plaza-fountain": {
    layers: {
      far: [{ picture: "fountain-sky" }],
      mid: [{ picture: "fountain-square" }],
    },
    ground: "painted",
    floor: square(),
    light: "dusk",
    shadows: LOW_LEFT,
  },
  /** Where the newcomer comes in; and the same, fading to a cream page. */
  "plaza-gate": {
    layers: BY_THE_GATE,
    ground: "painted",
    floor: GATE_FLOOR,
    light: "dusk",
    shadows: LOW_LEFT,
  },
  "plaza-gate-to-cream": {
    layers: {
      ...BY_THE_GATE,
      near: [{ picture: "cream", at: 200, over: 1500 }],
    },
    ground: "painted",
    floor: GATE_FLOOR,
    shadows: LOW_LEFT,
  },
  /** The evening after the finale: a pond by the houses, and a slide of ice
   *  from the roofs into it. */
  "plaza-that-evening": {
    layers: {
      far: [{ picture: "fountain-sky" }],
      mid: [
        { picture: "fountain-square" },
        { picture: "plaza-pond", box: { x: 2640, y: 640, w: 520, h: 150 } },
        {
          picture: "plaza-ice-slide",
          box: { x: 2530, y: 318, w: 490, h: 478 },
        },
      ],
    },
    ground: "painted",
    // (Round: its far rim is lower at the ends.)
    floor: square(
      { what: "the pond", from: 2700, to: 3040, foot: 13, top: 27 },
      { what: "the pond's end", from: 2600, to: 2700, foot: 15, top: 25.5 },
      { what: "the pond's end", from: 3040, to: 3140, foot: 15, top: 25.5 },
    ),
    light: "dusk",
    shadows: LOW_LEFT,
  },
} satisfies Record<string, Backdrop>;

/** A jet's water: its Keeper's colour (scenery/paint/plaza.ts), or plain. */
export type JetColour =
  | "amber"
  | "teal"
  | "violet"
  | "lilac"
  | "yellow"
  | "orange"
  | "spark"
  | "green"
  | "plain";

/** The pool's middle and the box its tiers stand in, in the painting's units. */
const POOL = { x: 1800, y: 692, rx: 332, ry: 54 } as const;
const TIERS = { foot: POOL.y + 52, h: 560 } as const;
/** The jet out of the top bowl springs here. */
const TOP_FOOT = TIERS.foot - 308;
/**
 * Where the ring's jets spring, in degrees round the pool (90 is nearest to
 * us): the first four in full view, the rest behind the bowls.
 */
const RING = [166, 115, 63, 12, 217, 250, 322] as const;
/** A jet's height, in the painting's units: those behind stand clear. */
const TALL = { near: 236, far: 300, top: 96 } as const;

const share = (y: number) => (100 * (FRAME.h - y)) / FRAME.h;
const across = (x: number) => (100 * x) / FRAME.w;

interface Water {
  /** The ring's jets, in RING's order. Fewer than seven: the rest are still. */
  jets: readonly JetColour[];
  /** The jet out of the top bowl; plain unless said. */
  top?: { colour: JetColour; height: number };
  /** How much of their height the ring's jets still reach; all of it unless said. */
  high?: number;
  /** Every jet dips at once here, ms from the panel's start. */
  dipAt?: number;
}

/** The fountain, running: its stone, falls and jets, far to near. */
export function fountain({ jets, top, high = 1, dipAt }: Water): PictureProp[] {
  const jet = (
    colour: JetColour,
    x: number,
    y: number,
    h: number,
    n: number,
  ): PictureProp => ({
    picture: `fountain-jet-${colour}`,
    layer: "mid",
    spot: { x: across(x), bottom: share(y), height: (100 * h) / FRAME.h },
    runs: { picture: "fountain-jet-glints", beat: n * 230, breathes: true },
    ...(dipAt === undefined ? {} : { motion: { kind: "dip", at: dipAt } }),
  });
  const ring = jets.map((colour, i) => {
    const a = (RING[i] * Math.PI) / 180,
      near = Math.sin(a) > 0;
    return {
      near,
      y: POOL.y + Math.sin(a) * POOL.ry * 0.84,
      prop: jet(
        colour,
        POOL.x + Math.cos(a) * POOL.rx * 0.86,
        POOL.y + Math.sin(a) * POOL.ry * 0.84 + 3,
        (near ? TALL.near : TALL.far) * high,
        i,
      ),
    };
  });
  ring.sort((a, b) => a.y - b.y);
  const box = {
    layer: "mid",
    spot: {
      x: across(POOL.x),
      bottom: share(TIERS.foot),
      height: (100 * TIERS.h) / FRAME.h,
    },
  } as const;
  return [
    ...ring.filter((j) => !j.near).map((j) => j.prop),
    { ...box, picture: "fountain-tiers" },
    jet(
      top?.colour ?? "plain",
      POOL.x,
      TOP_FOOT,
      (top?.height ?? TALL.top) * high,
      7,
    ),
    {
      ...box,
      picture: "fountain-falls-a",
      runs: { picture: "fountain-falls-b", beat: 0 },
      ...(dipAt === undefined ? {} : { motion: { kind: "falter", at: dipAt } }),
    },
    ...ring.filter((j) => j.near).map((j) => j.prop),
  ];
}
