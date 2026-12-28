// In the harness page: Lumiwick's own eyes for its poster, half under their
// lids and all the way round to its marshmallow. Its rig has no such look.
import {
  line,
  ribbon,
  type Ctx,
} from "../../../apps/client/src/boss-redesign/kit/brush";
import {
  paintEye,
  type EyeColors,
  type EyeLook,
} from "../../../apps/client/src/boss-redesign/own-kit/face";
import { LINE } from "../../../apps/client/src/boss-redesign/lumiwick-balloon/palette";
import { eyesAt } from "../../../apps/client/src/boss-redesign/lumiwick-balloon/eyes";
import {
  EYE,
  onFace,
} from "../../../apps/client/src/boss-redesign/lumiwick-balloon/shape";

/** As its rig's (lumiwick-balloon/eyes.ts), which keeps them to itself. */
const HONEY: EyeColors = {
  line: LINE,
  iris: ["#7a3206", "#d9780f", "#ffe26a"],
  pupil: "#2a0a04",
  lid: "#e27a34",
  crease: "#ffd08a",
};
const GREEDY: EyeLook = {
  w: EYE.w,
  h: EYE.h,
  lashes: 2,
  look: { x: 0.95, y: -0.3 },
  pupil: 0.66,
  smile: 0.26,
};
/** The eye on the viewer's left, then the other: its lid, and its brow's ends and middle over it. */
const EYES = [
  { side: -1, lid: 0.4, brow: [2, 8, 6] },
  { side: 1, lid: 0.24, brow: [7, 17, 7] },
] as const;
/** In the units its rig paints its eyes in, for the view its cutout shows. */
export function paintSlyEyes(ctx: Ctx, view: number) {
  const spots = eyesAt(view);
  EYES.forEach(({ side, lid, brow: [inner, middle, outer] }, i) => {
    const { wide } = onFace(view, side * EYE.x, EYE.y),
      { x, y } = spots[i],
      over = y - EYE.h * 1.3;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(wide, 1);
    paintEye(ctx, { x: 0, y: 0 }, side, HONEY, { ...GREEDY, lid });
    ctx.restore();
    const from = { x: x - side * 17 * wide, y: over - inner },
      by = { x: x + side * wide, y: over - middle * 1.2 },
      to = { x: x + side * 22 * wide, y: over - outer },
      brow = ribbon(
        Array.from({ length: 13 }, (_, n) => {
          const t = n / 12,
            u = 1 - t,
            on = (a: number, b: number, c: number) =>
              u * u * a + 2 * u * t * b + t * t * c;
          return {
            x: on(from.x, by.x, to.x),
            y: on(from.y, by.y, to.y),
            w: 4.4 * (1 - t * 0.7) * Math.min(1, 0.55 + t * 4),
          };
        }),
      );
    ctx.fillStyle = LINE;
    ctx.fill(brow);
    line(ctx, brow, LINE, 1.2);
  });
}
