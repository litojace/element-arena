import type { Acting } from "./acting";
import type { RaidLoadout } from "../../../../packages/shared/src/raid";
import type { Gaze } from "../art/story-faces";
import type { AnyMood } from "../creature-design";
export type Facing = "up" | "down" | "left" | "right";

export type AnimationState =
  | "idle"
  | "blink"
  | "walk"
  | "run"
  | "basic"
  | "skill0"
  | "skill1"
  | "skill2"
  | "skill3"
  | "dash"
  | "jump"
  | "land"
  | "hurt"
  | "defeat"
  | "victory"
  | "beaten"
  | "wave"
  | "sit";
const priority: Record<AnimationState, number> = {
  idle: 0,
  blink: 1,
  walk: 2,
  run: 3,
  sit: 5,
  wave: 10,
  victory: 15,
  beaten: 15,
  basic: 50,
  skill0: 55,
  skill1: 55,
  skill2: 55,
  skill3: 55,
  jump: 60,
  land: 61,
  dash: 70,
  hurt: 80,
  defeat: 100,
};
/**
 * How long an attack holds the whole body before running takes over again
 * (ms). Moving while casting is allowed (the server never roots a caster),
 * so once the throw has visibly happened the legs go back to running
 * instead of sliding in a planted pose until the move's end (a breath
 * attack lasts seconds). Standing still, the move plays out in full.
 */
export const RUN_THROUGH_AFTER: Partial<Record<AnimationState, number>> = {
  basic: 140,
  skill0: 240,
  skill1: 240,
  skill2: 240,
  skill3: 380,
};
/** What a winner does once it has celebrated: it stands and waves now and then
 *  (the results' stage), `turn` s after the first of its team, or only stands
 *  (a fight). */
export interface Settles {
  then: "waves" | "stands";
  turn?: number;
}
export interface AnimationPose {
  /** Equipped raid appearance (skin and entrance affect the rig). */
  look?: RaidLoadout;
  /** Shop skin worn by this champion (with its Awakening stage). */
  skin?: { skin: string; stage?: number } | null;
  /** Extra Mythical ambient particles allowed (at most two living fighters). */
  ambient?: boolean;
  /** The light a Mythical holds breathes (High, and the menus' stages). */
  livingLights?: boolean;
  /** A stage that draws one still frame (Reduce motion in the menus): an
   *  Entrance or Victory shows at full strength, with no frames to fade in. */
  oneFrame?: boolean;
  /** Low graphics: entrances and finales without their extras. */
  plain?: boolean;
  /** Without a worn scene's furthest row (battle-quality.ts, backRows). */
  noBackRow?: boolean;
  hp: number;
  speed: number;
  angle: number;
  /**
   * It walks away from us, in depth (a story comic's road), which its place on
   * the picture can't tell: how far it has gone over the ground, rig units,
   * and how long it takes over a step, s.
   */
  treads?: { gone: number; every: number };
  /** The way it goes, where that isn't the way it faces: it walks backwards
   *  in a fight. Its trail lies behind this (skins/trail-back.ts). */
  moveAngle?: number;
  dash: boolean;
  jump: boolean;
  victory?: boolean;
  charging?: boolean;
  /** What it charges is its ultimate, not an ordinary skill. */
  chargingUlt?: boolean;
  /** The ultimate is charged: a focused look and a glow. */
  ultReady?: boolean;
  /**
   * A face chosen by the caller instead of the one the state brings
   * (expressionFor): a story comic's actor changing mood in its panel.
   * Unset everywhere else, so fights and stages keep their own faces.
   */
  mood?: AnyMood;
  /** Where its eyes look, on the reader's screen (a story comic). */
  gaze?: Gaze;
  /** A new face comes behind a blink (face-change.ts), as a comic's do. */
  easesFace?: boolean;
  /** How far open its eyes are, 0 to 1, as its head turns (a story comic). */
  lids?: number;
  /**
   * Of its skin, only what it wears or holds: no aura, floor ring, motes,
   * trail, glints or scene (a story comic; skins/worn-fx.ts). Unset elsewhere.
   */
  wornOnly?: boolean;
  /** A floating champion stands on the ground (the results' stage, where it
   *  shares a line with fighters who stand), as Reduce motion shows it. */
  landed?: boolean;
  /** Its victory plays once, and then it settles (calm-ending.ts). */
  settles?: Settles;
  /**
   * Only the champion and what it wears, none of its skin's effects: a
   * shadow on a wall (a story comic).
   */
  noEffects?: boolean;
  /**
   * Nothing flies off it: no spark, ember or dust, which come at random. A
   * comic's still that its figure is measured by (comic-actors.ts).
   */
  noSparks?: boolean;
  /**
   * Seen close (a story comic): a puff of smoke or dust has a soft edge. At a
   * fight's size a flat disc looks the same, and costs a phone less.
   */
  softPuffs?: boolean;
  /** Round intro (countdown): each fighter greets with its own wave. */
  greet?: boolean;
  /** The fight is on: a scene still playing leaves at once. */
  fighting?: boolean;
  /** Asleep where it stands: its eyes stay shut (a story comic). */
  asleep?: boolean;
  /** Sitting on the ground (a story comic; champion-sits.ts). */
  sit?: boolean;
  /**
   * How far what grows on its head leans (Pangrove's sprout), radians, to
   * the viewer's right over 0 (a story comic).
   */
  crest?: number;
  /** Its tail is held by something and doesn't sway: this many radians over
   *  where it rests (a story comic's two stuck by their tails). */
  tailHeld?: number;
  /** How strongly its tail glows, 0 to 1: a magnet at work (a story comic's
   *  Coilemur; tail-charge.ts). */
  tailCharge?: number;
  /** How far all of it leans, radians: its tail stays on the ground (a story
   *  comic; the First Tussle's bump). */
  lean?: number;
  /** Side on, its arms hang: what it holds points at the ground, not ahead
   *  (a story comic's close-up). */
  armsLow?: boolean;
  /**
   * How far the near arm swings out with what it holds, radians, over its
   * pose (a story comic: Astrabun holds its mallet out to someone).
   */
  reach?: number;
  /** The same of its other arm, whose paw holds nothing of its own. */
  offer?: number;
  /** Both its paws are round something before its belly (a story comic). */
  hugs?: boolean;
  /** Radians its head leans on its neck, clockwise, its body still (a story
   *  comic). */
  headLean?: number;
  /** What its arms and body do as it talks (a story comic). */
  acting?: Acting;
  /** Its seat is in the air, not on the ground: who floats (champion-sits.ts,
   *  floatOf) meditates on its hanging legs (a story comic). */
  meditates?: boolean;
  /** Shell Up: pulled into the shell, so only the shell shows. */
  shell?: boolean;
  /** Underground (Tunnel): how far its mound has churned, and where it heads. */
  mound?: { churn: number; heading: number };
  /** A move swings its mallet grown large: the one in its paw is put away. */
  swinging?: boolean;
  /** A tint over the whole fighter (Spire Echoes), and the one it flashes when hit. */
  tint?: number;
  hurtTint?: number;
  /**
   * A flat colour laid over the whole fighter at `alpha` (zone 3's Echoes:
   * pale ghosts that lift their dark outlines off the dark court). Normal
   * blending, the fighter's own silhouette: no glow.
   */
  wash?: { color: number; alpha: number };
}
export function facing(angle: number): Facing {
  return Math.abs(Math.cos(angle)) > Math.abs(Math.sin(angle))
    ? Math.cos(angle) > 0
      ? "right"
      : "left"
    : Math.sin(angle) > 0
      ? "down"
      : "up";
}
export class AnimationController {
  state: AnimationState = "idle";
  started = 0;
  until = 0;
  /** The skill3 pose it holds is a wind-up: nothing has gone off yet. */
  windingUp = false;
  /** When its ultimate last went off, whatever pose it held then. */
  ultimateAt = -Infinity;
  /** Its ultimate's wind-up, shown on the press, lasts until then. */
  private ultWindsUpTo = -Infinity;
  private lastEvent = -1;
  trigger(
    state: AnimationState,
    now: number,
    duration = 300,
    eventId?: number,
  ) {
    if (eventId !== undefined) {
      if (eventId <= this.lastEvent) return false;
      this.lastEvent = eventId;
    }
    if (state === "skill3") this.ultimateAt = now;
    return this.enter(state, now, duration);
  }
  /**
   * A wind-up shown on the press, before the server's charge arrives: the
   * ultimate's pose, whichever skill it is (as `charging` shows it).
   */
  windUp(ultimate: boolean, now: number, duration: number) {
    if (!this.enter("skill3", now, duration)) return false;
    this.windingUp = true;
    if (ultimate) this.ultWindsUpTo = this.until;
    return true;
  }
  /** Its ultimate is winding up: by the server, or shown on the press. */
  ultimateWindsUp(pose: Pick<AnimationPose, "chargingUlt">, now: number) {
    return !!pose.chargingUlt || (this.windingUp && now < this.ultWindsUpTo);
  }
  private enter(state: AnimationState, now: number, duration: number) {
    if (now < this.until && priority[state] < priority[this.state])
      return false;
    this.state = state;
    this.started = now;
    this.until = now + duration;
    this.windingUp = false;
    return true;
  }
  update(pose: AnimationPose, now: number, runThreshold: number) {
    if (pose.hp <= 0) {
      if (this.state !== "defeat") this.trigger("defeat", now, Infinity);
      return this.state;
    }
    if (this.state === "defeat") {
      this.until = 0;
      this.state = "idle";
    }
    if (
      (this.state === "wave" || this.state === "victory") &&
      (pose.speed > 12 || pose.dash || pose.jump || pose.charging)
    )
      this.until = 0;
    const runThrough = RUN_THROUGH_AFTER[this.state];
    if (
      runThrough !== undefined &&
      !pose.charging &&
      pose.speed > runThreshold &&
      now - this.started >= runThrough
    )
      this.until = 0;
    if (now < this.until) return this.state;
    const next: AnimationState = pose.dash
      ? "dash"
      : pose.jump
        ? "jump"
        : pose.charging
          ? "skill3"
          : pose.speed > runThreshold
            ? "run"
            : pose.speed > 12
              ? "walk"
              : pose.victory
                ? "victory"
                : pose.greet
                  ? "wave"
                  : pose.sit
                    ? "sit"
                    : "idle";
    if (this.state !== next) {
      this.state = next;
      this.started = now;
      // Only a charge brings the skill3 pose here: a cast triggers it.
      this.windingUp = next === "skill3";
    }
    return this.state;
  }
  /** End this move early (a predicted cast the server refused). */
  cancel(state: AnimationState) {
    if (this.state === state) this.until = 0;
  }
  reset() {
    this.state = "idle";
    this.started = 0;
    this.until = 0;
    this.windingUp = false;
    this.ultimateAt = -Infinity;
    this.ultWindsUpTo = -Infinity;
    this.lastEvent = -1;
  }
}
