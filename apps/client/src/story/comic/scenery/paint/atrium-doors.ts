/**
 * The light in the Sun Atrium's bronze doors, close, in the full Glare
 * (chapter 5: Sir Gleam guards them; backdrops/atrium-doors.ts). It is
 * Prismell's own, from inside. The doors themselves are modeled in
 * scripts/comic-blender/atrium_doors.
 *
 * - `atrium-doors-shine`: the white in the gap and what it throws out over
 *   the step, on its own so it can breathe.
 */
import { DOORS_BOX } from "../atrium-doors-places";
import { bloom, type Ctx } from "./brush";
import { PROM } from "./promenade-palette";
import { type ScenerySet } from "./scene-picture";

const MIDDLE = 1800;
/** Two leaves, ajar. */
const DOOR = { top: 112, foot: 706, leaf: 262, gap: 30 } as const;

/**
 * The whole front, drawn at these sizes, stands this much further back: its
 * wall meets the marble at 28 percent, its plinths and pots end at 21, and
 * the open floor before them is the cast's.
 */
const BACK = 0.86;
const furtherBack = (c: Ctx, draw: (c: Ctx) => void) => {
  c.save();
  c.translate(MIDDLE * (1 - BACK), 0);
  c.scale(BACK, BACK);
  draw(c);
  c.restore();
};

/** The white in the gap, and what it throws over the doors and the step. */
function shine(c: Ctx) {
  const { x, y } = DOORS_BOX.shine;
  c.translate(-x, -y);
  furtherBack(c, (g) => {
    const mid = (DOOR.top + DOOR.foot) / 2;
    bloom(g, MIDDLE, mid, 150, 390, PROM.white, 0.9);
    bloom(g, MIDDLE, mid, 420, 440, PROM.glareHaze, 0.55);
    bloom(g, MIDDLE, DOOR.foot + 62, 430, 70, PROM.white, 0.75);
  });
}

export const ATRIUM_DOORS_SET = {
  id: "atrium-doors",
  pictures: {
    "atrium-doors-shine": {
      w: DOORS_BOX.shine.w,
      h: DOORS_BOX.shine.h,
      scale: 0.4,
      paint: shine,
    },
  },
} satisfies ScenerySet;
