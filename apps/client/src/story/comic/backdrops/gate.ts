/**
 * Before the Coliseum's great gate (scenery/paint/gate.ts): the wall with
 * its arch, and behind the arch the gate, shut or rising. All of it one
 * layer, so the gate never slips in its arch as the camera moves.
 *
 * The cast stands at 10 to 17: before the pillar, over the near stones of its
 * ring (which lies from 25 to 13) or beside it.
 */
import type { Backdrop, Floor, ScenePiece } from "./backdrop";
import { LOW_LEFT } from "./ground-lights";

/** (ARCH_BOX in scenery/paint/gate.ts.) */
const ARCH = { x: 1850, y: 54, w: 620, h: 600 };
const WALL: ScenePiece = { picture: "gate-wall" };
/** Hidden behind the wall over the arch, when it is up. */
const UP = 560;
/** The old stone that sings, in the ring before the gate. */
const PILLAR: ScenePiece = {
  picture: "square-pillar",
  box: { x: 1345, y: 283, w: 180, h: 456 },
};

/** The ground before the wall, seen head on (gate.ts, the painter). */
const FLOOR: Floor = {
  eye: 44,
  wall: 30,
  things: [
    { what: "the pillar", from: 1345, to: 1525, foot: 18 },
    { what: "the gate's step", from: 1850, to: 2470, foot: 28 },
    { what: "the mailbox", from: 2560, to: 2640, foot: 22.5 },
  ],
};

export const GATE_BACKDROPS = {
  "gate-shut": {
    layers: { mid: [{ picture: "gate-slab", box: ARCH }, WALL, PILLAR] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
  /** The gate rises: slow, heavy, all the way. */
  "gate-rising": {
    layers: {
      mid: [
        { picture: "gate-inside", box: ARCH },
        {
          picture: "gate-slab",
          box: { ...ARCH, y: ARCH.y - UP },
          slide: {
            from: { x: 0, y: (100 * UP) / 900 },
            at: 1300,
            ms: 2600,
            asLeg: true,
          },
        },
        WALL,
        PILLAR,
      ],
    },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
  "gate-open": {
    layers: { mid: [{ picture: "gate-inside", box: ARCH }, WALL, PILLAR] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
} satisfies Record<string, Backdrop>;
