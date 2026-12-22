/**
 * Where a panel's bubbles go: near the place its data gives each, clear of
 * every face, of lettering and of each other, close to their speakers, read
 * in the order they are said.
 *
 * A beam search: each line in turn is tried in many places and every way
 * its words can break, the best few dozen starts are kept, and at the end
 * the whole that costs least wins (judge). All costs are in the same made-up
 * unit: covering a px² of a face costs about one.
 */
import { fitsOf, type Fit } from "./body-fit";
import { apart, holds, spanAt, stepAt, type Oval } from "./oval";
import type { PanelMap } from "./panel-map";
import type { Bubble, Speech } from "./speech";
import { alongTail, tailTo, toHead, type Tail } from "./tail";
import { melts, VOICE_LOOKS } from "./voices";

/** Clear px, at 12 px letters: from the panel's edge, */
const EDGE = 5;
/** between two bubbles, */
const BETWEEN = 7;
/** round a bubble, off what it shouldn't cover, */
const ROUND = 2;
/** and over a bubble for its name. */
export const NAME_ROOM = 14;
/** How far one speaker's two bubbles overlap. */
const OVERLAP = { melted: 5.5, lapped: 5 };
/** The directions a bubble may carry on in, degrees (90: straight down). */
const CARRY_ON = [-10, 5, 20, 35, 50, 65, 80, 100, 115, 130, 145, 160, 172].map(
  (degrees) => (degrees * Math.PI) / 180,
);
/** Starts kept after each line; more where the next is joined to it. */
const KEPT = { free: 64, carried: 200 };

/** One line's ways: what it costs, whatever else is said. */
interface Way {
  body: Oval;
  fit: Fit;
  cost: number;
}
interface Start {
  ways: readonly Way[];
  cost: number;
}

/** How far apart the strips are that a body's cover is added up in, px. */
const STRIP = 4;
/** An oval's half width at each strip from its top down: one for each fit,
 *  tried in thousands of places. */
type Strips = Float32Array;
function stripsOf(a: number, b: number): Strips {
  const strips = new Float32Array(Math.ceil((2 * b) / STRIP));
  for (let i = 0; i < strips.length; i++)
    strips[i] = a * spanAt((i + 0.5) * STRIP - b, b);
  return strips;
}

/** What a body with these strips, its top at `top`, covers that it shouldn't. */
function covered(strips: Strips, x: number, top: number, map: PanelMap) {
  let sum = 0;
  for (let i = 0; i < strips.length; i++)
    sum += map.strip(top + (i + 0.5) * STRIP, x - strips[i], x + strips[i]);
  return sum;
}

/** A fit ready to be tried in many places. */
interface Trial extends Fit {
  strips: Strips;
}
const trialsOf = (speech: Speech): Trial[] =>
  fitsOf(speech).map((fit) => {
    const more = ROUND * speech.unit + reachOf(speech) * speech.unit;
    return { ...fit, strips: stripsOf(fit.a + more, fit.b + more) };
  });

const reachOf = (speech: Speech) => VOICE_LOOKS[speech.voice].reach;
const tailsOf = (body: Oval, speech: Speech, map: PanelMap) =>
  speech.goals.map((goal) =>
    tailTo(body, goal, VOICE_LOOKS[speech.voice].tail, speech.unit, map),
  );

/** What a tail costs by its way: too short, too long, going up. */
function tailCost(tail: Tail, body: Oval, unit: number, inside: boolean) {
  const { root, tip, clear } = tail;
  const length = Math.hypot(tip.x - root.x, tip.y - root.y) / unit;
  if (!inside) return Math.max(0, length - 40) * 0.4;
  const far = clear / unit;
  return (
    Math.max(0, far - 27) * 0.4 +
    Math.max(0, 13 - far) * 6 +
    (tip.y < body.y ? 40 : 0)
  );
}

/** A place past the panel's edge: only where there is no other. */
const OUTSIDE = 1000;

/** The cost of a body by itself, whatever else is said. */
function aloneCost(
  body: Oval,
  { strips }: Trial,
  speech: Speech,
  hasTail: boolean,
  map: PanelMap,
): number {
  const { unit, wish } = speech;
  const reach = reachOf(speech) * unit;
  const name = speech.named ? NAME_ROOM * unit : 0;
  const edge = EDGE * unit + reach;
  const { x, y, a, b } = body;
  const outside =
    Math.max(0, edge - (x - a)) +
    Math.max(0, x + a - map.width + edge) +
    Math.max(0, edge + name - (y - b)) +
    Math.max(0, y + b - map.height + edge);
  if (outside > 0.5) return OUTSIDE * (1 + outside);
  const from = y - b - reach - ROUND * unit;
  let cost = (covered(strips, x, from, map) * 0.9) / unit ** 2;
  if (name) {
    const top = y - b - reach;
    for (let row = top - name; row < top; row += 4)
      cost +=
        (map.strip(row, x - speech.name / 2, x + speech.name / 2) * 0.55) /
        unit ** 2;
  }
  const past =
    Math.max(0, wish.left - (x - a)) + Math.max(0, x + a - wish.right);
  cost += (past * 0.3) / unit;
  if (!speech.follows) cost += (Math.abs(y - b - wish.top) * 0.16) / unit;
  // (A place this bad is never taken: no need to look further.)
  if (hasTail && cost < 160)
    tailsOf(body, speech, map).forEach((tail, i) => {
      const goal = speech.goals[i];
      cost += tailCost(tail, body, unit, "figure" in goal);
      if ("figure" in goal)
        cost +=
          (Math.max(0, Math.abs(x - goal.figure.mouth.x) - a) * 0.15) / unit;
    });
  return cost;
}

/** What standing among the ones before it costs a body. */
function amongCost(body: Oval, speech: Speech, start: Start, all: Speech[]) {
  const { unit } = speech;
  const order = (o: Oval) => o.y + o.x * 0.3;
  let cost = 0;
  start.ways.forEach(({ body: other }, i) => {
    const joined = speech.follows && i === start.ways.length - 1;
    if (!joined) {
      const clear =
        apart(body, other) / unit -
        reachOf(speech) -
        reachOf(all[i]) -
        (speech.named ? NAME_ROOM * 0.7 : 0);
      if (clear < BETWEEN) cost += (BETWEEN - clear) * 12;
    }
    // Read left to right, then down: a later one never comes before.
    const late = order(other) - order(body);
    if (late > 0) cost += 12 + late * 0.9;
    if (body.y < other.y - 10 * unit && body.x < other.x) cost += 40;
  });
  return cost;
}

/** Every place on the panel a line could have, the best of each corner. */
function freeWays(
  speech: Speech,
  hasTail: boolean,
  map: PanelMap,
): readonly Way[] {
  const { unit } = speech;
  const ways: Way[] = [];
  for (const fit of trialsOf(speech)) {
    const { a, b } = fit;
    const edge = EDGE * unit;
    const add = (x: number, y: number) => {
      const body = { x, y, a, b };
      const cost = aloneCost(body, fit, speech, hasTail, map) + fit.cost;
      ways.push({ body, fit, cost });
    };
    for (let x = a + edge; x <= map.width - a - edge; x += 8 * unit)
      for (let y = b + edge; y <= map.height * 0.8; y += 4 * unit) add(x, y);
    // (Too big for the panel: in its middle.)
    if (!ways.length) add(map.width / 2, Math.max(b + edge, map.height / 3));
  }
  ways.sort((p, q) => p.cost - q.cost);
  return differing(
    ways,
    hasTail ? 160 : 320,
    ({ body, fit }) =>
      (Math.round(body.x / 14) * 1000 + Math.round(body.y / 8)) * 10 +
      fit.words.lines.length,
  );
}

/** The first of each kind, in order, `most` of them. */
function differing<T>(
  items: readonly T[],
  most: number,
  kind: (item: T) => string | number,
) {
  const seen = new Set<string | number>();
  const out: T[] = [];
  for (const item of items) {
    if (out.length === most) break;
    const key = kind(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

/** The ways a line may carry on from the one before, joined to it. */
function carriedWays(
  speech: Speech,
  before: { body: Oval; speech: Speech },
  fits: readonly Trial[],
  hasTail: boolean,
  map: PanelMap,
): Way[] {
  const melted = melts(before.speech.voice, speech.voice);
  const overlap =
    (melted
      ? OVERLAP.melted
      : OVERLAP.lapped + Math.max(0, reachOf(before.speech) - 5)) * speech.unit;
  return fits.flatMap((fit) =>
    CARRY_ON.map((angle) => {
      const at = stepAt(before.body, fit, angle, -overlap);
      const body = { ...at, a: fit.a, b: fit.b };
      // Straight under the other, the two are a stack of boxes.
      const stacked = Math.abs(Math.cos(angle)) < 0.2 ? 6 : 0;
      const cost =
        aloneCost(body, fit, speech, hasTail, map) + fit.cost + stacked;
      return { body, fit, cost };
    }),
  );
}

/** Which starts to go on from: the best, no two nearly the same. */
function keepBest(starts: Start[], carriedOn: boolean) {
  starts.sort((p, q) => p.cost - q.cost);
  return differing(starts, carriedOn ? KEPT.carried : KEPT.free, ({ ways }) => {
    const [across, down] = ways.length > 1 ? [24, 16] : [18, 12];
    const places = ways.map(
      ({ body }) =>
        `${Math.round(body.x / across)},${Math.round(body.y / down)}`,
    );
    return `${places.join("|")}|${ways.at(-1)!.fit.words.lines.length}`;
  });
}

/**
 * How well a tail alone says who speaks: it ends nearer its own speaker's
 * head than anyone else's, and crosses nobody's face and no other bubble.
 */
function tailTrouble(
  tail: Tail,
  bubble: Bubble,
  goal: Speech["goals"][number],
  others: readonly Bubble[],
  map: PanelMap,
) {
  const own = "figure" in goal ? goal.figure : undefined;
  const { unit } = bubble.speech;
  let crossed = 0;
  let unsure = 0;
  const way = alongTail(tail);
  for (const p of way) {
    if (others.some((o) => holds(o, p, 2 * unit))) crossed += 30;
    for (const figure of map.figures)
      if (figure !== own && toHead(p, figure) < 4 * unit) crossed += 20;
  }
  if (own) {
    const near = toHead(tail.tip, own);
    unsure = Math.max(0, near / unit - 22);
    for (const figure of map.figures)
      if (figure !== own)
        unsure = Math.max(
          unsure,
          (near * 1.25 - toHead(tail.tip, figure)) / unit,
        );
  }
  return { crossed, unsure };
}

export interface Placement {
  bubbles: Bubble[];
  /** By line: its tail alone doesn't say who speaks. */
  unsure: boolean[];
}

/** A whole start looked at closely, with its tails drawn. */
function judge(start: Start, speeches: Speech[], map: PanelMap) {
  const bubbles = start.ways.map(({ body, fit }, i): Bubble => {
    const speech = speeches[i];
    return {
      ...body,
      speech,
      words: fit.words,
      tails: tailsOf(body, speech, map),
      named: speech.named,
    };
  });
  let cost = start.cost;
  const unsure = bubbles.map((bubble, i) => {
    // The first of two joined gives its tail to the next.
    if (speeches[i + 1]?.follows) return false;
    const others = bubbles.filter((o) => o !== bubble);
    let doubt = 0;
    bubble.tails.forEach((tail, t) => {
      const trouble = tailTrouble(
        tail,
        bubble,
        bubble.speech.goals[t],
        others,
        map,
      );
      cost += trouble.crossed + trouble.unsure * 4;
      doubt = Math.max(doubt, trouble.unsure);
    });
    return doubt > 0;
  });
  return { cost, bubbles, unsure };
}

/** Give every line its bubble. */
export function place(speeches: Speech[], map: PanelMap): Placement {
  let starts: Start[] = [{ ways: [], cost: 0 }];
  speeches.forEach((speech, i) => {
    const carriedOn = !!speeches[i + 1]?.follows;
    const hasTail = !carriedOn;
    const fits = speech.follows ? trialsOf(speech) : [];
    const free = speech.follows ? [] : freeWays(speech, hasTail, map);
    const next: Start[] = [];
    for (const start of starts) {
      const before = start.ways.at(-1);
      const ways =
        speech.follows && before
          ? carriedWays(
              speech,
              { body: before.body, speech: speeches[i - 1] },
              fits,
              hasTail,
              map,
            )
          : free;
      for (const way of ways)
        next.push({
          ways: [...start.ways, way],
          cost:
            start.cost +
            way.cost +
            amongCost(way.body, speech, start, speeches),
        });
    }
    starts = keepBest(next, carriedOn);
  });
  const judged = starts
    .slice(0, KEPT.free)
    .map((start) => judge(start, speeches, map));
  return judged.reduce((best, one) => (one.cost < best.cost ? one : best));
}
