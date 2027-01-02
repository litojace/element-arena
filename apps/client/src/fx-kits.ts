import type Phaser from "phaser";
import type { Ability, Projectile, Zone } from "@arena/shared";
import type { Part } from "./animation/assets";
import type { PartViews } from "./animation/part-point";
import { fromHere } from "./fx-engine";
import type { Facing } from "./animation/controller";
/**
 * Per-fighter effect kits. Each element module fills in the moves it draws;
 * skill-effects.ts looks a move up here first and falls back to its classic
 * drawing otherwise. Every size must come from the ability or the server
 * state passed in, so what players see matches what can hit them.
 */
export type G = Phaser.GameObjects.Graphics;
/** Run `draw(k)` every frame for `ms`, with k going 0 → 1. */
export type Shot = (ms: number, draw: (k: number) => void) => void;
/**
 * A hit's: `x`, `y` is where the struck body has got to by now, as far on as
 * a push has slid it since the hit. Draw what sits on the body there; what
 * flies off or lies on the floor stays where the hit landed.
 */
export type HitShot = (
  ms: number,
  draw: (k: number, x: number, y: number) => void,
) => void;
/**
 * Calls `draw(k)` now and on every frame after for `ms`, with k going 0 → 1,
 * then `done`. A tween's first frame only starts it (Phaser calls `onStart`,
 * not `onUpdate`), and the engine wipes its layers each frame, so that frame
 * is drawn here too: without it every effect blinks off for a frame.
 *
 * Begun from inside another tween (what an effect leaves when it ends), its
 * own tween starts in this very frame, and that draws it: drawing it now as
 * well would show it twice as dark for one frame.
 *
 * It is drawn from the spot of whatever began it (Fx.from).
 */
export function drawEachFrame(
  scene: Phaser.Scene,
  ms: number,
  drawing: (k: number) => void,
  done: () => void = () => undefined,
) {
  const draw = fromHere(scene, drawing);
  if (scene.tweens.processing !== true) draw(0);
  scene.tweens.addCounter({
    from: 0,
    to: 1,
    duration: ms,
    onStart: () => draw(0),
    onUpdate: (tween) => draw(tween.getValue() ?? 1),
    onComplete: fromHere(scene, done),
  });
}
/** Run `draw(k)` every frame for `ms` from inside a per-frame draw (zones). */
export const shotOn =
  (scene: Phaser.Scene): Shot =>
  (ms, draw) =>
    drawEachFrame(scene, ms, draw);
type Point = { x: number; y: number };
/** Where a fighter is drawn now, and which way its art faces (once drawn). */
export interface Drawn extends Point {
  looks?: Facing;
}
/** Where a landmark of a fighter's art is drawn now (FighterRig.partPoint). */
export type PartPoint = (
  id: string,
  part: Part,
  ax: number,
  ay: number,
  views?: PartViews,
) => Point | undefined;
/** Where a caster is drawn right now (smoothed, and predicted for your own fighter). */
export interface Follow {
  (): Point | undefined;
  /** Whom it follows: what a drawing held over frames is kept under. */
  id?: string;
  /**
   * Where a landmark of its art is drawn now: (ax, ay) on the front art's
   * 200×190 canvas, turned and posed with it. An effect that leaves a paw or
   * a tail starts here, never at a guessed offset. Undefined while the art
   * loads: fall back to the body. Read it through fx-bits/landmarks.ts, which
   * also knows where it is from the side and the back.
   */
  part?: (
    part: Part,
    ax: number,
    ay: number,
    views?: PartViews,
  ) => Point | undefined;
  /** Which way its art faces now: a caster may turn while its move plays. */
  looks?: () => Facing | undefined;
  /**
   * Asked each frame a move draws its caster's mallet grown for a blow: the
   * small one in the paw fades out meanwhile (animation/held-mallet.ts).
   */
  swings?: () => void;
}
export interface FxKit {
  projectile?: Record<string, (g: G, pr: Projectile, now: number) => void>;
  zone?: Record<string, (g: G, z: Zone, progress: number, now: number) => void>;
  windup?: Record<
    string,
    (
      g: G,
      a: Ability,
      x: number,
      y: number,
      angle: number,
      aimX: number,
      aimY: number,
      color: number,
      k: number,
      now: number,
      at?: Follow,
    ) => void
  >;
  channel?: Record<
    string,
    (
      g: G,
      a: Ability,
      x: number,
      y: number,
      angle: number,
      color: number,
      now: number,
      at?: Follow,
    ) => void
  >;
  cast?: Record<
    string,
    (
      scene: Phaser.Scene,
      a: Ability,
      x: number,
      y: number,
      angle: number,
      color: number,
      shot: Shot,
      /** Where the caster is drawn now, for strikes that stay attached to it. */
      at?: Follow,
    ) => void
  >;
  impact?: Record<
    string,
    (
      scene: Phaser.Scene,
      a: Ability,
      x: number,
      y: number,
      color: number,
      shot: Shot,
      /** Where the caster is drawn now, for a landing of its own (a blink). */
      at?: Follow,
    ) => void
  >;
  beam?: Record<
    string,
    (
      scene: Phaser.Scene,
      a: Ability,
      x: number,
      y: number,
      tx: number,
      ty: number,
      color: number,
      shot: Shot,
      /** Where the caster is drawn now. */
      at?: Follow,
    ) => void
  >;
  /** Keyed by lower-case element name. */
  hit?: Record<
    string,
    (
      scene: Phaser.Scene,
      x: number,
      y: number,
      color: number,
      shot: HitShot,
    ) => void
  >;
}
export function mergeKits(kits: FxKit[]): Required<FxKit> {
  const out: Required<FxKit> = {
    projectile: {},
    zone: {},
    windup: {},
    channel: {},
    cast: {},
    impact: {},
    beam: {},
    hit: {},
  };
  for (const kit of kits)
    for (const key of Object.keys(out) as (keyof FxKit)[])
      Object.assign(out[key], kit[key] ?? {});
  return out;
}
export const ease = (k: number) => 1 - (1 - k) ** 3;
export const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
export const TAU = Math.PI * 2;
/**
 * How far through its life a zone is (0 → 1), from what the server sent: the
 * drawn progress is measured against the ability's duration, which a zone's
 * own life (until − born) may not match (Thunderstorm's bolts).
 */
export function lifeOf(z: Zone, progress: number) {
  const life = Math.max(
    0.01,
    z.until - (z.born ?? z.until - z.ability.duration),
  );
  const left = Math.max(0, (1 - progress) * z.ability.duration);
  return Math.max(0, Math.min(1, 1 - left / life));
}
/**
 * A height in the sky over ground `y` that stays on screen: `high` px up,
 * but no higher than below the top of the view's HUD row (84 CSS px: the
 * score badge and its note; a phone's follow camera shows only about 370
 * world px above its fighter), and never lower than `low` px up.
 */
export function skyOver(scene: Phaser.Scene, y: number, high = 300, low = 110) {
  const cam = scene.cameras?.main,
    top = cam?.worldView?.y,
    num = (v: unknown) => (typeof v === "number" && v > 0 ? v : 1),
    // CSS px → world px: the canvas's CSS scale, then the camera's zoom.
    perCss = 1 / Math.max(0.05, num(scene.scale?.zoom) * num(cam?.zoom));
  return typeof top === "number" && Number.isFinite(top)
    ? Math.min(y - low, Math.max(y - high, top + 84 * perCss))
    : y - high;
}
