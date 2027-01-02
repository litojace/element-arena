/**
 * One Keeper round the Octave's floor: its raid's rig while its note is on,
 * and an exact copy of the rig as it stopped the rest of the time
 * (frozen-copy.ts), lit or dim (keeper-light.ts).
 */
import type Phaser from "phaser";
import { OCTAVE_RING } from "../../../../../packages/shared/src/story/octave";
import { ramp } from "../fawnfare/step-line";
import { frozenCopy } from "./frozen-copy";
import { LitPieces } from "./keeper-light";
import type { KeeperMoment } from "./octave-timeline";
import { KEEPER_ROWS, type Spot } from "./keeper-table";

/** How long its breathing takes to start and to stop (s). */
const STIRS = 0.4;
/** Its bob while it floats out on the floor (world px, turns a second). */
const FLOATS = { lift: 18, bob: 3, rate: 0.35 };
/** Its shadow on the floor, darkest while it stands, paler as it rises. */
const SHADE = { color: 0x0e1a30, alpha: 0.32, risen: 0.72 };

export class OctaveKeeper {
  private readonly row;
  /** A layer for each of its bodies, sorted by where that one stands. */
  private readonly layers: Phaser.GameObjects.Graphics[];
  /** Their shadows, apart from the rig: they stay on the floor, unlit. */
  private readonly floor: Phaser.GameObjects.Graphics;
  /** The rig's own objects, made by its first drawing. */
  private rig: Phaser.GameObjects.Container[] = [];
  private still?: Phaser.GameObjects.Container[];
  private pieces?: LitPieces;
  /** Its own clock, and how fast it runs (0 still, 1 awake). */
  private clock: number;
  private pace = 0;
  private lit = -1;
  /** Where each of its bodies is drawn now (its feet). */
  readonly at: Spot[];

  constructor(
    private readonly scene: Phaser.Scene,
    note: number,
    private readonly depthOf: (y: number) => number,
  ) {
    this.row = KEEPER_ROWS[note];
    this.at = this.row.homes.map((home) => ({ ...home }));
    this.clock = note * 1.7;
    this.floor = scene.add.graphics().setName(`octave-shade-${note}`);
    this.layers = this.at.map((_, i) =>
      scene.add.graphics().setName(`octave-keeper-${note}-${i}`),
    );
    this.shade(this.row.homes.map(() => 0));
  }

  /** Over body `index`, higher than every head it has: where what it says goes. */
  above(index = 0): Spot {
    const highest = Math.min(...this.at.map((feet) => feet.y));
    return { x: this.at[index].x, y: highest - this.row.tall };
  }

  /**
   * Draw it. `goesTo` is where each body stands out on the floor when it is
   * all the way out; undefined for one that stays home.
   */
  draw(
    moment: KeeperMoment,
    dt: number,
    reduced: boolean,
    goesTo: readonly (Spot | undefined)[],
  ) {
    const stirs = Math.min(1, dt / STIRS);
    this.pace = Math.max(
      0,
      Math.min(1, this.pace + (moment.awake ? stirs : -stirs)),
    );
    if (this.pace > 0) {
      this.clock += dt * ramp(this.pace);
      this.move(moment.out, goesTo, reduced);
      this.paint(moment, reduced);
    } else if (!this.still) {
      // Never drawn yet, or just come to rest: this frame's rig is its copy.
      this.paint(moment, reduced);
      this.still = this.rig.map(frozenCopy);
      // Its rig with it: never both in one frame.
      this.layers.forEach((g) => g.setVisible(false));
      this.pieces = new LitPieces(this.still);
      this.lit = -1;
    }
    if (this.lit === moment.light && this.still) return;
    this.lit = moment.light;
    this.pieces?.light(moment.light);
  }

  private move(
    out: number,
    goesTo: readonly (Spot | undefined)[],
    reduced: boolean,
  ) {
    const bob = reduced
      ? 0
      : Math.sin(this.clock * FLOATS.rate * Math.PI * 2) * FLOATS.bob;
    const risen = this.row.homes.map((home, i) => {
      const to = goesTo[i];
      const k = to ? out : 0;
      const rises = Math.sin(Math.PI * k) * FLOATS.lift + bob * k;
      this.at[i].x = home.x + ((to?.x ?? home.x) - home.x) * k;
      this.at[i].y = home.y + ((to?.y ?? home.y) - home.y) * k - rises;
      return rises;
    });
    this.shade(risen);
  }

  /** Each body's shadow, on the floor `risen` px under its feet. */
  private shade(risen: readonly number[]) {
    const { shade } = this.row;
    if (!shade) return;
    const [wide, high] = shade;
    this.floor
      .clear()
      .setDepth(this.depthOf(Math.min(...this.at.map((a) => a.y))) - 1);
    this.at.forEach(({ x, y }, i) => {
      const up = Math.min(1, Math.max(0, risen[i]) / FLOATS.lift);
      const k = 1 - (1 - SHADE.risen) * up;
      this.floor
        .fillStyle(SHADE.color, SHADE.alpha * k)
        .fillEllipse(x, y + risen[i], wide * k, high * k);
    });
  }

  private paint(moment: KeeperMoment, reduced: boolean) {
    if (this.still) this.still.forEach((copy) => copy.destroy());
    else this.pieces?.unlight();
    this.still = undefined;
    const { layers, row } = this;
    const made = !this.rig.length || this.rig.some((root) => !root.scene);
    const before = made ? new Set(this.scene.children.list) : undefined;
    this.at.forEach((at, i) =>
      row.paint(
        layers[i].setVisible(true).setDepth(this.depthOf(at.y)),
        at,
        {
          clock: this.clock,
          angle: Math.atan2(OCTAVE_RING.y - at.y, OCTAVE_RING.x - at.x),
          windup: moment.windup,
          castAge: moment.castAge,
          reduced,
        },
        row.move,
        i,
      ),
    );
    if (before)
      this.rig = this.scene.children.list.filter(
        (o): o is Phaser.GameObjects.Container =>
          !before.has(o) && o.type === "Container",
      );
    // The rig set every piece afresh: light it from there.
    this.pieces = new LitPieces(this.rig);
  }

  destroy() {
    this.still?.forEach((copy) => copy.destroy());
    this.layers.forEach((g) => g.destroy());
    this.floor.destroy();
  }
}
