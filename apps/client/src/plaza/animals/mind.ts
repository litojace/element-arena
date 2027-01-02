import type { Heading } from "../../hub-art/animals/heading";
import { Turner } from "./facing";
import { GivingWay, type Body, type Gait, type Ground } from "./giving-way";
import type { Plan, Spot } from "./timetable";

/** Somebody in the Plaza, as an animal sees them. */
export interface Person extends Spot {
  /** Speed now (px/s), and which way. */
  sp: number;
  vx: number;
  vy: number;
  /** How long it has stood where it is (s). */
  still: number;
  /** An emote's seconds left. */
  emoteT: number;
}
/** What is round an animal now. */
export interface World {
  people: readonly Person[];
  ball: Spot;
  /** 0 by day, 1 at night. */
  night: number;
  /** Where something is that everybody looks up at: an orb of the Orb
   *  Shower, a goal. */
  stir: Spot | null;
  /** The other animal. */
  other: Spot | null;
  calm: boolean;
  /** All it has to walk round: people, the ball, the other animal. */
  bodies: readonly Body[];
}
/** How an animal is drawn now. */
export interface Mood extends Spot {
  st: string;
  heading: Heading;
  face: 1 | -1;
  tip: number;
  /** 1: glad of somebody: it pants and wags. 0 to 1, a slow blink. */
  glad: boolean;
  slow: number;
}
/** Something it does about what it sees, in place of its plan. */
export interface Whim {
  kind: string;
  st: string;
  for: number;
  /** Faces this; `away`: its back to it. */
  at?: () => Spot;
  away?: boolean;
  /** Goes after it, this far from its place at most (px). */
  after?: { spot: () => Spot; far: number; speed: number };
  /** Over before its time: who it was about has gone. */
  over?: () => boolean;
  tip?: number;
  glad?: boolean;
  slow?: boolean;
  /** Not again for this long (s). */
  rest: number;
}
/** What is drawn from every side; the rest is drawn side on. */
const ALL_ROUND = new Set(["walk", "stand", "sit"]);
/** It goes back to its place at this speed (px/s). */
const BACK = 105;
/** It looks again where somebody is this often (s), not at every step they
 *  take; on the run after them, sooner. */
const LOOKS_S = { still: 1.1, running: 0.4 };
/** It hasn't looked yet. */
const FRESH = -1;
/** It stops this short of what it runs after (px). */
const SHORT = 44;
/** It takes this long to act on what it notices (s). */
const REACT_S = 0.3;
/** Moving faster than this it walks. */
const WALKS = 9;

/** The nearest of `list` within `r` of a spot. */
export function nearest<T extends Spot>(
  list: readonly T[],
  at: Spot,
  r: number,
  only: (t: T) => boolean = () => true,
): T | null {
  let best: T | null = null,
    far = r;
  for (const t of list) {
    const d = Math.hypot(t.x - at.x, t.y - at.y);
    if (d < far && only(t)) {
      best = t;
      far = d;
    }
  }
  return best;
}

/** They have walked on. */
export const gone = (p: Person, me: Spot) =>
  p.sp > 60 || Math.hypot(p.x - me.x, p.y - me.y) > 160;

/**
 * An animal going about its day (the plan), and now and then taken with
 * something near it (a whim): only while it stands somewhere, never so far
 * that it isn't back for its next walk.
 */
export class Mind {
  readonly turner = new Turner();
  /** How it gets by other people (giving-way.ts). */
  readonly way: GivingWay;
  private whim: Whim | null = null;
  private whimS = 0;
  /** Since it last looked where to face (s). */
  private looked = FRESH;
  private cool = new Map<string, number>();
  /** How far a whim has taken it from its place. */
  private off: Spot = { x: 0, y: 0 };
  private was: Spot | null = null;
  private tip = 0;
  readonly mood: Mood = {
    x: 0,
    y: 0,
    st: "stand",
    heading: "side",
    face: 1,
    tip: 0,
    glad: false,
    slow: 0,
  };

  constructor(
    private readonly notice: (
      me: Spot,
      plan: Plan,
      world: World,
      ready: (kind: string) => boolean,
    ) => Whim | null,
    gait: Gait,
    private readonly ground: Ground,
  ) {
    this.way = new GivingWay(gait, ground);
  }

  get whimKind() {
    return this.whim?.kind ?? null;
  }

  step(dt: number, plan: Plan, world: World): Mood {
    const m = this.mood,
      standing = plan.do !== "walk" && plan.do !== "pounce" && !plan.seated;
    for (const [k, s] of this.cool)
      if (s <= dt) this.cool.delete(k);
      else this.cool.set(k, s - dt);
    if (this.whim) {
      this.whimS += dt;
      if (
        this.whimS >= this.whim.for ||
        !standing ||
        plan.left < 1.6 ||
        this.whim.over?.()
      )
        this.end();
    }
    if (!this.whim && standing && plan.left > 4) {
      const w = this.notice(m, plan, world, (k) => !this.cool.has(k));
      if (w) {
        this.whim = w;
        this.whimS = -REACT_S;
        this.looked = FRESH;
      }
    }
    this.stray(dt, plan);
    const { x, y } = this.way.go(
        dt,
        { x: plan.x + this.off.x, y: plan.y + this.off.y },
        world.bodies,
        // In the air, or up on a seat, nobody is in its way.
        plan.seated > 0,
      ),
      vx = this.was && dt ? (x - this.was.x) / dt : 0,
      vy = this.was && dt ? (y - this.was.y) / dt : 0,
      speed = Math.hypot(vx, vy);
    this.was = { x, y };
    m.x = x;
    m.y = y;
    const w = this.acting,
      does =
        w?.st ?? (world.night > 0.5 && plan.atNight ? plan.atNight : plan.do),
      low = does === "stalk" || does === "pounce";
    let st = does;
    if (this.looked !== FRESH) this.looked += dt;
    if (speed > WALKS && speed < 600 && !low) {
      st = "walk";
      // Along its own way it turns at every corner.
      if (!w?.after || this.looks(LOOKS_S.running)) this.turner.toward(vx, vy);
    } else if (w?.at) {
      // Side on, it keeps the side it began with.
      if (this.looks(ALL_ROUND.has(st) ? LOOKS_S.still : Infinity)) {
        const to = w.at(),
          k = w.away ? -1 : 1;
        if (ALL_ROUND.has(st))
          this.turner.toward((to.x - x) * k, (to.y - y) * k);
        else this.turner.sideways(to.x >= x ? 1 : -1);
      }
    } else if (st === "walk") st = "stand";
    else this.turner.sideways(plan.face);
    this.turner.step(dt);
    // It turns first, then does it.
    if (!ALL_ROUND.has(st) && !this.turner.there) st = "stand";
    const { heading, face } = this.turner.now,
      tip = this.turner.there ? (w?.tip ?? 0) : 0;
    this.tip += (tip - this.tip) * (1 - Math.exp(-dt * 9));
    m.st = st;
    m.heading = heading;
    m.face = face;
    m.tip = this.tip;
    m.glad = !!w?.glad;
    m.slow = w?.slow ? Math.sin(Math.PI * Math.min(1, this.whimS / w.for)) : 0;
    return m;
  }

  /** The whim it acts on, once it has taken in what it saw. */
  private get acting(): Whim | null {
    return this.whimS >= 0 ? this.whim : null;
  }

  /** Time to look again where to face. */
  private looks(every: number): boolean {
    if (this.looked !== FRESH && this.looked < every) return false;
    this.looked = 0;
    return true;
  }

  private end() {
    if (this.whim) this.cool.set(this.whim.kind, this.whim.rest);
    this.whim = null;
  }

  /** Off after something, or back to its place. */
  private stray(dt: number, plan: Plan) {
    const after = this.acting?.after;
    let tx = 0,
      ty = 0,
      speed = BACK;
    if (after) {
      const to = after.spot(),
        dx = to.x - plan.x,
        dy = to.y - plan.y,
        d = Math.hypot(dx, dy) || 1,
        k = Math.min(d - SHORT, after.far) / d;
      // Near enough already: it stays where it is.
      if (
        Math.hypot(to.x - plan.x - this.off.x, to.y - plan.y - this.off.y) <
        SHORT + 6
      )
        return;
      tx = dx * k;
      ty = dy * k;
      speed = after.speed;
      // Something in the way: it lets it go.
      if (
        !this.ground.clear(
          { x: plan.x + this.off.x, y: plan.y + this.off.y },
          { x: plan.x + tx, y: plan.y + ty },
        )
      )
        return;
    }
    const dx = tx - this.off.x,
      dy = ty - this.off.y,
      d = Math.hypot(dx, dy),
      k = d ? Math.min(1, (speed * dt) / d) : 0;
    this.off.x += dx * k;
    this.off.y += dy * k;
  }
}
