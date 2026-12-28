/** Voltkit asleep where it sits, from the first night to the next morning: the
 *  same in both scenes, so it has not moved in between. */
import type { MoveStage } from "../../../../apps/client/src/animation/champion-moves";
import { asleep } from "../../engine/acting";
import { placeOf, type Point } from "../../engine/arms";
import type { Placed } from "../../engine/stage";
import type { Studio } from "../../engine/studio";
import { drawDrool } from "../../props/drool";

/** How far its chest and its head lean over its lap, in radians. */
const LEANS = { chest: 0.14, head: 0.05 } as const;
/** `deep` is 1 fast asleep, and 0 with its head up again. */
export function dozes(s: MoveStage, t: number, deep = 1) {
  asleep(s, "voltkit", t, 1.3, deep);
  s.p.body.rotation += LEANS.chest * s.side * deep;
  s.p.head.rotation += LEANS.head * s.side * deep;
}

/** The corner of its mouth, from its neck, seen from the side: in rig units,
 *  ahead and down. */
const MOUTH: Point = { x: 19.5, y: 1.4 };
/** What hangs there, `k` of it, once its body is posed. */
export function drawItsDrool(studio: Studio, p: Placed, t: number, k: number) {
  if (k <= 0) return;
  const { x, y, turn } = studio.figures.joint(p.id, "head"),
    ahead = studio.figures.facing(p.id) === "left" ? -1 : 1,
    cos = Math.cos(turn),
    sin = Math.sin(turn);
  const mouth = placeOf(studio, p, {
    x: x + ahead * MOUTH.x * cos - MOUTH.y * sin,
    y: y + ahead * MOUTH.x * sin + MOUTH.y * cos,
  });
  drawDrool(studio.c, t, mouth, k);
}
