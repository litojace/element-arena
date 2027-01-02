import type Phaser from "phaser";

const ADD = 1; // ADD

/** One depth band's layers (see Fx.at). */
export type Band = {
  g: Phaser.GameObjects.Graphics;
  solid: Phaser.GameObjects.Graphics;
  sparks: Phaser.GameObjects.Graphics;
  /** Depths for this band's pooled sprites. */
  glowDepth: number;
  softDepth: number;
};
/** Makes an empty layer. */
type NewLayer = () => Phaser.GameObjects.Graphics;
/** A band's layers, to be put at a depth (putBand). */
export const bandOf = (layer: NewLayer): Band => ({
  solid: layer(),
  g: layer().setBlendMode(ADD),
  sparks: layer().setBlendMode(ADD),
  glowDepth: 0,
  softDepth: 0,
});
/** All of it just under `base`, `tick` between its layers. */
export function putBand(band: Band, base: number, tick: number) {
  band.softDepth = base - 5 * tick;
  band.solid.setDepth(base - 4 * tick);
  band.glowDepth = base - 3 * tick;
  band.g.setDepth(base - 2 * tick);
  band.sparks.setDepth(base - tick);
  return band;
}

/** Rows of standing things that shots pass behind in one frame, at most: one
 * more shares the band of the furthest. */
const MOST_ROWS = 3;

/** Bands for the shots that pass behind what a skill stands on the floor,
 * each put behind one row of it for a frame (see Fx.atShot). */
export class ShotBands {
  readonly all: readonly Band[];
  /** By the depth of the row each is behind. */
  private readonly rows = new Map<number, Band>();

  constructor(layer: NewLayer) {
    this.all = Array.from({ length: MOST_ROWS }, () => bandOf(layer));
  }
  /** A new frame: no shot is behind anything yet. */
  clear() {
    this.rows.clear();
  }
  /** The band just behind a row of what stands, which lies at `depth`. */
  behind(depth: number, step: number): Band {
    const mine = this.rows.get(depth);
    if (mine) return mine;
    const free = this.all[this.rows.size],
      furthest = Math.min(...this.rows.keys());
    if (!free && furthest < depth) return this.rows.get(furthest)!;
    const band = free ?? this.rows.get(furthest)!;
    // Moved further back, it keeps what was drawn on it.
    if (!free) this.rows.delete(furthest);
    this.rows.set(depth, putBand(band, depth - step, step / 10));
    return band;
  }
}
