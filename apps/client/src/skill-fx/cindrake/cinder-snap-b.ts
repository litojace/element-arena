import type { Ability } from "@arena/shared";
import type Phaser from "phaser";
import { smoothstep } from "../../animation/fade-curves";
import { flameTrail } from "../../fire/burning";
import { fireTones, type FireTones } from "../../fire/tones";
import { fxFor, type Fx } from "../../fx-engine";
import type { Follow, Shot } from "../../fx-kits";
import type { Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { reachLine } from "./flame-stroke";
import { singedBy } from "./singed-by";

/**
 * Cindrake · Cinder Snap: one bite of flame. Two fangs of painted fire run in
 * along the true edge of the reach, one from either end, and snap shut
 * straight ahead with a spark.
 */
const LASTS = 220,
  /** They meet by this share of it. */
  SHUT = 0.42,
  /** A fang's size (px). */
  FANG = { wide: 23, long: 74 },
  SPARK = 14,
  /** Over the painted zones, under the fighters and every warning line. */
  DEPTH = -3.9;

/** Four points of light, the long ones along the bite. */
function spark(fx: Fx, at: Pt, way: number, size: number, t: FireTones) {
  const star = (r: number) =>
    Array.from({ length: 8 }, (_, i) => {
      const far = r * (i % 2 ? 0.28 : i % 4 ? 0.7 : 1),
        to = way + (i * Math.PI) / 4;
      return { x: at.x + Math.cos(to) * far, y: at.y + Math.sin(to) * far };
    });
  fx.floorSolid.fillStyle(t.gold, 1).fillPoints(star(size), true);
  fx.floorSolid.fillStyle(t.pale, 1).fillPoints(star(size * 0.6), true);
}

function bite(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = fireTones(color, "molten"),
    spread = Math.acos(a.arc ?? 0.2),
    // The middle of a fang's round head runs inside the reach's edge.
    runs = a.range - FANG.wide / 2;
  shot(LASTS, (k) => {
    const me = at?.() ?? { x, y },
      shut = fx.reduced ? 1 : smoothstep(-0.12, SHUT, k),
      alpha = smoothstep(0, 0.07, k) * (1 - smoothstep(0.55, 1, k)),
      flash = smoothstep(0.26, SHUT, k) * (1 - smoothstep(SHUT, 0.8, k)),
      on = (way: number) => ({
        x: me.x + Math.cos(way) * runs,
        y: me.y + Math.sin(way) * runs,
      });
    reachLine(fx.ground, { me, reach: a.range, angle, spread }, tones, alpha);
    for (const side of [-1, 1]) {
      const way = angle + side * (0.1 + (spread - 0.1) * (1 - shut));
      flameTrail(fx, {
        ...on(way),

        ...{ wide: FANG.wide, tall: FANG.long * (0.45 + 0.55 * shut) },
        seed: side,
        time: fx.reduced ? 0 : k * LASTS,
        ...{ tones, alpha, depth: DEPTH },
        // Its tongues stream back along the edge, bent with it.
        turn: way + (side > 0 ? Math.PI : 0) - side * 0.34,
      });
    }
    if (flash > 0.02) spark(fx, on(angle), angle, SPARK * flash, tones);
  });
}

export const cinderSnap: MoveFx = { cast: bite, hit: singedBy };
