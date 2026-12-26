/**
 * A fight played to a script (README.md here), for play.ts: each fighter is
 * told where to run and when to dash, cast or strike, as a player's thumbs
 * would, and the game's own rules do the rest. The bots only poke from a
 * standstill once they are calmed for film (footwork.ts).
 */
import { ULT_SLOT, type Input } from "../../../packages/shared/src/index";
import { FPS } from "./plan";

export type Place = [x: number, y: number];
/** Whom or what it turns to: the boss, a seat, or a spot of the court. */
export type Target = string | Place;
/** What a fighter does from second `at` of the film on (below 0: before it). */
export type Act = { at: number } & (
  | { run: Place }
  | { dash: Place }
  /** Runs there, and steps back to it whenever a blow has pushed it off, as
   * players close in again; `null`: it stops. */
  | { hold: Place | null }
  | { jump: true }
  | { cast: number; aim: Target }
  /** Swings at it whenever it stands; `null`: it stops. */
  | { strike: Target | null }
  /** Turns to it and keeps looking, without a swing. */
  | { look: Target }
);
/** One list each, in the order of the battle's fighters. */
export type Script = Act[][];

export const BOSS = "boss";
/** This near its goal (world units) a runner has arrived. */
const THERE = 8;
/** Pushed this far off the spot it holds, it steps back. */
const OFF = 16;
/** It comes to rest this long (ticks) before it swings, or it would turn
 * halfway. */
const SETTLE = 4;

type At = { x: number; y: number };

/** Where a target is now; a boss that is two is looked for in its first. */
export function placeOf(target: Target, players: any[]): At {
  if (typeof target !== "string") return { x: target[0], y: target[1] };
  const found = players.find((p) =>
    target === BOSS ? p.raidBoss : p.id === target,
  );
  if (!found) throw new Error(`script: nobody called "${target}" in the fight`);
  return found;
}

/** One seat's thumbs. */
class Player {
  private goal?: Place;
  private spot: Place | null = null;
  private foe: Target | null = null;
  private looks?: Target;
  private rests = 0;

  constructor(private readonly acts: Act[]) {}

  /** Its input for the tick that shows as frame `frame` of the film. */
  press(me: any, input: Input, frame: number, players: any[]): Input {
    const out: Input = {
      ...input,
      dx: 0,
      dy: 0,
      basic: false,
      skill: -1,
      dash: false,
      jump: false,
      ex: false,
    };
    const head = (to: Place) => {
      const far = Math.hypot(to[0] - me.x, to[1] - me.y) || 1;
      out.dx = (to[0] - me.x) / far;
      out.dy = (to[1] - me.y) / far;
    };
    for (const act of this.acts) {
      if (Math.round(act.at * FPS) !== frame) continue;
      if ("run" in act) this.goal = act.run;
      if ("hold" in act) {
        // On its way back to the spot it no longer holds, it stops.
        if (this.goal === this.spot) this.goal = undefined;
        this.spot = act.hold;
      }
      if ("strike" in act) this.foe = act.strike;
      if ("look" in act) this.looks = act.look;
      if ("jump" in act) out.jump = true;
      if ("dash" in act) {
        this.goal = act.dash;
        out.dash = true;
      }
      if ("cast" in act) {
        this.looks = act.aim;
        // It has saved the move up for this moment; an ultimate wants its meter
        // full, the others their cooldown over.
        if (act.cast === ULT_SLOT) me.ult = 100;
        else me.cooldowns[act.cast] = 0;
        out.skill = act.cast;
      }
    }
    if (
      this.spot &&
      !this.goal &&
      Math.hypot(this.spot[0] - me.x, this.spot[1] - me.y) > OFF
    )
      this.goal = this.spot;
    if (this.goal) {
      const [x, y] = this.goal;
      if (Math.hypot(x - me.x, y - me.y) > THERE) head(this.goal);
      else this.goal = undefined;
    }
    this.rests = this.goal ? 0 : this.rests + 1;
    if (this.foe && !this.goal) {
      this.looks = this.foe;
      out.basic = out.skill < 0 && this.rests > SETTLE;
    }
    const to =
      this.looks === undefined ? undefined : placeOf(this.looks, players);
    // With nobody to look at it looks where it goes, or went.
    const ahead = this.goal ? Math.atan2(out.dy, out.dx) : me.angle;
    out.aimX = to?.x ?? me.x + Math.cos(ahead) * 100;
    out.aimY = to?.y ?? me.y + Math.sin(ahead) * 100;
    return out;
  }
}

/** Has the seats of an arena play the script, over what their bots decide. */
export function playScript(
  arena: any,
  script: Script,
  seats: readonly string[],
  frame: () => number,
) {
  const players = new Map(
    script.map((acts, i) => [seats[i], new Player(acts)]),
  );
  const decide = arena.botInput.bind(arena);
  arena.botInput = (bot: any, input: Input) =>
    players.get(bot.id)?.press(bot, input, frame(), arena.players) ??
    decide(bot, input);
}
