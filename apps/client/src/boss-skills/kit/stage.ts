// What an attack's effect draws on: the effects engine's layers, the boss's
// sheet of pictures and the fight as it stands. All in the court's px.
import type Phaser from "phaser";
import type { Fighter, Snapshot } from "@arena/shared";
import type { Fx } from "../../fx-engine";
import type { RedrawnBoss } from "../switch";
import { smooth } from "./motion";
import { cellOf, sheetKey } from "./sheets";

export interface Put {
  scale?: number;
  /** Its height alone, as it grows out of the floor or sinks back. */
  tall?: number;
  alpha?: number;
  turn?: number;
  tint?: number;
  flip?: boolean;
  /**
   * What it stands with. Default: by its ground point, but never in front of
   * a raider who stands nearer than the boss: behind the boss or just over it.
   */
  depth?: number;
}
/** Over the painted court, under every mark on the floor (fx.floorSolid). */
export const LYING = 0.27;
/** Over the painted court, under the raised pieces on it (an island). */
export const UNDER_PIECES = -0.002;
/** A step in front of or behind something, too small to pass anyone. */
const TICK = 2e-6;
/** How much of a picture stays where a raider stands behind it. */
const SEE_THROUGH = 0.34;
/** A raider's body: half its width, and how far it stands up (px). */
const BODY = { half: 20, tall: 46 };

export interface Box {
  left: number;
  right: number;
  top: number;
  /** The ground it stands on: who is nearer than this is in front of it. */
  foot: number;
}
/**
 * How solid a picture may be so that no raider is lost behind it: 1 when it
 * hides nobody, less as it comes to cover someone, never a jump.
 */
export function solidity(
  box: Box,
  raiders: Iterable<{ x: number; y: number }>,
) {
  let hides = 0;
  for (const { x, y } of raiders) {
    if (y >= box.foot) continue;
    const across =
        Math.min(box.right, x + BODY.half) - Math.max(box.left, x - BODY.half),
      down = Math.min(box.foot, y) - Math.max(box.top, y - BODY.tall);
    hides = Math.max(
      hides,
      smooth(across / BODY.half) * smooth((down / BODY.tall) * 4),
    );
  }
  return 1 - (1 - SEE_THROUGH) * hides;
}

export class Stage {
  private readonly raiders: Fighter[];
  constructor(
    readonly fx: Fx,
    readonly glow: (
      x: number,
      y: number,
      r: number,
      color: number,
      alpha: number,
      floor?: boolean,
    ) => void,
    readonly state: Snapshot,
    readonly boss: Fighter,
    readonly sheet: RedrawnBoss,
    readonly low: boolean,
    private readonly at: Phaser.GameObjects.Components.TransformMatrix,
  ) {
    this.raiders = state.players.filter((p) => p.hp > 0 && !p.raidBoss);
  }
  get time() {
    return this.state.time;
  }
  /** Which chapter of the fight, 1 to 3: how angry the boss is. */
  get chapter() {
    return Math.min(3, Math.max(1, this.state.raid!.phase));
  }
  behindBoss() {
    return this.fx.depthAt(this.boss.y) - TICK;
  }
  beforeBoss() {
    return this.fx.depthAt(this.boss.y) + TICK;
  }
  /** Stands a picture's ground point on (x, y), `up` px off the floor. */
  put(name: string, x: number, y: number, up: number, o: Put = {}) {
    const [, , w, h, ax, ay, density] = cellOf(this.sheet, name),
      p = this.at.transformPoint(x, y - up) as { x: number; y: number },
      scale = (o.scale ?? 1) / density,
      tall = scale * (o.tall ?? 1);
    // Its painted part, inside the empty corners of its box.
    const seen =
      (o.depth ?? this.behindBoss()) > 1
        ? solidity(
            {
              left: x - ax * scale * 0.8,
              right: x + (w - ax) * scale * 0.8,
              top: y - up - ay * tall * 0.85,
              foot: y,
            },
            this.raiders,
          )
        : 1;
    this.fx.picture({
      texture: sheetKey(this.sheet),
      frame: name,
      x: p.x,
      y: p.y,
      originX: ax / w,
      originY: ay / h,
      scaleX: scale * this.at.scaleX * (o.flip ? -1 : 1),
      scaleY: tall * this.at.scaleY,
      rotation: o.turn,
      alpha: (o.alpha ?? 1) * seen,
      tint: o.tint,
      depth:
        o.depth ??
        (y < this.boss.y
          ? Math.min(this.fx.depthAt(y), this.behindBoss())
          : this.beforeBoss()),
    });
  }
}
