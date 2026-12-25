// Lumiwick at a raid's end: its paper has folded down on itself, and it lifts
// the lid a little to look out, a small flame still alight in it. Drawn from
// the pieces it is made of. (0, 0) is where its fallen paper lies.
import {
  inside,
  line,
  linear,
  radial,
  wash,
  type Ctx,
} from "../../../apps/client/src/boss-redesign/kit/brush";
import { alpha, tone } from "../../../apps/client/src/boss-redesign/kit/color";
import {
  openEye,
  type Eye,
} from "../../../apps/client/src/boss-redesign/kit/eye";
import { paintCrumple } from "../../../apps/client/src/boss-redesign/lumiwick/crumple";
import { paintFlame } from "../../../apps/client/src/boss-redesign/lumiwick/flame";
import type { Materials } from "../../../apps/client/src/boss-redesign/lumiwick/palette";
import { bead } from "../../../apps/client/src/boss-redesign/lumiwick/lantern";
import { put } from "./put";

/** The hoop it lies on, and the room between it and the lid. */
const HOOP = { rx: 74, ry: 20, y: 4, band: 9 };
const LID = { x: 3, y: -28, turn: 0.13 };
/** Its small flame, beside its face. */
const FLAME = { x: 46, y: 8 };
const eye = (side: 1 | -1): Eye => ({
  at: { x: -9 + side * 23, y: -7 },
  w: 15.5,
  h: 14,
  out: side,
  iris: 11,
  fine: 0.8,
  bare: true,
});

function hoopSide() {
  const { rx, ry, y, band } = HOOP,
    side = new Path2D();
  side.ellipse(0, y, rx, ry, 0, 0, Math.PI);
  side.ellipse(0, y + band, rx, ry, 0, Math.PI, 0, true);
  side.closePath();
  return side;
}

export function paintPeekingLantern(ctx: Ctx, m: Materials) {
  const side = hoopSide(),
    { rx, ry, y, band } = HOOP;
  // Inside, between the hoop and the lid: dark, and warm round the flame.
  const room = new Path2D();
  room.ellipse(0, y, rx - 3, HOOP.ry, 0, 0, Math.PI);
  room.quadraticCurveTo(-rx + 8, -14, -rx + 14, LID.y - 6);
  room.lineTo(rx - 14, LID.y + 12);
  room.quadraticCurveTo(rx - 8, -10, rx - 3, y);
  room.closePath();
  ctx.fillStyle = radial(ctx, FLAME, 96, [
    [0, tone(m.fire, 0.42)],
    [0.3, tone(m.paper, 0.18)],
    [0.7, tone(m.paper, 0)],
    [1, m.dimBand[0]],
  ]);
  ctx.fill(room);
  // The lid's shade over the top of it.
  inside(ctx, room, () =>
    wash(ctx, 0, LID.y + 8, 84, 22, alpha(m.dark, 0.8), alpha(m.dark, 0)),
  );
  put(ctx, FLAME, 0.05, 0.5, () => paintFlame(ctx, 1, m));
  for (const at of [-1, 1] as const)
    openEye(ctx, eye(at), { lid: 0.44, tilt: -0.24 }, m);
  // Its hoop, studded, the near side of it lit from inside along its lip.
  ctx.fillStyle = linear(ctx, { x: -rx, y: 0 }, { x: rx, y: 0 }, [
    [0, tone(m.dimBand, 0.35)],
    [0.35, tone(m.dimBand, 0.95)],
    [0.7, tone(m.dimBand, 0.7)],
    [1, tone(m.dimBand, 0.15)],
  ]);
  ctx.fill(side);
  const lip = new Path2D();
  lip.ellipse(0, y, rx, ry, 0, 0.12, Math.PI - 0.12);
  line(ctx, lip, tone(m.gold, 0.7), 2.2);
  for (let i = 1; i < 8; i++) {
    const a = (i / 8) * Math.PI;
    bead(
      ctx,
      Math.cos(a) * rx,
      y + Math.sin(a) * ry + band / 2 + 0.5,
      2.6,
      m.dimGold,
    );
  }
  put(ctx, LID, LID.turn, 1, () => paintCrumple(ctx, m));
}
