// His defeat: he slumps over the lantern, sinks to a mound with only his
// ears out, and is gone. In the pool stands what he stole, burning again,
// and his moon beside it. (0, 0) is the floor under him.
import { VIEWS, vec, type Vec } from "../kit/view";
import type { Ctx } from "../kit/brush";
import type { Expression } from "../inkpurr/face";
import type { Materials } from "../inkpurr/palette";
import { paintCrescent } from "./crescent";
import { paintEyes } from "./eyes";
import { ball, flow, limb, mirrored, type Field } from "./field";
import { paintLamp } from "./lamp";
import { paintField } from "./march";
import { paintMuzzle, paintWhiskers, whiskersAt } from "./muzzle";
import { paintPool, paintShine } from "./pool";
import { SIZE } from "./seat";
import { wetInk } from "./wet-ink";

interface Slump {
  body: Field;
  /** The lantern's light in him, and how much of it is left. */
  lamp: Vec;
  strong: number;
  moon: { x: number; y: number; turn: number };
  /** How far down his face has gone with his head. */
  face?: number;
}
/**
 * Both ears, laid out sideways as a cat's are when it has had enough: still
 * straight to a sharp tip. Folded over, they were a dog's.
 */
const ears = (root: Vec, tip: Vec): [Field, number][] => {
  const ear = limb(root, tip, 21, 1.6);
  return [
    [ear, 8],
    [mirrored(ear), 8],
  ];
};
const SLUMPS: Record<1 | 2, Slump> = {
  1: {
    body: flow([
      [ball(vec(0, 32, 0), vec(112, 40, 82)), 0.1],
      [ball(vec(0, 50, 6), vec(92, 38, 62)), 18],
      // His head, round as ever, sunk to his shoulders.
      [ball(vec(0, 96, 12), vec(78, 48, 54)), 9],
      ...ears(vec(52, 112, 4), vec(103, 150, -4)),
      [ball(vec(0, 72, 62), vec(22, 13, 11)), 14],
    ]),
    lamp: vec(0, 32, 48),
    strong: 0.55,
    moon: { x: -142, y: -46, turn: -1.3 },
    face: 72,
  },
  2: {
    body: flow([
      [ball(vec(0, 10, 0), vec(128, 26, 82)), 0.1],
      [ball(vec(2, 26, 8), vec(74, 38, 52)), 16],
      // The tips of his ears are the last to go.
      ...ears(vec(40, 40, 6), vec(74, 76, 0)),
    ]),
    lamp: vec(2, 26, 34),
    strong: 0.7,
    moon: { x: -118, y: -20, turn: -1.8 },
  },
};
const FRONT = VIEWS[0];

export function paintSlump(ctx: Ctx, step: 1 | 2, look: Expression = "closed") {
  const { body, lamp, strong, moon, face } = SLUMPS[step];
  ctx.save();
  ctx.scale(SIZE, SIZE);
  paintCrescent(ctx, moon, 26, moon.turn);
  paintField(ctx, body, FRONT, (hit) =>
    wetInk(hit, { at: lamp, core: 18, strong }, { body }),
  );
  if (face !== undefined) {
    ctx.translate(0, face);
    paintEyes(ctx, 0, look);
    paintMuzzle(ctx, 0, "flat");
    for (const side of [1, -1]) {
      const at = whiskersAt(0, side);
      if (!at) continue;
      ctx.save();
      ctx.translate(at.x, at.y);
      paintWhiskers(ctx, 0, side);
      ctx.restore();
    }
  }
  ctx.restore();
}
/** After the raid: slumped in his pool, one sly look left. */
export function paintBeaten(ctx: Ctx, m: Materials) {
  ctx.save();
  ctx.scale(1.6, 1.6);
  paintPool(ctx, m);
  ctx.restore();
  paintSlump(ctx, 1, "idle");
}
/** What is left: as wide as the pool has spread by then, so it covers it. */
export function paintLeft(ctx: Ctx, m: Materials) {
  ctx.save();
  ctx.scale(1.97, 1.97);
  paintPool(ctx, m);
  paintShine(ctx);
  ctx.restore();
  ctx.save();
  ctx.translate(-6, -26);
  ctx.rotate(-0.09);
  ctx.scale(SIZE, SIZE);
  paintLamp(ctx);
  ctx.restore();
  ctx.save();
  ctx.translate(66, 4);
  ctx.scale(SIZE, 0.72 * SIZE);
  paintCrescent(ctx, { x: 0, y: 0 }, 26, -2.2);
  ctx.restore();
}
