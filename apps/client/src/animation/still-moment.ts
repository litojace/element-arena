import type Phaser from "phaser";
import { battleCurves } from "../battle-curves";
import {
  STILL_FADE_MS,
  STILL_PIECE_S,
  type PieceSlot,
  type StillPiece,
  type StillView,
} from "../skins/still-piece";
import { approach, eased } from "./presence-fade";
import { RIG_TIER } from "./rig-depth";

/**
 * A fighter's Entrance or Victory with Reduce motion, or its skin's own: its
 * still version (skins/still-piece.ts) on two layers of its own, behind the fighter and in
 * front, that only fade. Drawn once when it starts, then only placed.
 */
export interface MomentAsked {
  slot: PieceSlot;
  id: string;
  piece: StillPiece;
  /** Seconds since the greeting or the victory began. */
  t: number;
}
export class StillMoment {
  private level = 0;
  private playing?: MomentAsked;
  private layers?: [Phaser.GameObjects.Graphics, Phaser.GameObjects.Graphics];
  /** Whether the layers hold the piece playing. */
  private drawn = false;
  private depth = 0;
  private visible = true;

  constructor(private scene: Phaser.Scene) {}

  /** How strongly it shows now, 0..1. */
  get lit() {
    return eased(this.level);
  }
  /** The piece showing or fading out, if any. */
  get piece() {
    return this.level > 0 ? this.playing : undefined;
  }

  /**
   * One frame's fade: toward full while `asked` holds and has time left,
   * toward nothing otherwise. `whole`: a stage that draws a single frame
   * shows it at full strength.
   */
  step(asked: MomentAsked | undefined, dt: number, whole: boolean) {
    const on =
      !!asked && asked.t < STILL_PIECE_S[asked.slot] - STILL_FADE_MS.out / 1000;
    let same =
      asked?.slot === this.playing?.slot && asked?.id === this.playing?.id;
    // Another piece waits for the one still fading out.
    if (on && !same && (whole || this.level <= 0)) {
      this.playing = asked;
      this.drawn = false;
      same = true;
    }
    if (whole) this.level = on ? 1 : 0;
    else this.fade(on && same, dt);
  }
  private fade(on: boolean, dt: number) {
    this.level = approach(
      this.level,
      on,
      dt * 1000,
      STILL_FADE_MS.in,
      STILL_FADE_MS.out,
    );
  }
  /**
   * Shows it with its origin at (x, y), `sc` screen pixels a rig unit.
   * `follow`: false leaves it where it was (its fighter has walked off).
   */
  show(x: number, y: number, sc: number, follow: boolean, view: StillView) {
    if (!this.piece) {
      if (this.layers) for (const g of this.layers) g.setVisible(false);
      return;
    }
    const layers = (this.layers ??= this.make());
    if (!this.drawn) {
      this.drawn = true;
      follow = true;
      for (const g of layers) g.clear();
      this.setDepth(this.depth);
      this.playing!.piece.draw(layers[0], layers[1], view);
    }
    for (const g of layers) {
      if (follow) g.setPosition(x, y).setScale(sc);
      g.setAlpha(this.lit).setVisible(this.visible);
    }
  }
  private make(): [Phaser.GameObjects.Graphics, Phaser.GameObjects.Graphics] {
    const layers = [0, 1].map(() =>
      battleCurves(this.scene.add.graphics()),
    ) as [Phaser.GameObjects.Graphics, Phaser.GameObjects.Graphics];
    this.layers = layers;
    this.setDepth(this.depth);
    return layers;
  }
  /** Behind the fighter, just over its other ground effects (or under all it
   *  wears, for a piece that stands behind its halo), and in front. */
  setDepth(depth: number) {
    this.depth = depth;
    this.layers?.[0].setDepth(
      depth +
        (this.playing?.piece.behindHalo ? RIG_TIER.scene : RIG_TIER.under),
    );
    this.layers?.[1].setDepth(depth + RIG_TIER.front);
  }
  setVisible(visible: boolean) {
    this.visible = visible;
    for (const g of this.layers ?? []) g.setVisible(visible && this.level > 0);
  }
  /** Gone at once (motion is full again, or the stage starts over). */
  clear() {
    this.level = 0;
    this.playing = undefined;
    for (const g of this.layers ?? []) g.clear().setVisible(false);
  }
  destroy() {
    for (const g of this.layers ?? []) g.destroy();
    this.layers = undefined;
  }
}
