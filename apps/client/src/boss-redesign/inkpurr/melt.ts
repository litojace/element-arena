// Inkpurr's defeat, drawn as he goes: he slumps, sinks to a mound with only
// his ears out, and leaves a pool with his moon and his gem on it.
// (0, 0) is the floor under him.
import { inside, blob, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import type { Pt } from "../kit/view";
import { paintEyes, paintGem, paintMouth } from "./face";
import { paintEar } from "./limbs";
import { boundsOf, current, gloss, lightEdges, pour, swirl } from "./liquid";
import { paintMoon } from "./moon";
import type { Measures } from "./pieces";
import { paintPuddle } from "./puddle";

/** One of the two shapes he passes through. */
interface Slump {
  edge: Pt[];
  /** Each ear: its root, its turn, its size. */
  ears: [Pt, number, number][];
  moon: [Pt, number];
  /** His face, sunk with the head: its size, and how far up it sits. */
  face?: { size: number; up: number };
}
const SLUMPS: Record<1 | 2, Slump> = {
  1: {
    edge: [
      { x: -92, y: 2 },
      { x: -84, y: -34 },
      { x: -56, y: -70 },
      { x: -8, y: -83 },
      { x: 44, y: -74 },
      { x: 78, y: -42 },
      { x: 98, y: 0 },
      { x: 52, y: 10 },
      { x: -40, y: 11 },
    ],
    ears: [
      [{ x: -46, y: -66 }, -0.75, 0.86],
      [{ x: 44, y: -68 }, 0.75, 0.86],
    ],
    moon: [{ x: -86, y: -52 }, -0.7],
    face: { size: 0.8, up: 20 },
  },
  2: {
    edge: [
      { x: -110, y: 1 },
      { x: -94, y: -18 },
      { x: -48, y: -38 },
      { x: 0, y: -43 },
      { x: 52, y: -36 },
      { x: 96, y: -16 },
      { x: 114, y: 1 },
      { x: 56, y: 11 },
      { x: -56, y: 11 },
    ],
    ears: [
      [{ x: -48, y: -34 }, -1.0, 0.6],
      [{ x: 50, y: -33 }, 1.0, 0.6],
    ],
    moon: [{ x: -84, y: -18 }, -1.2],
  },
};
function put(ctx: Ctx, at: Pt, turn: number, size: number, paint: () => void) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(turn);
  ctx.scale(size, size);
  paint();
  ctx.restore();
}

export function paintSlump(ctx: Ctx, step: 1 | 2, d: Measures) {
  const { edge, ears, moon, face } = SLUMPS[step],
    m = d.materials,
    shape = blob(edge),
    b = boundsOf(edge),
    h = b.y1 - b.y0;
  put(ctx, moon[0], moon[1], d.tail.moon, () => paintMoon(ctx, m));
  for (const [at, turn, size] of ears)
    put(ctx, at, turn, size, () =>
      paintEar(ctx, { x: 0, y: -d.ear.tip.y }, d.ear.half, 1, m),
    );
  pour(ctx, shape, b, m);
  inside(ctx, shape, () => {
    wash(
      ctx,
      2,
      b.y1 - h * 0.2,
      78,
      h * 0.42,
      alpha(m.deepGlow, 0.6),
      alpha(m.deepGlow, 0),
    );
    const eye = { x: 2, y: b.y1 - h * 0.3 };
    current(ctx, swirl(eye, 82, h * 0.3, 3, -2.9, 0.8), 9, m);
    current(ctx, swirl(eye, 54, h * 0.18, 0.4, 3, 0.6), 7, m);
  });
  lightEdges(ctx, shape, b, m, 2.5);
  if (face === undefined) return;
  gloss(ctx, { x: -44, y: b.y0 + 24 }, 13, 5, -0.7, m);
  inside(ctx, shape, () =>
    put(ctx, { x: 2, y: -face.up }, 0, face.size, () => {
      paintEyes(ctx, d.face, 0, "closed", m);
      paintMouth(ctx, d.face, 0, "flat", m);
    }),
  );
}
/** What is left of him. */
export function paintPool(ctx: Ctx, d: Measures) {
  const m = d.materials;
  ctx.save();
  // The size the puddle has spread to by then, at its widest: it covers it.
  ctx.scale(2.42, 2.42);
  paintPuddle(ctx, m);
  ctx.restore();
  put(ctx, { x: 46, y: 4 }, 1.2, 1.1, () => paintMoon(ctx, m));
  put(ctx, { x: -34, y: 7 }, -1.1, 1.15, () =>
    paintGem(ctx, { x: 0, y: 0 }, 1, m),
  );
}
