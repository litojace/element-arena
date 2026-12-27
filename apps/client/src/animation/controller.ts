import type { RaidLoadout } from "../../../../packages/shared/src/raid";
import type { Mood } from "../creature-design";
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
/** How a knockout finish holds the fallen fighter, each 0..1 (a finish's
 * `hold`, skins/knockout/finish.ts). Looks only. */
export interface HeldFallen {
  /** Drawn solid; at 0 as faded as a fallen fighter usually is. */
  solid?: number;
  /** Shown at all: below 1 they fade away with the finish. */
  shown?: number;
  /** Set: they never fall over, but sit facing you, their eyes this shut. */
  asleep?: number;
  /** Sitting: how far the head has drooped (below 0: tipped back). */
  nod?: number;
}
export interface AnimationPose {
  /** Equipped raid appearance (skin and entrance affect the rig). */
  look?: RaidLoadout;
  /** Shop skin worn by this champion (with its Awakening stage). */
  skin?: { skin: string; stage?: number } | null;
  /** Extra Mythical ambient particles allowed (at most two living fighters). */
  ambient?: boolean;
  /** A stage that draws one still frame (Reduce motion in the menus): an
   *  Entrance or Victory shows at full strength, with no frames to fade in. */
  oneFrame?: boolean;
  /** Low graphics: entrances and finales without their extras. */
  plain?: boolean;
  hp: number;
  speed: number;
  angle: number;
  dash: boolean;
  jump: boolean;
  victory?: boolean;
  charging?: boolean;
  /** The ultimate is charged: a focused look and a glow. */
  ultReady?: boolean;
  /**
   * A face chosen by the caller instead of the one the state brings
   * (expressionFor): a story comic's actor changing mood in its panel.
   * Unset everywhere else, so fights and stages keep their own faces.
   */
  mood?: Mood;
  /**
   * false: the skin draws nothing on the ground (its rings), a story
   * comic's painted road (skin-fx.ts, FxContext.noGround). Unset elsewhere.
   */
  skinGround?: boolean;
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
  /**
   * How far the near arm swings out with what it holds, radians, over its
   * pose (a story comic: Astrabun holds its mallet out to someone).
   */
  reach?: number;
  /** The same of its other arm, whose paw holds nothing of its own. */
  offer?: number;
  /** Shell Up: pulled into the shell, so only the shell shows. */
  shell?: boolean;
  /** Underground (Tunnel): how far its mound has churned, and where it heads. */
  mound?: { churn: number; heading: number };
  /** Knocked out under a finish that holds the fighter its own way. */
  fallen?: HeldFallen;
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
    if (now < this.until && priority[state] < priority[this.state])
      return false;
    this.state = state;
    this.started = now;
    this.until = now + duration;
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
    this.lastEvent = -1;
  }
}
