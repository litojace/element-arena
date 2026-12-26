/**
 * How a filmed fighter fights on (README.md here, "A real fight"), for
 * script.ts: it is never a statue. It fires at its foe as fast as the game
 * lets it while it steps in on a slant, then runs back or across to fresh
 * ground, and comes in again. With its foe in reach all the way it fires on as
 * it runs, facing it (the game's back-step, steady-facing.ts). The game's own
 * bots do the same, but turn and double back too often to film.
 */
import {
  facing,
  type Facing,
} from "../../../apps/client/src/animation/controller";
import { RULES, blocked } from "../../../packages/shared/src/index";
import { behindBoss, type Body } from "./standing";

export type At = { x: number; y: number };
/** Its foe; one that is wider than most says how far it hides who is there. */
export type Foe = At & { body?: Body };
export type Ground = {
  /** The middle of the ground it fights on, and how far it strays from it. */
  at: At;
  roam: number;
  /** How far its basic attack reaches. */
  reach: number;
};
/** Its next cast is near: it starts no run any more, or holds its fire too. */
export type Ready = "free" | "steady" | "holds";
export type Steps = { dx: number; dy: number; aim: number; fires: boolean };

/** In ticks, 30 a second. */
const TICKS = {
  /** It looks one way at least this long: the game draws a turn up to 0.1 s
   * late (steady-facing.ts), so more than CALM.held in turns.ts. */
  held: 14,
  /** It plants its feet this long to turn: its way must not swing through
   * another facing, nor a blow go off before it has turned. */
  plant: 5,
  /** It stands this long before it goes back the way it came (turns.ts,
   * countReversals). */
  back: 8,
  /** The longest run. */
  run: 45,
  /** It presses on this long at least, and at most, before it runs again. */
  press: [42, 75],
  /** It looks for free ground again after this long. */
  again: 6,
} as const;
/** A turn this wide (radians) takes it back the way it came. */
const BACK = 1.8;
/** Its pace while it fires (a share of its speed): a strafe, not a run. */
const PACE = 0.55;
/** A run goes at least this far, or it would turn back at once. */
const RUN = 105;
/** With its foe in reach all the way it never turns from it, so it may stroll:
 * at least this far, at this pace till it is far enough for a run. */
const STROLL = { least: 45, pace: 0.7 };
/** Strolling round its foe it goes this far about it (radians). */
const ROUND = { least: 0.35, more: 0.55 };
/** One whose basic reaches this far is an archer (world units). */
const FLIES = 300;
/** This near a goal it is there (world units). */
const THERE = 10;
/** Room it keeps to the others, to the boss (one whose blows fly keeps
 * more), and to a wall. */
const APART = { friend: 78, foe: 112, archer: 190, wall: RULES.radius + 14 };
const QUARTER = Math.PI / 4;
/** A way must be this far inside a facing's edge to be that facing, and its
 * foe this far past the edge to turn it. */
const EDGE = { inside: 0.1, past: 0.16 };
const MIDDLE: Record<Facing, number> = {
  right: 0,
  down: Math.PI / 2,
  left: Math.PI,
  up: -Math.PI / 2,
};

const turn = (a: number, b: number) =>
  Math.atan2(Math.sin(a - b), Math.cos(a - b));
const wayTo = (from: At, to: At) => Math.atan2(to.y - from.y, to.x - from.x);
const far = (a: At, b: At) => Math.hypot(a.x - b.x, a.y - b.y);
const off = (angle: number, side: Facing) => turn(angle, MIDDLE[side]);
/** An angle held inside a facing, so that it never flickers over the edge. */
const within = (angle: number, side: Facing) => {
  const edge = QUARTER - EDGE.inside;
  return MIDDLE[side] + Math.max(-edge, Math.min(edge, off(angle, side)));
};
const ahead = (way: number, pace: number) => ({
  dx: Math.cos(way) * pace,
  dy: Math.sin(way) * pace,
});

/** Whether the straight way there is free of walls and pillars. */
function open(from: At, to: At) {
  const steps = Math.ceil(far(from, to) / 12);
  return Array.from({ length: steps }, (_, i) => (i + 1) / steps).every(
    (t) =>
      !blocked(
        from.x + (to.x - from.x) * t,
        from.y + (to.y - from.y) * t,
        APART.wall,
      ),
  );
}

export class Skirmisher {
  private side?: Facing;
  /** The tick it last turned on, and the one its step or run began on. */
  private turned = -TICKS.held;
  private since = 0;
  /** Where it runs to, and whether it was told to: then it goes all the way. */
  private goal?: At;
  private told = false;
  /** On this run it fires on, facing its foe; undefined until it sets off. */
  private guns?: boolean;
  private pace = 1;
  private patience = 0;
  /** The way it last walked, and when. */
  private walked?: { way: number; tick: number };
  /** Which edge of its facing it strafes along, and for how long yet. */
  private swing = 1;
  private swings = 0;

  /** `roll`: 0 to 1, its seat's own dice. */
  constructor(private readonly roll: () => number) {
    this.patience = this.nextPatience();
  }

  /** Where it is off to: the others keep clear of that too. */
  get heads() {
    return this.goal;
  }

  /** It was told to do something else, and carries on from there. */
  takeOver(side: Facing, tick: number) {
    this.look(side, tick);
    this.goal = undefined;
    this.since = tick;
  }

  /** Sends it off to a spot, now. */
  send(goal: At, tick: number) {
    this.setOff(goal, tick);
    this.told = true;
  }

  private setOff(goal: At, tick: number) {
    this.goal = goal;
    this.told = false;
    this.guns = undefined;
    this.since = tick;
  }

  /** One tick of it. `others`: where its friends are and head for. */
  move(
    me: At,
    foe: Foe,
    ground: Ground,
    others: At[],
    tick: number,
    ready: Ready,
  ): Steps {
    const steps = this.wish(me, foe, ground, others, tick, ready);
    if (!steps.dx && !steps.dy) return steps;
    const way = Math.atan2(steps.dy, steps.dx);
    const last = this.walked;
    if (
      last &&
      tick - last.tick < TICKS.back &&
      Math.abs(turn(way, last.way)) > BACK
    )
      return { ...steps, dx: 0, dy: 0 };
    this.walked = { way, tick };
    return steps;
  }

  /** What it would do if it could turn round on the spot. */
  private wish(
    me: At,
    foe: Foe,
    { at, roam, reach }: Ground,
    others: At[],
    tick: number,
    ready: Ready,
  ): Steps {
    const run = this.run(me, foe, reach, tick, ready);
    if (run) return run;
    const stands = this.stand(me, foe, reach, tick, ready);
    const side = this.side!;
    const planted = tick - this.turned >= TICKS.plant;
    if (ready === "holds" || !planted) return stands;
    const held = tick - this.turned >= TICKS.held;
    const near = far(me, foe) <= reach;
    const apart = reach > FLIES ? APART.archer : APART.foe;
    const pressed = tick - this.since;
    // Off its ground, or with nothing in reach there: it does not wait.
    const strayed =
      far(me, at) > roam && (!near || pressed >= TICKS.press[0] / 2);
    if (ready === "free" && held && (pressed >= this.patience || strayed)) {
      // Off its ground, its foe out of reach: back home if nothing better.
      const goal =
        this.pick(me, foe, { at, roam, reach }, apart, others) ??
        (strayed && !near && open(me, at) ? at : undefined);
      if (goal) {
        this.setOff(goal, tick);
        return this.run(me, foe, reach, tick, ready) ?? stands;
      }
      // Nowhere to go: it presses on, and looks again in a moment.
      this.patience = pressed + TICKS.again;
    }
    // Too far for its blows: straight in, but never off its ground.
    if (!near && far(me, at) <= roam)
      return { ...stands, ...ahead(stands.aim, 1) };
    if (!near) return stands;
    const slant = this.slant(me, foe, side, others, at, apart);
    return slant === undefined ? stands : { ...stands, ...ahead(slant, PACE) };
  }

  /** On its spot, facing its foe, and firing if it is in reach. */
  private stand(
    me: At,
    foe: Foe,
    reach: number,
    tick: number,
    ready: Ready,
  ): Steps {
    const wants = wayTo(me, foe);
    const facesFoe =
      this.side !== undefined &&
      Math.abs(off(wants, this.side)) < QUARTER + EDGE.past;
    const held = tick - this.turned >= TICKS.held;
    if (this.side === undefined || (!facesFoe && held))
      this.look(facing(wants), tick);
    const planted = tick - this.turned >= TICKS.plant;
    const near = far(me, foe) <= reach;
    return {
      dx: 0,
      dy: 0,
      aim: within(wants, this.side!),
      fires: planted && near && ready !== "holds" && facesFoe,
    };
  }

  /** On its way to fresh ground, till it is there. */
  private run(
    me: At,
    foe: Foe,
    reach: number,
    tick: number,
    ready: Ready,
  ): Steps | undefined {
    if (!this.goal) return undefined;
    const ran = tick - this.since;
    const longest = this.told || ready === "free" ? TICKS.run : TICKS.held;
    if (far(me, this.goal) <= THERE || ran >= longest + TICKS.plant) {
      this.goal = undefined;
      this.since = tick;
      this.patience = this.nextPatience();
      return undefined;
    }
    const way = wayTo(me, this.goal);
    if (this.guns === undefined) {
      this.guns = far(me, foe) <= reach && far(this.goal, foe) <= reach;
      this.pace = this.guns && far(me, this.goal) < RUN ? STROLL.pace : 1;
      if (!this.guns) this.look(facing(way), tick);
    }
    if (this.guns)
      return {
        ...this.stand(me, foe, reach, tick, ready),
        ...ahead(way, this.pace),
      };
    const planted = tick - this.turned >= TICKS.plant;
    return { ...ahead(way, planted ? 1 : 0), aim: way, fires: false };
  }

  private look(side: Facing, tick: number) {
    if (side !== this.side) this.turned = tick;
    this.side = side;
  }

  private nextPatience() {
    const [least, most] = TICKS.press;
    return least + Math.floor(this.roll() * (most - least));
  }

  /** The way it steps while it fires: inside its facing, so it never turns,
   * past the foe, and never into it, behind it or into a friend. */
  private slant(
    me: At,
    foe: Foe,
    side: Facing,
    others: At[],
    home: At,
    apart: number,
  ) {
    if (--this.swings <= 0) {
      this.swings = 14 + Math.floor(this.roll() * 14);
      // Back towards the middle of its ground, more often than not.
      const to = Math.sign(off(wayTo(me, home), side)) || 1;
      this.swing = this.roll() < 0.7 ? to : -to;
    }
    const clear = (at: At, room: number, end: At) =>
      far(end, at) > room || far(end, at) > far(me, at);
    return [this.swing, -this.swing]
      .map((s) => MIDDLE[side] + s * (QUARTER - EDGE.inside))
      .find((way) => {
        const end = {
          x: me.x + Math.cos(way) * 30,
          y: me.y + Math.sin(way) * 30,
        };
        return (
          !blocked(end.x, end.y, APART.wall) &&
          (!behindBoss(end, [foe]) || behindBoss(me, [foe])) &&
          clear(foe, apart, end) &&
          others.every((o) => clear(o, APART.friend, end))
        );
      });
  }

  /** Fresh ground to go to, away from the foe if there is any, and never
   * where the foe would hide it from us. */
  private pick(
    me: At,
    foe: Foe,
    { at, roam, reach }: Ground,
    apart: number,
    others: At[],
  ) {
    const about = Array.from({ length: 24 }, () => {
      const angle = this.roll() * 2 * Math.PI,
        r = Math.sqrt(this.roll()) * roam;
      return { x: at.x + Math.cos(angle) * r, y: at.y + Math.sin(angle) * r };
    });
    const [best] = about
      .filter((spot) => {
        const way = wayTo(me, spot);
        return (
          far(spot, me) >= RUN &&
          Math.abs(off(way, facing(way))) <= QUARTER - EDGE.inside &&
          far(spot, foe) > apart + 20 &&
          this.free(me, foe, spot, others)
        );
      })
      .sort((a, b) => far(b, foe) - far(a, foe));
    if (best || far(me, foe) > reach) return best;
    return [...this.round(me, foe), ...about].find(
      (spot) =>
        far(spot, me) >= STROLL.least &&
        far(spot, at) <= roam &&
        // One the foe has come close to need not get clear of it in one go.
        far(spot, foe) >= Math.min(apart, far(me, foe) - 1) &&
        far(spot, foe) <= reach &&
        this.free(me, foe, spot, others),
    );
  }

  private free(me: At, foe: Foe, spot: At, others: At[]) {
    return (
      !behindBoss(spot, [foe]) &&
      others.every((o) => far(spot, o) > APART.friend) &&
      open(me, spot)
    );
  }

  /** The spots a stroll round its foe would take it to, either way. */
  private round(me: At, foe: Foe): At[] {
    const turned = ROUND.least + this.roll() * ROUND.more,
      first = this.roll() < 0.5 ? 1 : -1;
    return [first, -first].map((side) => {
      const angle = wayTo(foe, me) + side * turned,
        apart = far(me, foe);
      return {
        x: foe.x + Math.cos(angle) * apart,
        y: foe.y + Math.sin(angle) * apart,
      };
    });
  }
}
