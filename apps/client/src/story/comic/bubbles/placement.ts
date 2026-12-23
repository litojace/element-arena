/**
 * Where a panel's bubbles go: near the place its data gives each, clear of
 * every face, of lettering and of each other, close to their speakers, read
 * in the order they are said.
 *
 * A beam search: each line in turn is tried in many places and every way
 * its words can break, the best few dozen starts are kept, and at the end
 * the whole that costs least wins. What places cost: place-costs.ts.
 */
import type { Sliced } from "./in-slices";
import type { Broken } from "./line-breaks";
import { holds, stepAt, type Oval } from "./oval";
import { nudged } from "./nudge";
import type { PanelMap } from "./panel-map";
import {
  aloneCost,
  amongCost,
  EDGE,
  judge,
  reachOf,
  trialsOf,
  type Placement,
  type Start,
  type Trial,
  type Way,
} from "./place-costs";
import type { Speech } from "./speech";
import { melts } from "./voices";

/** How far one speaker's two bubbles overlap (barely: only its spikes are
 *  under the next, for a shout whose middle line is as wide as it is). */
const OVERLAP = { melted: 4, lapped: 5, barely: 1 };
/** The directions a bubble may carry on in, degrees (90: straight down). */
const CARRY_ON = [-10, 5, 20, 35, 50, 65, 80, 100, 115, 130, 145, 160, 172].map(
  (degrees) => (degrees * Math.PI) / 180,
);
/** Clear px round the words where two join: from the seam of two run into
 *  one, and from the bubble that laps over a shout, its ink counted. */
const WORDS_CLEAR = { melted: 4, lapped: 7 };
/** What words nearer than that cost: only tight by a seam, else half hidden. */
const CRAMPED = { melted: 12, lapped: 250 };
/** Px between the places tried first. (The last pass, nudge.ts, finds the
 *  exact spot.) */
const ACROSS = 10,
  DOWN = 6;
/**
 * How wide the search is: the starts kept after each line, more where the
 * next is joined to it, and the most of them that go on from one start (a
 * few places that suit the first line best would crowd out the ones that
 * leave room for the last).
 */
interface Width {
  free: number;
  carried: number;
  fromOne: number;
}
const QUICK: Width = { free: 128, carried: 200, fromOne: 8 };
/** Several times slower: for a panel the quick one finds no good way for. */
const WIDE: Width = { free: 400, carried: 600, fromOne: 40 };
/** As much again, for three lines or more still in each other's way (with
 *  one or two the wide one misses nothing). */
const WIDEST: Width = { free: 1500, carried: 2500, fromOne: 80 };
/** What the whole of a good panel costs at most, by the line, */
const GOOD = 60;
/** and one with nothing covered or out of order. */
const PASSABLE = 120;

/** Of the starts at the end, how many get the last touch (nudge.ts). */
const FINISHED = 6;

/** Every place on the panel a line could have, the best of each corner. */
function* freeWays(
  speech: Speech,
  hasTail: boolean,
  map: PanelMap,
): Sliced<readonly Way[]> {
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
    for (let x = a + edge; x <= map.width - a - edge; x += ACROSS * unit) {
      for (let y = b + edge; y <= map.height * 0.8; y += DOWN * unit) add(x, y);
      yield;
    }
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

/** Whether a bubble joined to another comes within `clear` px of its words. */
function crampsWords(
  over: Oval,
  body: Oval,
  { widths }: Broken,
  { unit, lineHeight }: Speech,
  clear: number,
) {
  return widths.some((width, i) => {
    const middle = body.y + (i - (widths.length - 1) / 2) * lineHeight;
    return [-1, 1].some((side) =>
      [-0.4, 0, 0.4].some((share) =>
        holds(
          over,
          {
            x: body.x + (side * width) / 2,
            y: middle + share * lineHeight,
          },
          clear * unit,
        ),
      ),
    );
  });
}

/** One way to join a bubble to the one before: how far off, at what cost. */
interface Joint {
  fit: Trial;
  x: number;
  y: number;
  cost: number;
}

/** Every way `speech` may be joined to a bubble shaped as `held`. They are
 *  the same wherever that one stands. */
function jointsTo(
  held: Trial,
  before: Speech,
  speech: Speech,
  fits: readonly Trial[],
): Joint[] {
  const join = melts(before.voice, speech.voice) ? "melted" : "lapped";
  const clear = WORDS_CLEAR[join];
  // Over a shout, as deep as its spikes, or, for its words' sake, less.
  const overlaps =
    join === "melted"
      ? [OVERLAP.melted]
      : [
          OVERLAP.lapped + Math.max(0, reachOf(before) - 5),
          OVERLAP.lapped,
          OVERLAP.barely,
        ];
  const from: Oval = { x: 0, y: 0, a: held.a, b: held.b };
  return fits.flatMap((fit) =>
    CARRY_ON.flatMap((angle) =>
      overlaps.map((overlap, less) => {
        const { x, y } = stepAt(from, fit, angle, -overlap * speech.unit);
        const body = { x, y, a: fit.a, b: fit.b };
        // Straight under the other, the two are a stack of boxes.
        const stacked = Math.abs(Math.cos(angle)) < 0.2 ? 6 : 0;
        // (The one on top of a shout keeps its own paper round its words.)
        const cramped =
          crampsWords(body, from, held.words, before, clear) ||
          (join === "melted" &&
            crampsWords(from, body, fit.words, speech, clear));
        const cost =
          fit.cost + stacked + less * 4 + (cramped ? CRAMPED[join] : 0);
        return { fit, x, y, cost };
      }),
    ),
  );
}

/** The ways a line carries on from the one before it, joined to it. */
function carriedWays(
  speech: Speech,
  before: Speech,
  hasTail: boolean,
  map: PanelMap,
): (from: Way) => Way[] {
  const fits = trialsOf(speech);
  const known = new Map<Trial, Joint[]>();
  return ({ body: from, fit: held }) => {
    let joints = known.get(held);
    if (!joints)
      known.set(held, (joints = jointsTo(held, before, speech, fits)));
    return joints.map(({ fit, x, y, cost }) => {
      const body = { x: from.x + x, y: from.y + y, a: fit.a, b: fit.b };
      return {
        body,
        fit,
        cost: aloneCost(body, fit, speech, hasTail, map) + cost,
      };
    });
  };
}

/** How many ways on from one start are worth weighing against the others'
 *  (keepBest drops near doubles, so a few times those it keeps). */
const mostFromOne = (starts: number, carriedOn: boolean, width: Width) =>
  4 *
  Math.max(
    width.fromOne,
    Math.ceil((carriedOn ? width.carried : width.free) / starts),
  );

/** Which starts to go on from: the best, no two nearly the same, and not
 *  all from the same start. */
function keepBest(starts: Start[], carriedOn: boolean, width: Width) {
  starts.sort((p, q) => p.cost - q.cost);
  const most = carriedOn ? width.carried : width.free;
  const kept = differing(starts, most * 4, ({ ways }) => {
    const [across, down] = ways.length > 1 ? [24, 16] : [18, 12];
    const places = ways.map(
      ({ body }) =>
        `${Math.round(body.x / across)},${Math.round(body.y / down)}`,
    );
    return `${places.join("|")}|${ways.at(-1)!.fit.words.lines.length}`;
  });
  const goneOn = new Map<Way | undefined, number>();
  const [fair, more]: Start[][] = [[], []];
  for (const start of kept) {
    const from = start.ways.at(-2);
    const count = goneOn.get(from) ?? 0;
    goneOn.set(from, count + 1);
    (count < width.fromOne ? fair : more).push(start);
  }
  return [...fair, ...more].slice(0, most);
}

/** Give every line its bubble. */
export function* placing(speeches: Speech[], map: PanelMap): Sliced<Placement> {
  const lines = speeches.length;
  let best = yield* searched(speeches, map, QUICK);
  for (const { width, over } of [
    { width: WIDE, over: GOOD * lines },
    { width: WIDEST, over: lines > 2 ? PASSABLE * lines : Infinity },
  ]) {
    if (best.cost <= over) break;
    const wider = yield* searched(speeches, map, width);
    if (wider.cost < best.cost) best = wider;
  }
  return best;
}

function* searched(
  speeches: Speech[],
  map: PanelMap,
  width: Width,
): Sliced<Placement> {
  let starts: Start[] = [{ ways: [], cost: 0 }];
  for (const [i, speech] of speeches.entries()) {
    const carriedOn = !!speeches[i + 1]?.follows;
    const hasTail = !carriedOn;
    const waysAfter = speech.follows
      ? carriedWays(speech, speeches[i - 1], hasTail, map)
      : undefined;
    const free = waysAfter ? [] : yield* freeWays(speech, hasTail, map);
    const next: Start[] = [];
    const most = mostFromOne(starts.length, carriedOn, width);
    for (const start of starts) {
      const before = start.ways.at(-1);
      const ways = waysAfter && before ? waysAfter(before) : free;
      const tried = ways.map((way) => ({
        way,
        cost:
          start.cost + way.cost + amongCost(way.body, speech, start, speeches),
      }));
      tried.sort((p, q) => p.cost - q.cost);
      for (const { way, cost } of tried.slice(0, most))
        next.push({ ways: [...start.ways, way], cost });
      yield;
    }
    starts = keepBest(next, carriedOn, width);
    yield;
  }
  // (The best before the last touch is often not the best after it.)
  const judged: { start: Start; cost: number }[] = [];
  for (const start of starts.slice(0, width.free)) {
    judged.push({ start, cost: judge(start, speeches, map).cost });
    yield;
  }
  judged.sort((p, q) => p.cost - q.cost);
  let best: Placement | undefined;
  for (const { start } of judged.slice(0, FINISHED)) {
    const placed = yield* nudged(start, speeches, map);
    if (!best || placed.cost < best.cost) best = placed;
  }
  return best!;
}
