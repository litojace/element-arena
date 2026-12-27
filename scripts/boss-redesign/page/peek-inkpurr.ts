// Inkpurr at a raid's end: sunk into its own pool up to the nose, ears out,
// too tired to climb back yet. Drawn from the pieces it is made of.
// (0, 0) is the floor under it.
import {
  blob,
  inside,
  wash,
  type Ctx,
} from "../../../apps/client/src/boss-redesign/kit/brush";
import { alpha, tone } from "../../../apps/client/src/boss-redesign/kit/color";
import { openEye } from "../../../apps/client/src/boss-redesign/kit/eye";
import type { Pt } from "../../../apps/client/src/boss-redesign/kit/view";
import { MEASURES } from "../../../apps/client/src/boss-redesign/inkpurr/design-a";
import { paintEar } from "../../../apps/client/src/boss-redesign/inkpurr/ear";
import {
  eyesAt,
  gemAt,
  paintGem,
} from "../../../apps/client/src/boss-redesign/inkpurr/face";
import {
  boundsOf,
  gloss,
  lightEdges,
  pour,
} from "../../../apps/client/src/boss-redesign/inkpurr/liquid";
import { paintMoon } from "../../../apps/client/src/boss-redesign/inkpurr/moon";
import {
  MOLTEN,
  type Materials,
} from "../../../apps/client/src/boss-redesign/inkpurr/palette";
import { INKPURR_LANTERN } from "../../../apps/client/src/boss-redesign/inkpurr-lantern/design";
import { paintBeaten } from "../../../apps/client/src/boss-redesign/inkpurr-lantern/melt";
import {
  WET,
  WET_GOLD,
} from "../../../apps/client/src/boss-redesign/inkpurr-lantern/palette";
import { bossRedesignOf } from "../../../apps/client/src/boss-redesign/registry";
import { paintPuddle } from "../../../apps/client/src/boss-redesign/inkpurr/puddle";
import { put } from "./put";

/** The pool against the puddle it floats over in a fight. */
const POOL = 2.1;
/** The head, out of the ink from the nose up. */
const HEAD: Pt[] = [
  { x: -76, y: 6 },
  { x: -73, y: -26 },
  { x: -50, y: -56 },
  { x: 0, y: -68 },
  { x: 50, y: -56 },
  { x: 73, y: -26 },
  { x: 76, y: 6 },
  { x: 40, y: 15 },
  { x: -40, y: 15 },
];
const EARS: [Pt, turn: number][] = [
  [{ x: -47, y: -50 }, -0.62],
  [{ x: 47, y: -50 }, 0.62],
];
/** How far up the head its face sits: the mouth is under the ink. */
const FACE_UP = 6;

/** Its eyes, a cat's, under heavy lids; the gem and the blush as ever. */
function sleepyFace(ctx: Ctx, m: Materials) {
  const { face } = MEASURES;
  for (const { x, y, inner } of eyesAt(face, 0)) {
    wash(
      ctx,
      x - inner * 11,
      y + 21,
      14,
      8,
      alpha(m.blush, 0.6),
      alpha(m.blush, 0),
    );
    openEye(
      ctx,
      {
        at: { x, y },
        w: 17,
        h: 14,
        out: inner === 1 ? -1 : 1,
        iris: 12.5,
        fine: 1.1,
        bare: true,
      },
      { lid: 0.46, tilt: -0.2, lit: true },
      {
        skin: m.ink,
        iris: m.gold,
        gleam: "#ffffff",
        dark: m.dark,
        sky: m.warm,
      },
    );
  }
  paintGem(ctx, gemAt(face, 0), 1, m);
}

/** As the design in use rests: the lantern cat slumps instead of sinking to its nose. */
export function paintPeekingCat(ctx: Ctx, pool: Materials) {
  if (bossRedesignOf("gloomshade")?.name === INKPURR_LANTERN.name)
    paintBeaten(ctx, pool === MOLTEN ? WET_GOLD : WET);
  else paintSunkenCat(ctx, pool);
}
function paintSunkenCat(ctx: Ctx, pool: Materials) {
  const { ear, tail, materials: m } = MEASURES,
    head = blob(HEAD),
    b = boundsOf(HEAD);
  put(ctx, { x: 0, y: 6 }, 0, POOL, () => paintPuddle(ctx, pool));
  // The tail's moon floats beside it.
  put(ctx, { x: 98, y: -2 }, 1.1, tail.moon * 0.86, () => paintMoon(ctx, m));
  for (const [at, turn] of EARS)
    put(ctx, at, turn, 0.92, () =>
      paintEar(ctx, 0, at.x > 0 ? "L" : "R", ear, m),
    );
  pour(ctx, head, b, m);
  lightEdges(ctx, head, b, m, 2.5);
  gloss(ctx, { x: -42, y: b.y0 + 22 }, 12, 5, -0.7, m);
  inside(ctx, head, () => {
    put(ctx, { x: 0, y: -FACE_UP }, 0, 0.92, () => {
      sleepyFace(ctx, m);
    });
    // It darkens into the pool it rises from.
    wash(ctx, 0, 16, 84, 15, alpha(m.dark, 0.7), alpha(m.dark, 0));
  });
  // The ink closes round it, a ring running out.
  for (const [rx, ry, strong] of [
    [80, 12, 0.95],
    [94, 17, 0.55],
  ]) {
    ctx.beginPath();
    ctx.ellipse(0, 8, rx, ry, 0, 0.1, Math.PI - 0.1);
    ctx.strokeStyle = alpha(pool.bright, strong);
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
}
