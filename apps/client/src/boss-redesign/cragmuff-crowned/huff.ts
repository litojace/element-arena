// What a fury adds round his mouth and nose: cheeks blown out, nostrils flared.
import { dot, line, through, type Ctx } from "../kit/brush";
import type { MouthOn, MouthShape } from "../kit/mouth";
import type { Placed } from "../kit/on-skin";
import { blush } from "../sculpt/marks";
import type { Stuff } from "./palette";

export interface RamMouth extends MouthShape {
  /** How far his cheeks are blown out, 0 to 1. */
  puff?: number;
  /** His nostrils wide open. */
  flared?: boolean;
}

/** Round and lit, each held in by a crease at the mouth's end. */
export function puffedCheeks(
  ctx: Ctx,
  on: MouthOn,
  { half, line: lip, puff = 0 }: RamMouth,
  m: Stuff,
  fine: number,
) {
  if (!puff) return;
  for (const side of [-1, 1]) {
    const y = lip(side),
      cheek = on(side * half * 1.5, y + 4);
    if (cheek.facing < 0.1) continue;
    const wide = 0.3 + 0.7 * cheek.wide;
    blush(ctx, cheek, 8 * puff * wide, 7 * puff, m.face[5], 0.5 * puff);
    // Drawn beside the mouth's end as we see it: laid on the skin it would
    // stretch flat along the cheek in profile.
    const end = on(side * half, y),
      out = Math.sign(end.x - on(0, lip(0)).x),
      crease = [
        [1.6, -5.2],
        [4.3, -2.4],
        [4.8, 0.7],
        [3.4, 3.6],
      ].map(([x, down]) => ({
        x: end.x + out * x * wide,
        y: end.y + down * puff,
      }));
    line(ctx, through(crease), m.line, 1.9 * fine);
  }
}

/** Over his nose, at each nostril: a clean dark oval, larger than at rest. */
export function flareNostrils(
  ctx: Ctx,
  nostrils: { at: Placed; side: number }[],
) {
  for (const { at, side } of nostrils)
    if (at.facing >= 0.05)
      dot(
        ctx,
        at.x,
        at.y,
        3.3 * (0.45 + 0.55 * at.wide),
        2.3,
        "#4a1f18",
        side * 0.5,
      );
}
