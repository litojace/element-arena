/** Voltkit asleep where it sits, from the first night to the next morning: the
 *  same in both scenes, so it has not moved in between. */
import type { MoveStage } from "../../../../apps/client/src/animation/champion-moves";
import { asleep } from "../../engine/acting";
import { placeOf, type Point } from "../../engine/arms";
import type { Placed } from "../../engine/stage";
import type { Studio } from "../../engine/studio";
import { voltkitPolished } from "../../../../apps/client/src/champion-redesign/plush/voltkit";
import { drawDrool } from "../../props/drool";

/** How far its chest and its head lean over its lap, in radians. */
const LEANS = { chest: 0.14, head: 0.05 } as const;
/** `deep` is 1 fast asleep, and 0 with its head up again. */
export function dozes(s: MoveStage, t: number, deep = 1) {
  asleep(s, "voltkit", t, 1.3, deep);
  s.p.body.rotation += LEANS.chest * s.side * deep;
  s.p.head.rotation += LEANS.head * s.side * deep;
}

/** The lowest point of its lip, from its neck, seen from the side: in rig units,
 *  ahead and down. */
const MOUTH: Point = { x: 21.3, y: 3 };
/** The middle of its nose, the same way. */
const NOSE: Point = { x: 28.4, y: -6 };
/** Where on its head that is in the place, once its body is posed. */
function onItsHead(studio: Studio, p: Placed, it: Point) {
  const { x, y, turn } = studio.figures.joint(p.id, "head"),
    ahead = studio.figures.facing(p.id) === "left" ? -1 : 1,
    cos = Math.cos(turn),
    sin = Math.sin(turn);
  return placeOf(studio, p, {
    x: x + ahead * it.x * cos - it.y * sin,
    y: y + ahead * it.x * sin + it.y * cos,
  });
}
/** What hangs at its mouth, `k` of it, and how far it swings. */
export function drawItsDrool(
  studio: Studio,
  p: Placed,
  t: number,
  { k, swing = 0 }: { k: number; swing?: number },
) {
  if (k > 0) drawDrool(studio.c, t, onItsHead(studio, p, MOUTH), k, swing);
}
/** Its nose as the game draws it, `k` of the way into a twitch: up, and
 *  shorter and thicker. Over its own, which it always covers. */
const NOSE_SIZE = { long: 2.6, high: 2.05 } as const;
export function drawItsNose(studio: Studio, p: Placed, k: number) {
  if (k <= 0) return;
  const { x, y } = itsNose(studio, p),
    size = studio.sizeOf(p),
    { c } = studio;
  c.save();
  c.translate(x, y);
  c.rotate(studio.figures.joint(p.id, "head").turn);
  c.fillStyle = voltkitPolished.palette!.dark;
  c.beginPath();
  c.ellipse(
    0,
    -0.5 * k * size,
    (NOSE_SIZE.long + 0.3 * k) * size,
    (NOSE_SIZE.high + 0.7 * k) * size,
    0,
    0,
    7,
  );
  c.fill();
  c.restore();
}
export const itsNose = (studio: Studio, p: Placed) =>
  onItsHead(studio, p, NOSE);
