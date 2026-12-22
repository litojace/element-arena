// What an attack's effect draws on: the effects engine's layers, the boss's
// sheet of pictures and the fight as it stands. All in the court's px.
import type Phaser from "phaser";
import type { Fighter, Snapshot } from "@arena/shared";
import type { Fx } from "../../fx-engine";
import type { RedrawnBoss } from "../switch";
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
/** A step in front of or behind something, too small to pass anyone. */
const TICK = 2e-6;

export class Stage {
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
  ) {}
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
      scale = (o.scale ?? 1) / density;
    this.fx.picture({
      texture: sheetKey(this.sheet),
      frame: name,
      x: p.x,
      y: p.y,
      originX: ax / w,
      originY: ay / h,
      scaleX: scale * this.at.scaleX * (o.flip ? -1 : 1),
      scaleY: scale * this.at.scaleY * (o.tall ?? 1),
      rotation: o.turn,
      alpha: o.alpha,
      tint: o.tint,
      depth:
        o.depth ??
        (y < this.boss.y
          ? Math.min(this.fx.depthAt(y), this.behindBoss())
          : this.beforeBoss()),
    });
  }
}
