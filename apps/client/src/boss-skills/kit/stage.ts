// What an attack's effect draws on: the effects engine's layers, the boss's
// sheet of pictures and the fight as it stands. All in the court's px.
import type Phaser from "phaser";
import type { Fighter, Snapshot } from "@arena/shared";
import type { Aloft } from "../../battle/cover-order";
import { STAND_STEP, type Fx } from "../../fx-engine";
import type { RedrawnBoss } from "../switch";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { faded } from "./calm";
import { clamp, smooth } from "./motion";
import { pictureOf } from "./sheets";

export interface Put {
  scale?: number;
  /** Its height alone, as it grows out of the floor or sinks back. */
  tall?: number;
  alpha?: number;
  turn?: number;
  tint?: number;
  flip?: boolean;
  /**
   * What it is drawn over. Default: whoever stands behind its ground point,
   * the boss included.
   */
  depth?: number;
  /**
   * Something on the boss's own body: over it, or behind it on the side that is
   * turned away. (The body lies a little over its own ground.)
   */
  body?: "over" | "behind";
  /** Just under what else stands at the same place. */
  under?: boolean;
  /** Seen through as it is (a bubble): no fading over a raider. */
  clear?: boolean;
}
/** Over the painted court, under every mark on the floor (fx.floorSolid). */
export const LYING = 0.27;
/**
 * What a hit left where ground may still hurt (a pool, a burning lane): under
 * LYING, so what still hurts shows on top of what is over. Its flat colors go
 * on fx.ground, which is lower yet.
 */
export const LEFT_BEHIND = LYING - 0.01;
/** Lying on what fx.floorSolid drew on the floor (0.28), under all that stands. */
export const ON_FLOOR_DRAWING = 0.281;
/** Over the painted court, under the raised pieces on it (an island). */
export const UNDER_PIECES = -0.002;
/** A step in front of or behind something, too small to pass anyone. */
const TICK = 2e-6;
/** How far over the boss's own paint its body lies (rig.root, boss-*-rig.ts). */
export const RIG_OVER = 0.001;
/**
 * Bodies that share a fight with others are sorted by their feet, this far
 * under their middle (px; raid-*-art.ts). The other bosses, by their middle.
 */
export const BODY_GROUND: Partial<Record<RedrawnBoss, number>> = {
  "storm-twins": 13,
  gloomshade: 12,
};
/**
 * Of two pictures at one depth, the later lies on top: this much, each. All of
 * a frame's together stay within 1e-9, far less than the 1e-7 between the rows
 * the engine lays just past a block's front edge (fx.standDepth), so a nearer
 * row stays on top.
 */
const LATER = 1e-12;
/**
 * What is not `under` lies this far over what is: more steps than a frame has
 * pictures. What is under never steps back instead: just past a front edge it
 * is only a hair over the block, which would hide it.
 */
const OVER_UNDER = 500 * LATER;
/** How much of a picture stays where a raider stands behind it. */
const SEE_THROUGH = 0.34;
/** How far down the screen the words under the boss's bar reach, of its height. */
const NOTICE = 0.13;
/** A raider's body: half its width, and how far it stands up (px). */
const BODY = { half: 24, tall: 58 };
/** It starts to fade this far before it reaches a raider (px). */
const NEARING = 14;

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
  /** What it is drawn over: every raider with a smaller one. */
  depth: number;
}
/**
 * How solid a picture may be so that no raider is lost behind it: 1 when it
 * hides nobody, less as it nears someone, see-through once it touches them.
 */
export function solidity(
  box: Box,
  raiders: Iterable<{ x: number; y: number }>,
  depthAt: (y: number) => number,
) {
  let hides = 0;
  for (const { x, y } of raiders) {
    if (depthAt(y) >= box.depth) continue;
    const ground = y + WORLD_ART.fighterFeet,
      // How far each way they overlap: less than nothing when apart.
      across =
        Math.min(box.right, x + BODY.half) - Math.max(box.left, x - BODY.half),
      down =
        Math.min(box.bottom, ground) - Math.max(box.top, ground - BODY.tall);
    hides = Math.max(
      hides,
      smooth(clamp(1 + Math.min(across, down) / NEARING)),
    );
  }
  return 1 - (1 - SEE_THROUGH) * hides;
}

export class Stage {
  private readonly raiders: Fighter[];
  /** The moment a still stage is held at (kit/calm.ts). */
  private readonly heldAt?: number;
  /** How much of everything it draws shows. */
  readonly show: number = 1;
  /** Where a part of the boss's own body is drawn: it may fade less (kit/calm.ts). */
  body: Stage = this;
  /**
   * The floor's own layer, as it is on a still stage too: a mark is kept as a
   * drawing, which a pen that draws fainter can't lay (kit/floor-mark.ts).
   */
  readonly marks: Fx["ground"];
  /** How many pictures it has put up this frame (shared with its still ones). */
  private readonly placed = { count: 0 };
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
    this.marks = fx.ground;
    this.raiders = state.players.filter((p) => p.hp > 0 && !p.raidBoss);
  }
  /**
   * The moment the picture shows: the fight's own, or the one it is held at.
   * Where the fight has things now, ask `state`.
   */
  get time() {
    return this.heldAt ?? this.state.time;
  }
  /** Reduce motion: still pictures that fade in and out (kit/calm.ts). */
  get calm() {
    return this.fx.reduced;
  }
  /** A big attack's extras: High and Medium, and not under Reduce motion. */
  get grand() {
    return this.fx.lavish && !this.calm;
  }
  /** What only sways, turns or flickers follows this: it stops when calm. */
  get sway() {
    return this.calm ? 0 : this.time;
  }
  /** The same stage, drawing at `show` and held at a moment. */
  still(show: number, heldAt = this.time): Stage {
    const held: Stage = Object.create(Stage.prototype);
    return Object.assign(held, this, {
      body: held,
      fx: faded(this.fx, show),
      glow: ((x, y, r, color, alpha, floor) =>
        this.glow(x, y, r, color, alpha * show, floor)) as Stage["glow"],
      show: this.show * show,
      heldAt,
    });
  }
  /** Which chapter of the fight, 1 to 3: how angry the boss is. */
  get chapter() {
    return Math.min(3, Math.max(1, this.state.raid!.phase));
  }
  /** Whether any of a box about (x, y), so far each way, is on screen. */
  sees(x: number, y: number, across: number, down = across) {
    const view = this.fx.scene.cameras.main.worldView;
    return (
      !view?.width ||
      (x > view.x - across &&
        x < view.x + view.width + across &&
        y > view.y - down &&
        y < view.y + view.height + down)
    );
  }
  /** The top of what is on screen (the court's px). */
  get top() {
    return this.fx.scene.cameras.main.worldView?.y ?? 0;
  }
  /** The underside of the line of words under the boss's bar (the court's px). */
  get underNotice() {
    return (
      this.top + NOTICE * (this.fx.scene.cameras.main.worldView?.height ?? 0)
    );
  }
  /** How far along a warning is, from the moment it shows (0) to its hit (1). */
  progress(w: RaidWarning) {
    const start = w.startedAt ?? w.at - 1.2;
    return clamp((this.time - start) / Math.max(0.1, w.at - start));
  }
  /** The ground its body is sorted by. */
  private get bodyGround() {
    return this.boss.y + (BODY_GROUND[this.sheet] ?? 0);
  }
  behindBoss() {
    return this.fx.depthAt(this.bodyGround) - TICK;
  }
  /** Over its body, for a picture. */
  beforeBoss() {
    return this.fx.depthAt(this.bodyGround) + RIG_OVER + TICK;
  }
  /**
   * Over its body, for `stand`: the nearest ground that is in front of it
   * however the engine rounds it (things that stand share layers, a step apart).
   */
  get beforeBossGround() {
    const over = RIG_OVER / (this.fx.depthAt(1) - this.fx.depthAt(0));
    return this.bodyGround + over + WORLD_ART.fighterFeet + STAND_STEP / 2 + 1;
  }
  /** Draws something flat that stands up from the floor at `y`, among them all. */
  stand(y: number, draw: (g: Phaser.GameObjects.Graphics) => void) {
    const layer = this.fx.stand(y),
      { tx, ty, rotation, scaleX, scaleY } = this.at;
    layer
      .save()
      .translateCanvas(tx, ty)
      .rotateCanvas(rotation)
      .scaleCanvas(scaleX, scaleY);
    draw(layer);
    layer.restore();
  }
  /** The depth of what stands at `y`, by whether that is behind the boss. */
  depthOf(y: number, aloft?: Aloft) {
    const stands = this.fx.standDepth(y, aloft);
    return y < this.boss.y
      ? Math.min(stands, this.behindBoss())
      : // Over what the boss paints on its floor; its body sorts by its feet.
        Math.max(stands, this.fx.depthAt(this.bodyGround) + TICK);
  }
  /** The raiders on their feet: none is lost behind what is drawn. */
  get people(): Iterable<{ x: number; y: number }> {
    return this.raiders;
  }
  /** Stands a picture's ground point on (x, y), `up` px off the floor. */
  put(name: string, x: number, y: number, up: number, o: Put = {}) {
    const { texture, cell, across, down } = pictureOf(this.sheet, name),
      [, , w, h, ax, ay, density] = cell,
      p = this.at.transformPoint(x, y - up) as { x: number; y: number },
      scale = (o.scale ?? 1) / density,
      tall = scale * (o.tall ?? 1);
    // Off the floor it passes over the blocks it is higher than.
    const aloft = up > 0 ? { x, up } : undefined,
      stands = this.fx.standDepth(y, aloft),
      depth =
        o.depth ??
        (o.body === "over"
          ? Math.max(stands, this.beforeBoss())
          : o.body === "behind"
            ? Math.min(stands, this.behindBoss())
            : this.depthOf(y, aloft));
    const seen = o.clear
      ? 1
      : solidity(
          {
            left: x - (o.flip ? w - ax : ax) * scale,
            right: x + (o.flip ? ax : w - ax) * scale,
            top: y - up - ay * tall,
            bottom: y - up + (h - ay) * tall,
            depth,
          },
          this.raiders,
          (at) => this.fx.depthAt(at),
        );
    this.fx.picture({
      texture,
      frame: name,
      x: p.x,
      y: p.y,
      originX: ax / w,
      originY: ay / h,
      scaleX: (scale / across) * this.at.scaleX * (o.flip ? -1 : 1),
      scaleY: (tall / down) * this.at.scaleY,
      rotation: o.turn,
      alpha: (o.alpha ?? 1) * seen * this.show,
      tint: o.tint,
      // The scene sorts equal depths by how they last lay, not by this order.
      depth: depth + (o.under ? 0 : OVER_UNDER) + LATER * ++this.placed.count,
    });
  }
}
