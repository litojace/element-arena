/**
 * Where a panel's bubbles go: near the place its data gives each, clear of
 * every face, of lettering and of each other, close to their speakers, read
 * in the order they are said.
 *
 * A beam search: each line in turn is tried in many places and every way
 * its words can break, the best few dozen starts are kept, and at the end
 * the whole that costs least wins. What places cost: place-costs.ts.
 */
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

/** How far one speaker's two bubbles overlap. */
const OVERLAP = { melted: 4, lapped: 5 };
/** The directions a bubble may carry on in, degrees (90: straight down). */
const CARRY_ON = [-10, 5, 20, 35, 50, 65, 80, 100, 115, 130, 145, 160, 172].map(
  (degrees) => (degrees * Math.PI) / 180,
);
/** Clear px round the words where two join: from the seam of two run into
 *  one, and from the bubble that laps over a shout, its ink counted. */
const WORDS_CLEAR = { melted: 4, lapped: 7 };
/** What words nearer than that cost: only tight by a seam, else half hidden. */
const CRAMPED = { melted: 12, lapped: 250 };
/** Starts kept after each line; more where the next is joined to it. */
const KEPT = { free: 128, carried: 200 };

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

/** Whether a bubble joined to another comes within `clear` px of its words. */
function crampsWords(
  over: Oval,
  { body, fit }: Pick<Way, "body" | "fit">,
  speech: Speech,
  clear: number,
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
          clear * speech.unit,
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
  const join = melted ? "melted" : "lapped";
  const clear = WORDS_CLEAR[join];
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
        // (The one on top of a shout keeps its own paper round its words.)
        const cramped =
          crampsWords(body, before, before.speech, clear) ||
          (melted && crampsWords(before.body, { body, fit }, speech, clear));
        const cost =
          aloneCost(body, fit, speech, hasTail, map) +
          fit.cost +
          stacked +
          less * 4 +
          (cramped ? CRAMPED[join] : 0);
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
  let best = { start: starts[0], cost: Infinity };
  for (const start of starts.slice(0, KEPT.free)) {
    const { cost } = judge(start, speeches, map);
    if (cost < best.cost) best = { start, cost };
  }
  return nudged(best.start, speeches, map);
}
