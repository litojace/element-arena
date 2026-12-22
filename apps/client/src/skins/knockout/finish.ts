import type Phaser from "phaser";
import type { HeldFallen } from "../../animation/controller";
import type { InkCircle, PosedHead } from "../../animation/ink-circle";
import type { FinishSoundId } from "../../sounds/sound-files";

/**
 * Knockout finishes: about a second played over an opponent you knock out,
 * in the style of a Keeper (docs/knockout-finishes.md). Looks only.
 *
 * Every finish is a pure function of the time since the knockout, drawn
 * with plain Graphics calls: no texture is made, nothing is loaded and no
 * glow sprite is used, so a match, the Wardrobe's stage and a thumbnail
 * (../fx-canvas.ts) draw the same picture and a phone's GPU pays little.
 *
 * Coordinates: (0, 0) is the ground under the fallen fighter, up is
 * negative, one unit is a rig unit (a fighter stands about 90 tall and 60
 * wide). The caller places and scales the layers.
 */
export type G = Phaser.GameObjects.Graphics;
export type Pt = { x: number; y: number };
export const TAU = Math.PI * 2;

/** The fallen fighter as it lies: the circle that holds it, how far it is
 * drawn from that circle's middle (EDGE_STEPS even directions, the first to
 * the right, then clockwise), its head (they fall with it to one side) and
 * its own colour. */
export interface Fallen extends InkCircle {
  edge: readonly number[];
  head: PosedHead;
  color: number;
}
export const EDGE_STEPS = 48;

export interface KnockoutCue {
  /** Seconds after the knockout. */
  at: number;
  sound: FinishSoundId;
}
export interface KnockoutFinish {
  /** Seconds the full show takes. */
  length: number;
  /** The moment a catalogue tile, a thumbnail and Reduce motion hold. */
  still: number;
  /** Reduce motion fades softly from `still` to this one, where `still`
   *  hides the fighter: the picture it ends on shows who fell. */
  rest?: number;
  /** The room a thumbnail gives it, in units; `feet`: how far down. */
  reach: { w: number; h: number; feet: number };
  /** Who a thumbnail shows it over (stand-in.ts); left out: nobody. */
  over?: Fallen;
  /**
   * The full show `t` seconds in, for a knockout that ended the round.
   * `behind` and `front`: layers just behind and just in front of the
   * fallen fighter. `rich`: the extra pieces of High and Medium graphics.
   * `body`: the circle that holds the fallen fighter as it lies, before any
   * lift (on a thumbnail, `over`).
   *
   * The next screen starts to come in 1.1 s after the knockout
   * (battle/knockout-pause.ts): what matters is over by then.
   */
  full(
    behind: G,
    front: G,
    t: number,
    rich: boolean,
    body?: Readonly<Fallen>,
  ): void;
  /** How far off the ground the fallen fighter is held, in units. */
  lift?(t: number): number;
  /** How dark the fallen fighter is drawn (0..1), their light blown out. */
  dim?(t: number): number;
  /** How the fallen fighter is held (left out: they lie there as usual). */
  hold?(t: number): HeldFallen;
  /** They are gone when it ends, until the next round. */
  leaves?: boolean;
  cues: readonly KnockoutCue[];
  /** Seconds the small version takes. */
  groundLength: number;
  /**
   * The small version, for a knockout while others still fight: flat on the
   * ground, inside the fallen fighter's own footprint (GROUND_REACH), under
   * every danger zone and fighter. Never a ring or an even disc, which are
   * what a danger zone and a safe spot look like.
   */
  ground(g: G, t: number, rich: boolean): void;
  groundCues: readonly KnockoutCue[];
}
/** A fallen fighter of the usual size (they measure 37 to 56 across the
 * champions), lying where most do. */
export const USUAL: Readonly<Fallen> = {
  x: 6,
  y: -36,
  r: 46,
  edge: Array.from({ length: EDGE_STEPS }, () => 36),
  head: { x: 16, y: -28, r: 26, turn: 0.7, mouth: { x: 2, y: -14 } },
  color: 0xe08a52,
};
/** The small version's half width: inside the ring under a fighter (36 px). */
export const GROUND_REACH = 51;
/**
 * Where the small versions' pieces lie: x, y, size. Between the fallen
 * fighter's shadow (which would grey them: it is drawn over this layer) and
 * its ring, in two uneven clumps, so they never read as a ring of their own.
 */
export const STREWN: readonly [number, number, number][] = [
  [-39, 9, 6.6],
  [30, 18, 7],
  [-28, 19, 5],
  [43, 9, 5.2],
  [-44, -2, 4],
  [20, 25, 4],
  [-31, 28, 3.4],
  [38, -10, 3.6],
];
