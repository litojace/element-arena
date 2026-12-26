import { smoothstep } from "../animation/fade-curves";
import type { G } from "../fx-kits";
import { middleOfCone } from "./shapes";
import { viewOf, type Mark, type MarkView } from "./mark";

/** How many lie on the floor at once, in full and where little is drawn. */
export const MOST = { full: 14, plain: 6 };
/** It is there as the blow lands: this long to come (s). */
const COMES = 0.08;
/** The share of its life it takes to go. */
const GOES = 0.4;
/** How long one takes to go that has to make room (s). */
const MAKES_ROOM = 0.45;
/** Two marks whose middles are nearer than this share of their radii added up
 * lie on each other. */
const ON_EACH_OTHER = 0.55;

interface Lying {
  mark: Mark;
  seed: number;
  fresh: boolean;
  age: number;
  life: number;
  /** The age at which it starts to go, and how long that takes (s). */
  leaves: number;
  goes: number;
}

/**
 * The marks on one battle's floor. They come with the blow, stay a moment and
 * fade; the oldest makes room when there are too many, and one that is struck
 * over gives way to the new one, so they never pile up into a black floor.
 */
export class FloorMarks {
  private lying: Lying[] = [];
  private made = 0;

  get count() {
    return this.lying.length;
  }

  add(mark: Mark, plain: boolean) {
    const life = mark.life ?? mark.look.life,
      goes = life * GOES;
    for (const old of this.lying) if (onEachOther(old.mark, mark)) leave(old);
    this.lying.push({
      mark,
      seed: this.made++,
      fresh: true,
      age: 0,
      life,
      leaves: life - goes,
      goes,
    });
    const staying = this.lying.filter((m) => m.age < m.leaves),
      over = staying.length - (plain ? MOST.plain : MOST.full);
    for (const old of staying.slice(0, Math.max(0, over))) leave(old);
  }

  /** Lets `dt` seconds pass, then paints them all, the oldest at the bottom. */
  paint(g: G, dt: number, plain: boolean) {
    for (const m of this.lying)
      // One that has just come is seen from its very beginning.
      if (m.fresh) m.fresh = false;
      else m.age += dt;
    this.lying = this.lying.filter((m) => m.age < goneBy(m));
    for (const m of this.lying) {
      const view = viewNow(m, plain);
      if (view.alpha > 0) m.mark.look.paint(g, view);
    }
  }
}

const goneBy = (m: Lying) => m.leaves + m.goes;
/** It makes room: it starts to go now, if it hasn't already. */
function leave(m: Lying) {
  if (m.age >= m.leaves) return;
  m.leaves = m.age;
  m.goes = Math.min(m.goes, MAKES_ROOM);
}

/** Where it lies: its middle, whatever its shape. */
const middleOf = ({ x, y, r, angle = 0, long = 0, spread = 0 }: Mark) =>
  spread
    ? middleOfCone({ x, y, r, angle, spread })
    : {
        x: x + (Math.cos(angle) * long) / 2,
        y: y + (Math.sin(angle) * long) / 2,
      };
function onEachOther(a: Mark, b: Mark) {
  const p = middleOf(a),
    q = middleOf(b);
  return Math.hypot(p.x - q.x, p.y - q.y) < ON_EACH_OTHER * (a.r + b.r);
}

const viewNow = (m: Lying, plain: boolean): MarkView =>
  viewOf(m.mark, {
    seed: m.seed,
    age: m.age,
    life: m.life,
    alpha:
      smoothstep(-COMES / 4, COMES, m.age) *
      (1 - smoothstep(m.leaves, goneBy(m), m.age)),
    plain,
  });
