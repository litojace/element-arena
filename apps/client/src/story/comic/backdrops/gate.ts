/**
 * Before the Coliseum's great gate (scenery/paint/gate.ts): the wall with
 * its arch, and behind the arch the gate, shut or rising. All of it one
 * layer, so the gate never slips in its arch as the camera moves.
 *
 * Where to stand (backdrop.ts): Eye line about 44, seen head on. The wall's
 * foot and the gate's step 30 to 28, the mailbox's post 22, the pillar's
 * foot 18, in the middle of its ring of stones (25 to 13). The cast: 10
 * to 17, over the ring's near stones or beside it.
 */
import type { Backdrop, ScenePiece } from "./backdrop";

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

export const GATE_BACKDROPS = {
  "gate-shut": {
    layers: { mid: [{ picture: "gate-slab", box: ARCH }, WALL, PILLAR] },
    ground: "painted",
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
  },
  "gate-open": {
    layers: { mid: [{ picture: "gate-inside", box: ARCH }, WALL, PILLAR] },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
