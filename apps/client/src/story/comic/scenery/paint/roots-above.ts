/**
 * The Roots' hall looked down on, for a comic's panel (docs/story-scenery.md;
 * the finale's panel 9): the painting the last three stages are fought on
 * (roots-court.ts), cut to the comic's frame with its light a little under
 * the middle. A pixel of it is as big as one of the hall's (roots-hall), so
 * whoever stands in both is as tall.
 *
 * `roots-ice-rail` is the low ring of ice Glacelle draws round the light, at
 * hoof height: a prop, under whoever stands in it.
 */
import { FRAME } from "../vale-frame";
import {
  bloom,
  css,
  hash01,
  ink,
  mix,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { light } from "./roots-court-place";
import { rootsWorld } from "./roots-court-world";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

/** How far down the frame the light stands (backdrops/roots.ts). */
const LIGHT_DOWN = 0.68;

const RAIL = { w: 900, h: 330, high: 26 } as const;
const ICE: RGB = [196, 232, 246];
const ICE_LIT: RGB = [246, 253, 255];
const ICE_DEEP: RGB = [104, 158, 198];

/** One block of the rail, between two angles of the ring. */
function iceBlock(c: Ctx, from: number, to: number, seed: number) {
  const mid = { x: RAIL.w / 2, y: RAIL.h / 2 + 8 };
  const at = (a: number, out: number, up: number) =>
    [
      mid.x + Math.cos(a) * (RAIL.w / 2 - 34 + out),
      mid.y + Math.sin(a) * (RAIL.h / 2 - 44 + out * 0.5) - up,
    ] as const;
  const high = RAIL.high * (0.8 + hash01(seed, 3) * 0.5);
  const a = from + 0.012,
    b = to - 0.012;
  const steps = [0, 0.5, 1].map((t) => a + (b - a) * t);
  const back = [...steps].reverse();
  // Its near face, then its top, which has the light.
  const near = Math.sin((a + b) / 2) > 0 ? 13 : -13;
  trace(c, [
    ...steps.map((s) => at(s, near, 0)),
    ...back.map((s) => at(s, near, high)),
  ]);
  c.fillStyle = css(mix(ICE_DEEP, ICE, 0.25 + hash01(seed, 5) * 0.4), 0.94);
  c.fill();
  ink(c, 2.4, 0.75);
  trace(c, [
    ...steps.map((s) => at(s, 13, high)),
    ...back.map((s) => at(s, -13, high)),
  ]);
  c.fillStyle = css(mix(ICE, ICE_LIT, 0.3 + hash01(seed, 7) * 0.6), 0.96);
  c.fill();
  ink(c, 2.4, 0.75);
}

function iceRail(c: Ctx) {
  const many = 26;
  bloom(
    c,
    RAIL.w / 2,
    RAIL.h / 2 + 12,
    RAIL.w * 0.49,
    RAIL.h * 0.45,
    ICE,
    0.16,
  );
  // The far side first: the near blocks stand before it.
  const turns = Array.from({ length: many }, (_, i) => i).sort(
    (p, q) =>
      Math.sin(((p + 0.5) / many) * Math.PI * 2) -
      Math.sin(((q + 0.5) / many) * Math.PI * 2),
  );
  for (const i of turns)
    iceBlock(
      c,
      (i / many) * Math.PI * 2,
      ((i + 1) / many) * Math.PI * 2,
      700 + i,
    );
}

export const ROOTS_ABOVE_SET = {
  id: "roots-above",
  pictures: {
    "roots-above": {
      ...FRAME,
      opaque: true,
      scale: DEN_SCALE,
      paint(c) {
        c.translate(FRAME.w / 2 - light.x, FRAME.h * LIGHT_DOWN - light.y);
        rootsWorld(c);
      },
    },
    "roots-ice-rail": {
      w: RAIL.w,
      h: RAIL.h,
      scale: DEN_SCALE,
      paint: iceRail,
    },
  },
} satisfies ScenerySet;
