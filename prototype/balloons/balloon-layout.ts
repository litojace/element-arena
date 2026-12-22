/**
 * Where a panel's balloons go: near the place its data gives each, clear of
 * every face, of lettering and of each other, close enough to the speaker
 * for a short tail, read in the order they are said. Each line of dialogue
 * is tried broken into one to five lines; the calmest whole wins.
 */
import { breakInto, spanAt, type Broken } from "./balloon-breaks";
import type { BalloonLook } from "./balloon-look";
import { rimAt, type Body, type Point, type Tail } from "./balloon-outline";
import type { Figure, PanelMap } from "./panel-map";

export interface Speech {
  who: string;
  pieces: string[];
  measure(line: string): number;
  /** Line height and a capital's reach round a line's middle, px. */
  lineHeight: number;
  /** 1 at 12 px words. */
  unit: number;
  /** The area its data asks for, px, and its top. */
  left: number;
  right: number;
  top: number;
  /** It carries on from the one before (one speaker). */
  follows: boolean;
  /** Room for a lettered name on the rim, px wide (0: none). */
  name: number;
  /** More air than speech has: a burst's spikes, a Keeper's double line. */
  air: number;
  /** How far its outline reaches past the body: spikes, ink, px at 12 px words. */
  reach: number;
  /** A shout: its spikes overlap a joined balloon, never a neck. */
  sharp: boolean;
  /** Where its tail goes with nobody there: an off-panel voice. */
  away?: Point;
}

interface Cut extends Broken {
  a: number;
  b: number;
  cost: number;
}
export interface Placed extends Body {
  cut: Broken;
  speech: Speech;
}

const EDGE = 5;
const TAIL_GAP = 5;

/** The bodies that hold a line of dialogue, one for each way to break it. */
function cutsOf(speech: Speech, look: BalloonLook): Cut[] {
  const { unit, lineHeight: lh } = speech;
  const padX = (look.padX + speech.air * 0.5) * unit,
    padY = (look.padY + speech.air * 0.35 + (speech.name ? look.nameUnder : 0)) * unit;
  const out: Cut[] = [];
  for (let count = 1; count <= 5; count++) {
    const cut = breakInto(speech.pieces, count, look.n, speech.measure);
    if (!cut) break;
    let best: Cut | undefined;
    const half = (count * lh) / 2;
    for (let b = half + padY; b < half + padY + lh * 1.6; b += 1) {
      let a = look.names === "always" ? speech.name / 2 + 14 * unit : 0;
      cut.widths.forEach((w, i) => {
        // The line's own letters, not its box: marks above, tails below.
        const middle = (i - (count - 1) / 2) * lh;
        const edge = Math.abs(middle) + lh * 0.4;
        a = Math.max(a, (w / 2 + padX) / spanAt(edge, b, look.n));
      });
      const ratio = a / b;
      const short = speech.pieces.length ? cut.widths.reduce((s, w) => s + w, 0) / count : 0;
      const cost =
        a * b * 0.0042 / (unit * unit) +
        16 * Math.abs(Math.log(ratio / look.ideal)) ** 1.5 +
        (ratio < 1.05 ? 30 : 0) +
        (ratio > 3.2 ? 24 * (ratio - 3.2) : 0) +
        (count === 5 ? 400 : count === 4 ? 5 : 0) +
        cut.awkward * 70 +
        // A short line stays whole.
        (count > 1 ? Math.max(0, 52 - short / unit) * 0.45 : 0);
      if (!best || cost < best.cost) best = { ...cut, a, b, cost };
    }
    if (best) out.push(best);
  }
  return out;
}

/** What a body covers that it shouldn't, in px². */
function covers(body: Body, map: PanelMap, air: number) {
  let sum = 0;
  const b = body.b + air,
    a = body.a + air;
  for (let y = body.y - b + 2; y < body.y + b; y += 4) {
    const half = a * spanAt(y - body.y, b, body.n);
    if (half > 0) sum += map.strip(y, body.x - half, body.x + half);
  }
  return sum;
}

/** About how far apart two bodies' rims are, px (under 0: overlapping). */
export function apart(p: Body, q: Body) {
  // Far apart: the boxes say enough.
  const wide = Math.max(
    Math.abs(p.x - q.x) - p.a - q.a,
    Math.abs(p.y - q.y) - p.b - q.b,
  );
  if (wide > 24) return wide;
  let least = Infinity;
  const check = (from: Body, to: Body) => {
    for (let i = 0; i < 20; i++) {
      const at = rimAt(from, (i / 20) * 2 * Math.PI);
      const dx = at.x - to.x,
        dy = at.y - to.y;
      const l = Math.hypot(dx, dy);
      const rim = rimAt(to, Math.atan2(dy, dx));
      least = Math.min(least, l - Math.hypot(rim.x - to.x, rim.y - to.y));
    }
  };
  check(p, q);
  check(q, p);
  return least;
}

/** The two points where two bodies' rims come closest. */
export function closest(p: Body, q: Body): [Point, Point] {
  const rim = (b: Body) => Array.from({ length: 60 }, (_, i) => rimAt(b, (i / 60) * 2 * Math.PI));
  const ps = rim(p), qs = rim(q);
  let least = Infinity;
  let best: [Point, Point] = [p, q];
  for (const a of ps)
    for (const b of qs) {
      // A little toward the line between the middles, so it stays off a corner.
      const off = Math.hypot(a.x - p.x - (q.x - p.x) * 0.4, a.y - p.y - (q.y - p.y) * 0.4);
      const d = Math.hypot(a.x - b.x, a.y - b.y) + off * 0.05;
      if (d < least) {
        least = d;
        best = [a, b];
      }
    }
  return best;
}

/** The tail from a body to its speaker's mouth, short of the figure. */
export function tailFor(
  body: Body,
  who: Figure | undefined,
  speech: Speech,
  look: BalloonLook,
  reachMax = 30,
): Tail & { gap: number } {
  const { unit } = speech;
  const goal = who?.mouth ?? speech.away ?? { x: body.x, y: body.y + 999 };
  // From the bubble's foot, a little nearer its middle than the speaker is,
  // and swinging over to them: a curve, never a spike straight down.
  const over = goal.x - body.x;
  const aside = Math.max(-0.6, Math.min(0.6, (over * 0.8) / body.a));
  const nudge = Math.abs(over) < body.a * 0.15 ? -0.14 : 0;
  const share = aside + nudge;
  const root =
    goal.y > body.y + body.b * 0.6
      ? { x: body.x + share * body.a, y: body.y + body.b * spanAt(share, 1, body.n) }
      : rimAt(body, Math.atan2(goal.y - body.y, over));
  const from = Math.atan2(
    ((root.y - body.y) / body.b) ** 1 / body.b,
    (root.x - body.x) / body.a / body.a,
  );
  const far = Math.hypot(goal.x - root.x, goal.y - root.y) || 1;
  const step = { x: (goal.x - root.x) / far, y: (goal.y - root.y) / far };
  let clear = far;
  if (who)
    for (let d = 0; d < far; d += 2)
      if (who.covers({ x: root.x + step.x * d, y: root.y + step.y * d })) {
        clear = d;
        break;
      }
  const gap = clear - TAIL_GAP * unit;
  const length = Math.max(8 * unit, Math.min(gap, reachMax * unit));
  const tip = { x: root.x + step.x * length, y: root.y + step.y * length };
  const out = { x: Math.cos(from), y: Math.sin(from) };
  const straight = { x: root.x + step.x * length * 0.5, y: root.y + step.y * length * 0.5 };
  const way = { x: root.x + out.x * length * 0.6, y: root.y + out.y * length * 0.6 };
  const bend = { x: straight.x + (way.x - straight.x) * 0.9, y: straight.y + (way.y - straight.y) * 0.9 };
  return { root, tip, bend, half: look.tailHalf * unit * (length < 11 * unit ? 0.9 : 1), gap };
}

interface State {
  placed: Placed[];
  cost: number;
}
const BEAM = 64;

export function layOut(speeches: Speech[], map: PanelMap, look: BalloonLook): Placed[] {
  let states: State[] = [{ placed: [], cost: 0 }];
  speeches.forEach((speech, index) => {
    const cuts = cutsOf(speech, look);
    const { unit } = speech;
    const who = map.figures.get(speech.who);
    const last = !speeches[index + 1]?.follows;
    /** What a body costs by itself, whatever else is said. */
    const alone = (body: Body): number => {
      const air = speech.reach * unit;
      const named = speech.name ? look.nameOver * unit : 0;
      const edge = EDGE * unit + air;
      const past =
        Math.max(0, edge - (body.x - body.a)) +
        Math.max(0, body.x + body.a - (map.width - edge)) +
        Math.max(0, edge + named - (body.y - body.b)) +
        Math.max(0, body.y + body.b - (map.height - edge));
      if (past > 0.5) return Infinity;
      let cost = covers(body, map, 2 * unit + air) * 0.9 / (unit * unit);
      if (named)
        for (let y = body.y - body.b - air - named; y < body.y - body.b - air; y += 4)
          cost += map.strip(y, body.x - speech.name / 2, body.x + speech.name / 2) * 0.55 / (unit * unit);
      cost += (Math.max(0, speech.left - (body.x - body.a)) + Math.max(0, body.x + body.a - speech.right)) * 0.3 / unit;
      if (!speech.follows) cost += Math.abs(body.y - body.b - speech.top) * 0.16 / unit;
      if (last && cost < 160) {
        const { gap } = tailFor(body, who, speech, look, 999);
        if (who) cost += Math.max(0, gap / unit - 22) * 0.4 + Math.max(0, 9 - gap / unit) * 6;
        if (who) cost += Math.max(0, Math.abs(body.x - who.mouth.x) - body.a) * 0.15 / unit;
        // A mouth above the balloon: a tail going up reads poorly.
        if (who && who.mouth.y < body.y) cost += 40;
      }
      return cost;
    };
    const between = (body: Body, placed: Placed[], skip: number) => {
      let cost = 0;
      placed.forEach((other, i) => {
        if (i !== skip) {
          const gap = apart(body, other) / unit - speech.reach - other.speech.reach - (speech.name ? look.nameOver * 0.7 : 0);
          if (gap < 7) cost += (7 - gap) * 12;
        }
        // Read left to right, then down: a later one never comes before.
        const before = (p: Body) => p.y + p.x * 0.3;
        const late = before(other) - before(body);
        if (late > 0) cost += 12 + late * 0.9;
        if (body.y < other.y - 10 * unit && body.x < other.x) cost += 40;
      });
      return cost;
    };
    const next: State[] = [];
    if (!speech.follows) {
      const free: { body: Placed; cost: number }[] = [];
      for (const cut of cuts)
        for (let x = cut.a + EDGE * unit; x <= map.width - cut.a - EDGE * unit; x += 8 * unit)
          for (let y = cut.b + EDGE * unit; y < map.height * 0.75; y += 4 * unit) {
            const body = { x, y, a: cut.a, b: cut.b, n: look.n };
            const cost = alone(body) + cut.cost;
            if (cost < Infinity) free.push({ body: { ...body, cut, speech }, cost });
          }
      free.sort((p, q) => p.cost - q.cost);
      if (!free.length)
        throw new Error(`no room for "${speech.pieces.join("")}"`);
      // The best of each neighbourhood, so ways over the whole panel are tried.
      const places = new Set<string>();
      const kept = free
        .filter(({ body }) => {
          const key = `${Math.round(body.x / 14)},${Math.round(body.y / 8)},${body.cut.lines.length}`;
          return !places.has(key) && places.add(key);
        })
        .slice(0, last ? 200 : 420);
      for (const state of states)
        for (const { body, cost } of kept)
          next.push({ placed: [...state.placed, body], cost: state.cost + cost + between(body, state.placed, -1) });
    } else {
      // Joined to the one before: overlapping it, or a neck's length away.
      const want = (speech.sharp || speeches[index - 1].sharp ? -8 : look.join === "merge" ? -5.5 : 9) * unit;
      for (const state of states) {
        const before = state.placed.at(-1)!;
        for (const cut of cuts)
          for (const degrees of [-10, 5, 20, 35, 50, 65, 80, 100, 115, 130, 145, 160, 172]) {
            const t = (degrees * Math.PI) / 180;
            let near = 0, far = before.a + cut.a + before.b + cut.b + 40;
            const bodyAt = (d: number) => ({ x: before.x + Math.cos(t) * d, y: before.y + Math.sin(t) * d, a: cut.a, b: cut.b, n: look.n });
            for (let i = 0; i < 9; i++) {
              const d = (near + far) / 2;
              if (apart(before, bodyAt(d)) < want) near = d;
              else far = d;
            }
            const body = bodyAt(far);
            const cost =
              alone(body) + cut.cost + between(body, state.placed, state.placed.length - 1) +
              // One straight under the other is a stack of boxes again.
              (Math.abs(degrees - 90) < 12 ? 6 : 0);
            if (cost < Infinity) next.push({ placed: [...state.placed, { ...body, cut, speech }], cost: state.cost + cost });
          }
      }
    }
    next.sort((p, q) => p.cost - q.cost);
    // Keep ways that differ, not one place moved by a few pixels.
    const seen = new Set<string>();
    // One that is carried on may start anywhere: what follows decides.
    const [across, down] = last ? [18, 12] : [20, 16];
    states = next
      .filter(({ placed }) => {
        const b = placed.at(-1)!;
        const key = `${placed.length > 1 ? placed.map((p) => `${Math.round(p.x / 24)},${Math.round(p.y / 16)}`).join("|") : `${Math.round(b.x / across)},${Math.round(b.y / down)}`}|${b.cut.lines.length}`;
        return !seen.has(key) && seen.add(key);
      })
      .slice(0, last ? BEAM : BEAM * 4);
  });
  return states[0]?.placed ?? [];
}
