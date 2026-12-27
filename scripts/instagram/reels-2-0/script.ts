/**
 * A fight played to a script (README.md here), for play.ts: each fighter is
 * told where to run and when to dash, cast or strike, as a player's thumbs
 * would, and the game's own rules do the rest. The bots only poke from a
 * standstill once they are calmed for film (footwork.ts).
 */
import { facing } from "../../../apps/client/src/animation/controller";
import {
  CHARACTERS,
  RULES,
  ULT_SLOT,
  type CharacterId,
  type Input,
} from "../../../packages/shared/src/index";
import { FPS } from "./plan";
import { Skirmisher, type At, type Ready } from "./skirmish";
import { bodyOf, type Body } from "./standing";

export type Place = [x: number, y: number];
/** Whom or what it turns to: the boss, a seat, or a spot of the court. */
export type Target = string | Place;
/** What a fighter does from second `at` of the film on (below 0: before it). */
export type Act = { at: number } &
  /** `exactly`: it slows down onto the very spot, to go on from there just as
   * another take did. */
  (
    | { run: Place; exactly?: true }
    | { dash: Place }
    | { jump: true }
    | { cast: number; aim: Target }
    /** Swings at it whenever it stands; `null`: it stops. */
    | { strike: Target | null }
    /** Turns to it and keeps looking, without a swing; `null`: it looks where it
     * goes again. */
    | { look: Target | null }
    /** From then on it fights its `foe` (the boss) round this spot, `roam` world
     * units about it, between whatever else it is told (skirmish.ts); `null`:
     * it stops, and does only what it is told. */
    | { fight: Place; roam?: number; foe?: Target }
    | { fight: null }
  );
/** One list each, in the order of the battle's fighters. */
export type Script = Act[][];

export const BOSS = "boss";
/** This near its goal (world units) a runner has arrived. */
const THERE = 8;
/** One told to be there exactly slows down from this far off, and is there
 * within this (world units). */
const EXACT = { slows: 45, there: 0.002 };
/** It comes to rest this long (ticks) before it swings, or it would turn
 * halfway. */
const SETTLE = 4;
/** How far a skirmisher strays from its ground, unless told. */
const ROAM = 95;
/** Before a cast a skirmisher ends its run this early, and its fire (ticks);
 * after it, it stands by its move this long. */
const CASTS = { steady: 24, holds: 6, stays: 9 };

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
  private exactly = false;
  private foe: Target | null = null;
  private looks?: Target;
  private rests = 0;
  private ground?: { at: At; roam: number; foe: Target };
  private cast = -Infinity;
  private readonly skirmisher: Skirmisher;

  constructor(
    private readonly acts: Act[],
    roll: () => number,
  ) {
    this.skirmisher = new Skirmisher(roll);
  }

  /** Where it is off to, if anywhere. */
  heads(): At | undefined {
    return this.goal
      ? { x: this.goal[0], y: this.goal[1] }
      : this.skirmisher.heads;
  }

  /** Its input for the tick that shows as frame `frame` of the film. `under`:
   * the boss is under water, where no blow reaches it; `body`: how far that
   * boss hides who stands by it. */
  press(
    me: any,
    input: Input,
    frame: number,
    players: any[],
    others: At[] = [],
    { under = false, body }: { under?: boolean; body?: Body } = {},
  ): Input {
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
      const pace = this.exactly ? Math.min(1, far / EXACT.slows) : 1;
      out.dx = ((to[0] - me.x) / far) * pace;
      out.dy = ((to[1] - me.y) / far) * pace;
    };
    for (const act of this.acts) {
      if (Math.round(act.at * FPS) !== frame) continue;
      if ("fight" in act)
        this.ground = act.fight
          ? {
              at: at(act.fight),
              roam: act.roam ?? ROAM,
              foe: act.foe ?? BOSS,
            }
          : undefined;
      if ("run" in act) {
        this.send(act.run, frame);
        this.exactly = !!act.exactly;
      }
      if ("strike" in act) this.foe = act.strike;
      if ("look" in act) this.looks = act.look ?? undefined;
      if ("jump" in act) out.jump = true;
      if ("dash" in act) {
        this.goal = act.dash;
        this.exactly = false;
        if (this.ground) this.ground.at = at(act.dash);
        out.dash = true;
      }
      if ("cast" in act) {
        this.looks = act.aim;
        this.cast = frame;
        // It has saved the move up for this moment; an ultimate wants its meter
        // full, the others their cooldown over.
        if (act.cast === ULT_SLOT) me.ult = 100;
        else me.cooldowns[act.cast] = 0;
        out.skill = act.cast;
      }
    }
    if (this.goal) {
      const [x, y] = this.goal;
      const there = this.exactly ? EXACT.there : THERE;
      if (Math.hypot(x - me.x, y - me.y) > there) head(this.goal);
      else this.goal = undefined;
    }
    this.rests = this.goal ? 0 : this.rests + 1;
    if (this.foe && !this.goal) {
      this.looks = this.foe;
      out.basic = out.skill < 0 && this.rests > SETTLE;
    }
    if (this.ground && !this.goal && !this.casts(me, frame)) {
      const fights = this.skirmish(me, frame, players, others, body);
      return { ...out, ...fights, basic: fights.basic && !under };
    }
    const to =
      this.looks === undefined ? undefined : placeOf(this.looks, players);
    // With nobody to look at it looks where it goes, or went.
    const ahead = this.goal ? Math.atan2(out.dy, out.dx) : me.angle;
    out.aimX = to?.x ?? me.x + Math.cos(ahead) * 100;
    out.aimY = to?.y ?? me.y + Math.sin(ahead) * 100;
    // Its next blow follows on from the way it looks now.
    const angle = Math.atan2(out.aimY - me.y, out.aimX - me.x);
    this.skirmisher.takeOver(facing(angle), frame);
    return out;
  }

  /** Off to a spot; a skirmisher fights on from there. */
  private send(place: Place, frame: number) {
    if (!this.ground) this.goal = place;
    else {
      this.ground.at = at(place);
      this.skirmisher.send(at(place), frame);
    }
  }

  /** Whether it winds a move up, or stands by it as it goes off. */
  private casts(me: any, frame: number) {
    return !!me.charge || frame - this.cast < CASTS.stays;
  }

  /** Its thumbs know what is coming: no run that the next act cuts short, and
   * no blow that a cast does. */
  private ready(frame: number): Ready {
    const left = (does: (act: Act) => boolean) =>
      Math.min(
        ...this.acts
          .filter(does)
          .map((act) => Math.round(act.at * FPS) - frame)
          .filter((ticks) => ticks >= 0),
      );
    if (left((act) => "cast" in act) <= CASTS.holds) return "holds";
    const moves = (act: Act) => "cast" in act || "dash" in act || "run" in act;
    return left(moves) <= CASTS.steady ? "steady" : "free";
  }

  private skirmish(
    me: any,
    frame: number,
    players: any[],
    others: At[],
    body?: Body,
  ) {
    const { basic } = CHARACTERS[me.character as CharacterId];
    const { foe, ...ground } = this.ground!;
    const { x, y } = placeOf(foe, players);
    const steps = this.skirmisher.move(
      me,
      { x, y, body },
      { ...ground, reach: basic.range - RULES.radius / 2 },
      others,
      frame,
      this.ready(frame),
    );
    return {
      dx: steps.dx,
      dy: steps.dy,
      aimX: me.x + Math.cos(steps.aim) * AHEAD,
      aimY: me.y + Math.sin(steps.aim) * AHEAD,
      basic: steps.fires,
    };
  }
}
const at = ([x, y]: Place): At => ({ x, y });
/** How far off a skirmisher aims (world units). */
const AHEAD = 200;

/** Its seat's own dice (mulberry32), the same ones for each seed. */
function dice(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Has the seats of an arena play the script, over what their bots decide. */
export function playScript(
  arena: any,
  script: Script,
  seats: readonly string[],
  frame: () => number,
  seed = 1,
) {
  const players = new Map(
    script.map((acts, i) => [
      seats[i],
      new Player(acts, dice(seed * 1009 + i)),
    ]),
  );
  const decide = arena.botInput.bind(arena);
  const others = (seat: string): At[] =>
    [...players].flatMap(([id, player]) => {
      if (id === seat) return [];
      const heads = player.heads();
      const now = arena.players.find((p: any) => p.id === id);
      return heads ? [now, heads] : [now];
    });
  arena.botInput = (bot: any, input: Input) =>
    players
      .get(bot.id)
      ?.press(bot, input, frame(), arena.players, others(bot.id), {
        under: !!arena.raid?.submerged,
        body: bodyOf(arena.raid?.boss),
      }) ?? decide(bot, input);
}
