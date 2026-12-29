/**
 * Inkpurr's copies in "Lights On" (docs/story/chapter-3.md, section 8):
 * they drift round the dark yard, a few close in on the lantern and swipe
 * at whoever carries it, and as the count runs they turn and walk into the
 * real one's shadow. They are the raid's own copies (`raid.decoys`), and a
 * swipe is its lunge, a short lane with its warning.
 */
import {
  RULES,
  normalize,
  type Fighter,
} from "../../../../../../packages/shared/src/index.js";
import type { RaidWarning } from "../../../../../../packages/shared/src/raid.js";
import { inLunge } from "../../../raid-gloomshade.js";
import type { RaidStoryContext } from "../../../raid-story.js";
import type { Point } from "../../../court-route.js";
import { LIGHTS_ON, type LightsOnSetting } from "./numbers.js";

const n = LIGHTS_ON;
/** Where copies drift: clear of the walls and of the north wall's posts. */
const YARD = { left: 150, right: 1450, top: 330, bottom: 780 };

interface Copy {
  id: number;
  x: number;
  y: number;
  fade: number;
  /** Where it is drifting to. */
  to: Point;
  /** Called into the light: it walks there at this speed. */
  called?: number;
  /** The count's share that called it. */
  calledAt?: number;
}
interface Swipe {
  by: Copy;
  w: RaidWarning;
}

/** How far a copy keeps from what must be seen, by where it stands: most below it. */
function roomFrom(c: Point, seen: Point) {
  const south = (c.y - seen.y) / (Math.hypot(c.x - seen.x, c.y - seen.y) || 1);
  return n.clear + (n.clearBelow - n.clear) * Math.max(0, south);
}

export class LightsOnCopies {
  private copies: Copy[] = [];
  private swipes: Swipe[] = [];
  private nextSwipe: number;
  private nextBack = 0;

  constructor(
    private readonly ctx: RaidStoryContext,
    private readonly setting: LightsOnSetting,
    /** Seeded (0–1): where they appear and drift to. */
    private readonly random: () => number,
    /** Swipes start after this (the room's time). */
    from: number,
  ) {
    this.nextSwipe = from;
    while (this.copies.length < setting.copies) this.appear(1);
    this.publish();
  }

  /** What the players see: the raid's copies. */
  private publish() {
    this.ctx.arena.raid.decoys = this.copies.map(
      ({ id, x, y, fade, called }) => ({
        id,
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
        ...(fade < 1 ? { fade: Math.round(fade * 100) / 100 } : {}),
        ...(called === undefined ? {} : { home: true as const }),
      }),
    );
  }
  private spot(): Point {
    // Of a few spots, the one farthest from every other copy: a yard full
    // of them, never a heap.
    const room = (p: Point) =>
      Math.min(
        ...this.copies.map((c) => Math.hypot(c.to.x - p.x, c.to.y - p.y)),
        1e9,
      );
    const picks = Array.from({ length: 5 }, () => ({
      x: YARD.left + this.random() * (YARD.right - YARD.left),
      y: YARD.top + this.random() * (YARD.bottom - YARD.top),
    }));
    return picks.reduce((a, b) => (room(b) > room(a) ? b : a));
  }
  private appear(fade: number) {
    const at = this.spot();
    this.copies.push({
      id: ++this.ctx.arena.serial,
      ...at,
      fade,
      to: this.spot(),
    });
  }

  /** The nearest copy winding up a swipe, to `p`. */
  windingUp(p: Point): Point | undefined {
    return this.swipes
      .map((s) => s.by)
      .sort(
        (a, b) =>
          Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y),
      )[0];
  }
  /** The copy hit by someone this tick is gone, its swipe with it. */
  gone(id: number) {
    this.copies = this.copies.filter((c) => c.id !== id);
    for (const s of this.swipes.filter((q) => q.by.id === id)) this.drop(s);
    this.nextBack = Math.max(this.nextBack, this.ctx.arena.time + n.back);
    this.publish();
  }
  private drop(s: Swipe) {
    const { raid } = this.ctx.arena;
    this.swipes = this.swipes.filter((q) => q !== s);
    raid.warnings = raid.warnings.filter((w) => w !== s.w);
  }

  /**
   * This tick. `prey`: who carries the lantern, or stands in its light once
   * it hangs. `counted` (0–1): how far the count has come: that much of them
   * have turned to walk into the real one's shadow. Returns the swipes that
   * landed on their prey, each from where it came. `inSight`: who and what
   * they never stand on or in front of (the player, the lantern, the shadow).
   */
  step(
    dt: number,
    prey: Fighter | undefined,
    counted: number,
    inSight: readonly Point[],
  ): Point[] {
    const { arena, boss } = this.ctx;
    const share = Math.min(1, counted / n.calledBy);
    const wanted = Math.round(this.setting.copies * (1 - share));
    // The count started again: whoever was walking in turns back.
    for (const c of this.copies)
      if (c.called !== undefined && share < c.calledAt!) {
        c.called = c.calledAt = undefined;
        c.to = this.spot();
      }
    const out = this.copies.filter((c) => c.called === undefined);
    if (out.length < wanted && arena.time >= this.nextBack) {
      this.appear(0);
      this.nextBack = arena.time + n.back;
    }
    if (boss && out.length > wanted)
      this.call(out, out.length - wanted, boss, share);
    const landed = this.stepSwipes(prey);
    if (prey) this.aim(prey);
    this.move(dt, prey, boss, inSight);
    this.publish();
    return landed;
  }
  /** The nearest to the light turn first. */
  private call(out: Copy[], count: number, boss: Point, share: number) {
    const far = (c: Copy) => Math.hypot(c.x - boss.x, c.y - boss.y);
    for (const c of [...out].sort((a, b) => far(a) - far(b)).slice(0, count)) {
      c.called = Math.max(n.hunt, far(c) / n.walkIn);
      c.calledAt = share;
      for (const s of this.swipes.filter((q) => q.by === c)) this.drop(s);
    }
  }
  private move(
    dt: number,
    prey: Point | undefined,
    boss: Point | undefined,
    inSight: readonly Point[],
  ) {
    const swiping = new Set(this.swipes.map((s) => s.by));
    const free = this.copies.filter(
      (c) => c.called === undefined && !swiping.has(c),
    );
    const hunting = prey
      ? free
          .map((c) => ({ c, d: Math.hypot(c.x - prey.x, c.y - prey.y) }))
          .sort((a, b) => a.d - b.d)
          .slice(0, n.hunters)
      : [];
    const hunters = new Map(hunting.map((h) => [h.c, h.d]));
    for (const c of this.copies) {
      if (c.called !== undefined && boss) {
        const left = this.walk(c, boss, c.called * dt);
        // It fades as it steps into the shadow.
        c.fade = Math.min(c.fade, Math.max(0, (left - 20) / 90));
        continue;
      }
      c.fade = Math.min(1, c.fade + dt / n.fade);
      if (swiping.has(c)) continue;
      const near = hunters.get(c);
      if (prey && near !== undefined) {
        if (near > n.hunterRing) this.walk(c, prey, n.hunt * dt);
      } else if (this.walk(c, c.to, n.drift * dt) < 8) c.to = this.spot();
    }
    this.copies = this.copies.filter(
      (c) => c.called === undefined || c.fade > 0,
    );
    this.spread(dt, free, inSight);
  }
  /** They never stand in a heap, nor on or in front of what must be seen. */
  private spread(dt: number, free: Copy[], inSight: readonly Point[]) {
    const push = (c: Copy, from: Point, room: number) => {
      const dx = c.x - from.x,
        dy = c.y - from.y,
        far = Math.hypot(dx, dy);
      if (far >= room) return;
      const step = Math.min(room - far, n.hunt * dt);
      // (Two on one spot part sideways.)
      c.x += (far ? dx / far : 1) * step;
      c.y += (far ? dy / far : 0) * step;
    };
    for (const c of free) {
      for (const other of this.copies)
        if (other !== c && other.called === undefined) push(c, other, n.apart);
      for (const seen of inSight) push(c, seen, roomFrom(c, seen));
      c.x = Math.max(YARD.left, Math.min(YARD.right, c.x));
      c.y = Math.max(YARD.top - 60, Math.min(YARD.bottom, c.y));
    }
  }
  /** One step toward a spot; returns how far it still is. */
  private walk(c: Copy, to: Point, step: number) {
    const far = Math.hypot(to.x - c.x, to.y - c.y);
    const go = Math.min(far, step);
    if (far > 0) {
      c.x += ((to.x - c.x) / far) * go;
      c.y += ((to.y - c.y) / far) * go;
    }
    return far - go;
  }

  /** The next swipe winds up: from the nearest copy that reaches the prey. */
  private aim(prey: Fighter) {
    const { arena } = this.ctx;
    if (arena.time < this.nextSwipe) return;
    const ready = this.copies.filter(
      (c) =>
        c.called === undefined &&
        c.fade >= 1 &&
        !this.swipes.some((s) => s.by === c) &&
        Math.hypot(c.x - prey.x, c.y - prey.y) < n.reach - 30,
    );
    if (!ready.length) return;
    const by = ready.reduce((a, b) =>
      Math.hypot(b.x - prey.x, b.y - prey.y) <
      Math.hypot(a.x - prey.x, a.y - prey.y)
        ? b
        : a,
    );
    const { windup, every } = this.setting;
    const w = this.ctx.warn("lunge", by.x, by.y, n.width, windup);
    w.targetId = prey.id;
    // The lane follows its prey for the first half, then holds, as a lunge's.
    w.lockAt = arena.time + windup / 2;
    this.swipes.push({ by, w });
    this.follow(w, prey);
    this.nextSwipe = arena.time + every;
  }
  private follow(w: RaidWarning, prey: Point) {
    const d = normalize(prey.x - w.x || 1, prey.y - w.y);
    w.tx = w.x + d.x * n.reach;
    w.ty = w.y + d.y * n.reach;
  }
  private stepSwipes(prey: Fighter | undefined): Point[] {
    const { arena, hit } = this.ctx;
    const landed: Point[] = [];
    for (const s of [...this.swipes]) {
      const target = arena.heroes().find((p) => p.id === s.w.targetId);
      if (target && arena.time < s.w.lockAt!) this.follow(s.w, target);
      if (arena.time < s.w.at) continue;
      this.drop(s);
      for (const p of arena.heroes()) {
        if (p.hp <= 0 || !inLunge(s.w, p, RULES.radius)) continue;
        hit(p, n.damage);
        if (p === prey) landed.push({ x: s.w.x, y: s.w.y });
      }
    }
    return landed;
  }
}
