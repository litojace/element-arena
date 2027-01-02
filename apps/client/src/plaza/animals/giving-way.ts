import type { Plan, Spot, Timetable } from "./timetable";

/** Something that takes up room, and where it is going (px/s). */
export interface Body extends Spot {
  vx: number;
  vy: number;
  /** Half its width on the ground (px). */
  r: number;
}
/** The ground an animal is on. */
export interface Ground {
  /** A body can stand here. */
  free: (x: number, y: number) => boolean;
  /** The nearest ground like that to where a step would end. */
  onto: (p: Spot) => Spot;
  /** A straight walk over ground like that. */
  clear: (from: Spot, to: Spot) => boolean;
  /** The way there round `taken`, or none. */
  route: (from: Spot, to: Spot, taken: readonly Body[]) => readonly Spot[];
}
/** How an animal walks. */
export interface Gait {
  /** Half its width on the ground (px). */
  r: number;
  /** Its own pace, and as fast as it gets out of somebody's way (px/s). */
  speed: number;
  dodge: number;
  /** Room it leaves somebody who has taken its place (px). */
  shy: number;
}

/** Room it likes to leave beside what it passes, and at rest (px). */
const ROOM = { passing: 17, resting: 3 };
/** It looks this far ahead, in stretches that end here (s). */
const AHEAD = [0.1, 0.25, 0.45, 0.7, 1, 1.3];
/** Its next steps have to be on free ground at these (s). */
const STEPS = [0.12, 0.3, 0.6];
/** Ways it may turn from where it wants to go (radians). */
const WAYS = [0, 0.26, 0.52, 0.85, 1.2, 1.57, 2.1, 2.7];
/** It makes up its mind this often (s): at every frame it would dither. */
const THINKS_S = 1 / 15;
/** How much faster than its pace it walks to make up for lost time. */
const HURRY = 1.4;
/** How quickly it changes speed (px/s²); getting out of the way, faster. */
const STIRS = 620,
  STARTS = 1800;
/** Farther than this from where it should be, its day waits for it (px). */
const WAITS = 64;
/** Held up this long, it looks for another way round (s). */
const STUCK_S = 0.9;
/** It is late by more than this: it leaves out what is left here (s). */
const SKIPS_S = 5;
/** Looking about before it goes (timetable.ts) is not left out (s). */
const LEAVING_S = 1;
/** Its day is never this much further on a frame later, unless nobody looked
 *  for a while (px). */
const LEAPS = 200;
/** Somebody this far into its room (px) for this long (s) has it cornered. */
const TREADS = 8,
  CORNERED_S = 0.35;
const STILL: Spot = { x: 0, y: 0 };
/** Somebody slower than this stands (px/s). */
const STANDS = 20;
/** It is as good as there (px). */
const THERE = 3;
/** It slows down for its place: this many times what is left, a second. */
const EASES = 3.2;

/** On its way from one place to the next (not turning on its bed). */
const walks = (p: Plan | null) => p?.do === "walk" && p.left === 0;

/**
 * An animal among people: it goes where its day takes it (the timetable) but
 * curves round whoever is in its way, waits where there is no room, and steps
 * aside for who walks at it. Each phone works this out from who it shows.
 * While it is held up its day runs late (`late`), and is caught up after.
 */
export class GivingWay {
  /** Where it is, and where it is going (px/s). */
  private at: Spot | null = null;
  private v: Spot = { x: 0, y: 0 };
  private wantWas: Spot | null = null;
  /** Right on its way: nothing to work out. */
  private onWay = true;
  /** Somebody is where it means to be. */
  private crowded = false;
  /** How late its day runs (s). */
  private late = 0;
  private plan: Plan | null = null;
  private choice: Spot = { x: 0, y: 0 };
  private thought = 0;
  /** The side it is passing on: 1 to its right, -1 to its left. */
  private side: 1 | -1 = 1;
  /** Held up for (s), and the other way round it found: the points left of
   *  it, none once it is at the end of it. */
  private heldS = 0;
  private detour: Spot[] | null = null;
  /** Its day so many seconds further on. */
  private later: (s: number) => Plan = () => this.plan!;
  /** Cornered for (s), and the way out it slips by, past whose feet may be. */
  private trodS = 0;
  private slip: Spot | null = null;
  /** Where it stands while somebody has its place. */
  private standIn: Spot | null = null;

  constructor(
    readonly gait: Gait,
    private readonly ground: Ground,
  ) {}

  get behind() {
    return this.late;
  }

  /** What its day says now, as late as it runs. */
  day(day: Timetable, now: number, dt: number): Plan {
    const at = (late: number) => day(now - late * 1000);
    if (!this.at || !this.plan) return (this.plan = at((this.late = 0)));
    const was = this.plan,
      off = Math.hypot(was.x - this.at.x, was.y - this.at.y);
    let goes = 1;
    if (walks(was)) {
      goes = Math.max(0, Math.min(1, (WAITS - off) / (WAITS / 2)));
      // By another way it meets its day where that gets to.
      if (this.detour) goes = this.late > 0 ? 3 : 1;
      else if (this.late > 0) goes *= HURRY;
    } else if (this.late > 0) {
      goes = HURRY;
      if (this.late > SKIPS_S && !was.prey && was.left > LEAVING_S)
        this.late = Math.max(0, this.late - (was.left - LEAVING_S));
    }
    let late = Math.max(0, this.late + dt * (1 - goes)),
      next = at(late);
    // It gets there before it begins, unless somebody has its spot.
    if (
      walks(was) &&
      !walks(next) &&
      off > THERE &&
      !(off < WAITS && this.standIn)
    ) {
      late = this.late + dt;
      next = at(late);
    }
    // It doesn't jump down on anybody.
    if (was.seated === 1 && next.seated < 1 && this.crowded) {
      late = this.late + dt;
      next = at(late);
    }
    this.late = late;
    this.later = (s) => at(late - s);
    if (
      this.detour &&
      Math.hypot(next.x - this.at.x, next.y - this.at.y) < WAITS / 2 &&
      this.ground.clear(this.at, next)
    )
      this.detour = null;
    return (this.plan = next);
  }

  /** How much of its next steps that way are off free ground, the near ones
   *  more; past `goal` it doesn't look. */
  private offGround(me: Spot, v: Spot, goal: Spot) {
    const speed = Math.hypot(v.x, v.y);
    if (!speed) return 0;
    const ends = Math.hypot(goal.x - me.x, goal.y - me.y) / speed;
    let off = 0;
    for (const step of STEPS) {
      const t = Math.min(step, ends);
      if (!this.ground.free(me.x + v.x * t, me.y + v.y * t)) off += 1 - step;
    }
    return off;
  }

  /** Somebody is there, or all but. */
  private taken(p: Spot, bodies: readonly Body[], room: number) {
    return bodies.some(
      (b) => Math.hypot(b.x - p.x, b.y - p.y) < b.r + this.gait.r + room,
    );
  }

  /** The open spot nearest to it, within `far` of `from`. */
  private openBy(
    from: Spot,
    far: number,
    bodies: readonly Body[],
    room: number,
  ): Spot | null {
    const me = this.at!;
    let best: Spot | null = null,
      least = Infinity;
    for (let r = 16; r < far; r += 8)
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8,
          p = { x: from.x + Math.cos(a) * r, y: from.y + Math.sin(a) * r },
          c = Math.hypot(p.x - me.x, p.y - me.y) + r;
        if (
          c < least &&
          !this.taken(p, bodies, room) &&
          this.ground.clear(from, p)
        )
          [best, least] = [p, c];
      }
    return best;
  }

  /** In a corner with somebody on top of it, it slips out past them. */
  private slips(dt: number, near: readonly Body[]): Spot | null {
    const me = this.at!;
    this.trodS = this.taken(me, near, -TREADS) ? this.trodS + dt : 0;
    if (this.trodS > CORNERED_S)
      this.slip ??= this.openBy(me, 130, near, ROOM.passing);
    if (this.slip && Math.hypot(this.slip.x - me.x, this.slip.y - me.y) < 8)
      this.slip = null;
    return this.slip;
  }

  /** Where to, if somebody is where its day has it: past them on its way, or
   *  the nearest free ground beside its place. */
  private beside(want: Spot, bodies: readonly Body[]): Spot {
    const me = this.at!;
    if (!this.taken(want, bodies, ROOM.resting)) {
      this.standIn = null;
      return want;
    }
    if (walks(this.plan))
      for (let s = 0.15; s < 1.6; s += 0.15) {
        const p = this.later(s);
        if (!walks(p)) break;
        if (!this.taken(p, bodies, ROOM.passing)) return { x: p.x, y: p.y };
      }
    if (
      this.standIn &&
      Math.hypot(this.standIn.x - want.x, this.standIn.y - want.y) < WAITS &&
      !this.taken(this.standIn, bodies, 0)
    )
      return this.standIn;
    return (this.standIn =
      this.openBy(want, WAITS, bodies, this.gait.shy) ?? me);
  }

  /** One step toward `want`, clear of `bodies`; `aloft`, above them. */
  go(dt: number, want: Spot, bodies: readonly Body[], aloft = false): Spot {
    const was = this.wantWas ?? want,
      goes = dt
        ? { x: (want.x - was.x) / dt, y: (want.y - was.y) / dt }
        : { x: 0, y: 0 };
    this.wantWas = { x: want.x, y: want.y };
    const me = (this.at ??= { x: want.x, y: want.y });
    this.crowded = this.taken(want, bodies, ROOM.resting);
    // Up on its seat, or its day went on unseen: it is simply there.
    if (aloft || Math.hypot(want.x - was.x, want.y - was.y) > LEAPS) {
      this.detour = this.standIn = this.slip = null;
      this.onWay = true;
      return (this.at = { x: want.x, y: want.y });
    }
    const near = bodies.filter((b) => this.minds(b, me));
    if (this.onWay && !near.length) {
      this.v = goes;
      this.heldS = 0;
      return (this.at = { x: want.x, y: want.y });
    }
    this.onWay = false;
    const out = this.slips(dt, near);
    if (out) {
      const x = out.x - me.x,
        y = out.y - me.y,
        k = this.gait.dodge / Math.hypot(x, y);
      this.v = { x: x * k, y: y * k };
      return (this.at = this.move(me, dt, []));
    }
    const goal = this.beside(want, near),
      to = this.aim(dt, goal, goal === want ? goes : STILL, bodies, near);
    this.thought -= dt;
    const open = !near.length && !this.offGround(me, to, goal);
    if (this.thought <= 0 || open) {
      this.choice = open ? to : this.choose(me, goal, to, near);
      this.thought = THINKS_S;
    }
    const dx = this.choice.x - this.v.x,
      dy = this.choice.y - this.v.y,
      d = Math.hypot(dx, dy),
      fast = Math.hypot(this.choice.x, this.choice.y) > this.gait.speed * 1.5,
      k = d ? Math.min(1, ((fast ? STARTS : STIRS) * dt) / d) : 0;
    this.v = { x: this.v.x + dx * k, y: this.v.y + dy * k };
    this.at = this.move(me, dt, near);
    if (
      !near.length &&
      Math.hypot(want.x - this.at.x, want.y - this.at.y) < 0.6
    )
      this.onWay = true;
    return this.at;
  }

  /** Near enough, now or soon, to matter. */
  private minds(b: Body, me: Spot) {
    const reach =
      b.r +
      this.gait.r +
      ROOM.passing +
      (this.gait.speed + Math.hypot(b.vx, b.vy)) * 1.1;
    return Math.abs(b.x - me.x) < reach && Math.abs(b.y - me.y) < reach;
  }

  /** The speed that would take it there, nobody in the way. */
  private aim(
    dt: number,
    goal: Spot,
    goes: Spot,
    bodies: readonly Body[],
    near: readonly Body[],
  ): Spot {
    const me = this.at!,
      far = Math.hypot(goal.x - me.x, goal.y - me.y),
      slow = Math.hypot(this.v.x, this.v.y) < this.gait.speed * 0.3;
    this.heldS = far > THERE * 4 && slow ? this.heldS + dt : 0;
    if (this.heldS > STUCK_S) {
      const end = walks(this.plan) ? this.plan!.place : goal,
        // Round whoever stands further on too: round only those it is beside,
        // it would meet the next of a row, and turn back.
        way = this.ground.route(
          me,
          end,
          bodies.filter(
            (b) => near.includes(b) || Math.hypot(b.vx, b.vy) < STANDS,
          ),
        );
      this.detour = way.length ? [...way] : null;
      this.heldS = 0;
    }
    while (
      this.detour?.length &&
      Math.hypot(this.detour[0].x - me.x, this.detour[0].y - me.y) < 14
    )
      this.detour.shift();
    // At the end of its way round it waits for its day to get there.
    if (this.detour && !this.detour.length) return STILL;
    const way = this.detour?.[0],
      x = way ? way.x - me.x : goes.x + (goal.x - me.x) * EASES,
      y = way ? way.y - me.y : goes.y + (goal.y - me.y) * EASES,
      d = Math.hypot(x, y) || 1,
      // (Its day itself may hurry on, to where it comes back to it.)
      most = Math.max(
        this.gait.speed * HURRY,
        walks(this.plan) ? 0 : Math.hypot(goes.x, goes.y),
      ),
      speed = way ? most : Math.min(d, most);
    return { x: (x / d) * speed, y: (y / d) * speed };
  }

  /** The best of the ways it could go now. */
  private choose(me: Spot, goal: Spot, to: Spot, near: readonly Body[]): Spot {
    const pace = Math.hypot(to.x, to.y),
      resting = pace < 12 || Math.hypot(goal.x - me.x, goal.y - me.y) < 30,
      room = resting ? ROOM.resting : ROOM.passing,
      threat = this.threatened(me, near),
      trodden = this.taken(me, near, 0),
      base = pace > 1 ? Math.atan2(to.y, to.x) : threat ? threat.away : 0,
      speeds = [Math.max(pace, this.gait.speed * 0.6)];
    if (pace > this.gait.speed * 0.7) speeds.push(pace * 0.5);
    // The last few steps to its place are slow ones.
    else if (pace > 1) speeds.push(pace);
    if (threat?.soon || trodden) speeds.push(this.gait.dodge);
    const cost = (v: Spot, side: number) =>
      this.cost(me, goal, to, v, side, near, room);
    let best: Spot = { x: 0, y: 0 },
      // Standing still beats a step that gains next to nothing.
      least = cost(best, 0) - (pace < THERE * EASES ? 0.2 : 0),
      turned = 0;
    for (const speed of speeds)
      for (const way of WAYS)
        for (const s of way ? [1, -1] : [1]) {
          const a = base + way * s,
            v = { x: Math.cos(a) * speed, y: Math.sin(a) * speed },
            c = cost(v, way ? s : 0);
          if (c < least) [best, least, turned] = [v, c, way ? s : 0];
        }
    if (turned) this.side = turned as 1 | -1;
    return best;
  }

  /** Somebody coming right at it: which way is off their line. */
  private threatened(me: Spot, near: readonly Body[]) {
    let found: { soon: boolean; away: number } | null = null,
      first = Infinity;
    for (const b of near) {
      const speed2 = b.vx * b.vx + b.vy * b.vy;
      if (speed2 < 400) continue;
      const dx = me.x - b.x,
        dy = me.y - b.y,
        t = Math.max(0, (dx * b.vx + dy * b.vy) / speed2),
        ox = dx - b.vx * t,
        oy = dy - b.vy * t;
      if (t > 1 || t >= first) continue;
      if (Math.hypot(ox, oy) > b.r + this.gait.r + ROOM.resting) continue;
      first = t;
      const left = b.vx * oy - b.vy * ox > 0 ? 1 : -1;
      found = {
        soon: t < 0.95,
        away: Math.atan2(b.vy, b.vx) + (left * Math.PI) / 2,
      };
    }
    return found;
  }

  private cost(
    me: Spot,
    goal: Spot,
    to: Spot,
    v: Spot,
    side: number,
    near: readonly Body[],
    room: number,
  ) {
    const on = 0.6,
      px = v.x * on,
      py = v.y * on,
      // How far short of where it means to be, in paces.
      pace = this.gait.speed * on;
    let c = Math.hypot(px - to.x * on, py - to.y * on) / pace;
    // Not to and fro: the way it goes already, on the side it chose.
    const now = Math.hypot(this.v.x, this.v.y);
    c += (0.16 * Math.hypot(v.x - this.v.x, v.y - this.v.y)) / (now + 60);
    if (side) c += side === this.side ? 0 : 0.35;
    for (const b of near) {
      const x = b.x - me.x,
        y = b.y - me.y,
        vx = b.vx - v.x,
        vy = b.vy - v.y,
        // When they are nearest, both going on as they do.
        nearest = -(x * vx + y * vy) / (vx * vx + vy * vy || 1);
      let from = 0;
      for (const to of AHEAD) {
        // The nearest within each stretch: somebody running would pass
        // between two looks.
        const t = Math.min(to, Math.max(from, nearest)),
          gap = Math.hypot(x + vx * t, y + vy * t) - b.r - this.gait.r,
          soon = 1 - to / 1.7;
        from = to;
        if (gap >= room) continue;
        c +=
          gap > 0 ? soon * 0.9 * (1 - gap / room) : soon * (1.6 - gap * 0.14);
      }
    }
    c += 9 * this.offGround(me, v, goal);
    return c;
  }

  /** The step itself: never into a body, nor off free ground. */
  private move(me: Spot, dt: number, near: readonly Body[]): Spot {
    let p = { x: me.x + this.v.x * dt, y: me.y + this.v.y * dt };
    // Nobody can push it faster than it can jump aside.
    let push = this.gait.dodge * dt;
    for (const b of near) {
      const dx = p.x - b.x,
        dy = p.y - b.y,
        d = Math.hypot(dx, dy) || 0.01,
        into = b.r + this.gait.r - d;
      if (into <= 0 || push <= 0) continue;
      const k = Math.min(into, push);
      p = { x: p.x + (dx / d) * k, y: p.y + (dy / d) * k };
      push -= k;
      // And it heads no further into them.
      const inward = ((this.v.x - b.vx) * dx + (this.v.y - b.vy) * dy) / d;
      if (inward < 0)
        this.v = {
          x: this.v.x - (inward * dx) / d,
          y: this.v.y - (inward * dy) / d,
        };
    }
    // All of it no faster than that, either.
    const far = Math.hypot(p.x - me.x, p.y - me.y),
      most = this.gait.dodge * 1.2 * dt;
    if (far > most)
      p = {
        x: me.x + ((p.x - me.x) * most) / far,
        y: me.y + ((p.y - me.y) * most) / far,
      };
    const q = this.ground.onto(p);
    // Not across a corner of the pond in one go.
    if (
      this.ground.free(me.x, me.y) &&
      (!this.ground.free(q.x, q.y) ||
        Math.hypot(q.x - me.x, q.y - me.y) > most * 1.3)
    ) {
      this.v = STILL;
      return me;
    }
    // Along a wall it goes on along it.
    if (dt && (q.x !== p.x || q.y !== p.y))
      this.v = { x: (q.x - me.x) / dt, y: (q.y - me.y) / dt };
    return q;
  }
}
