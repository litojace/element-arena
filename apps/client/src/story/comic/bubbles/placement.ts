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
import {
  alongTail,
  crossings,
  othersThan,
  tailTo,
  toHead,
  type Tail,
} from "./tail";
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
const KEPT = { free: 128, carried: 200 };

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
    tailTo(
      body,
      goal,
      { ...VOICE_LOOKS[speech.voice].tail, shared: speech.goals.length > 1 },
      speech.unit,
      map,
    ),
  );

/** What a tail costs by its way: too short, too long, going up, across
 *  someone else. */
function tailCost(
  tail: Tail,
  goal: Speech["goals"][number],
  body: Oval,
  unit: number,
  map: PanelMap,
) {
  const { root, tip, clear } = tail;
  const length = Math.hypot(tip.x - root.x, tip.y - root.y) / unit;
  let cost = 0;
  if ("figure" in goal) {
    const far = clear / unit;
    cost =
      Math.max(0, far - 27) * 0.4 +
      // (Across half the panel, nobody follows it.)
      Math.max(0, far - 75) * 2.5 +
      Math.max(0, 13 - far) * 6 +
      (tip.y < body.y ? 40 : 0);
  } else cost = Math.max(0, length - 40) * 0.4;
  return cost + crossings(tail, goal, map) * 20;
}

/** A place past the panel's edge: only where there is no other. */
const OUTSIDE = 1000;
/** From this cost on a place isn't worth drawing its tail, and costs what a
 *  very bad one would, or it would look better than those with theirs. */
const HOPELESS = 160;
const TAIL_UNSEEN = 400;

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
  if (!hasTail) return cost;
  if (cost > HOPELESS) return cost + TAIL_UNSEEN;
  tailsOf(body, speech, map).forEach((tail, i) => {
    const goal = speech.goals[i];
    cost += tailCost(tail, goal, body, unit, map);
    if ("figure" in goal)
      cost +=
        (Math.max(0, Math.abs(x - goal.figure.mouth.x) - a) * 0.15) / unit;
  });
  return cost;
}

/** Whether the lower of two bubbles has its name between them. */
function nameBetween(body: Oval, speech: Speech, other: Oval, said: Speech) {
  const [upper, named] = body.y > other.y ? [other, speech] : [body, said];
  return named.named && Math.abs(body.x - other.x) < upper.a + named.name / 2;
}

/** What standing among the ones before it costs a body. */
function amongCost(body: Oval, speech: Speech, start: Start, all: Speech[]) {
  const { unit } = speech;
  let cost = 0;
  start.ways.forEach(({ body: other }, i) => {
    const joined = speech.follows && i === start.ways.length - 1;
    if (!joined) {
      const clear =
        apart(body, other) / unit -
        reachOf(speech) -
        reachOf(all[i]) -
        (nameBetween(body, speech, other, all[i]) ? NAME_ROOM * 0.7 : 0);
      if (clear < BETWEEN) cost += (BETWEEN - clear) * 12;
    }
    // Read across, then down: the next is to the right at about the same
    // height, or lower by half a bubble at least.
    const from =
      body.x > other.x + other.a * 0.3
        ? other.y - other.b * 0.6
        : other.y + other.b;
    if (body.y < from) cost += 40 + ((from - body.y) * 4) / unit;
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
  const near = differing(
    ways,
    hasTail ? 120 : 280,
    ({ body, fit }) =>
      (Math.round(body.x / 14) * 1000 + Math.round(body.y / 8)) * 10 +
      fit.words.lines.length,
  );
  // And the best of every part of the panel: where the bubbles before it
  // took the good places, it needs one further off.
  const parts = differing(
    ways,
    70,
    ({ body }) =>
      Math.round(body.x / (42 * unit)) * 1000 +
      Math.round(body.y / (20 * unit)),
  );
  return [...new Set([...near, ...parts])];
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

/** Whether a bubble laid over another one hides any of its words. */
function hidesWords(
  over: Oval,
  { body, fit, speech }: Way & { speech: Speech },
) {
  const { widths } = fit.words;
  return widths.some((width, i) => {
    const middle = body.y + (i - (widths.length - 1) / 2) * speech.lineHeight;
    return [-1, 1].some((side) =>
      [-0.4, 0, 0.4].some((share) =>
        holds(
          over,
          {
            x: body.x + (side * width) / 2,
            y: middle + share * speech.lineHeight,
          },
          4 * speech.unit,
        ),
      ),
    );
  });
}

/** The ways a line may carry on from the one before, joined to it. */
function carriedWays(
  speech: Speech,
  before: Way & { speech: Speech },
  fits: readonly Trial[],
  hasTail: boolean,
  map: PanelMap,
): Way[] {
  const melted = melts(before.speech.voice, speech.voice);
  // Over a shout, as deep as its spikes, or, for its words' sake, less.
  const overlaps = melted
    ? [OVERLAP.melted]
    : [
        OVERLAP.lapped + Math.max(0, reachOf(before.speech) - 5),
        OVERLAP.lapped,
      ];
  return fits.flatMap((fit) =>
    CARRY_ON.flatMap((angle) =>
      overlaps.map((overlap, less) => {
        const at = stepAt(before.body, fit, angle, -overlap * speech.unit);
        const body = { ...at, a: fit.a, b: fit.b };
        // Straight under the other, the two are a stack of boxes.
        const stacked = Math.abs(Math.cos(angle)) < 0.2 ? 6 : 0;
        const hides = !melted && hidesWords(body, before) ? 250 : 0;
        const cost =
          aloneCost(body, fit, speech, hasTail, map) +
          fit.cost +
          stacked +
          less * 4 +
          hides;
        return { body, fit, cost };
      }),
    ),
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
  const rivals = othersThan(own, map);
  let crossed = 0;
  let unsure = 0;
  const way = alongTail(tail);
  for (const p of way) {
    if (others.some((o) => holds(o, p, 2 * unit))) crossed += 30;
    for (const figure of rivals)
      if (toHead(p, figure) < 2.5 * unit) crossed += 20;
  }
  if (own) {
    const near = toHead(tail.tip, own);
    unsure = Math.max(0, near / unit - 22);
    for (const figure of rivals)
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
      // (Two in one breath can't both have it near: their names say it.)
      cost += trouble.crossed;
      if (bubble.tails.length === 1) cost += trouble.unsure * 4;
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
              { ...before, speech: speeches[i - 1] },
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
