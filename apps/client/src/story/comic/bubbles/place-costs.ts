/**
 * What a bubble's place costs: by itself (aloneCost), among the ones before
 * it (amongCost) and, once every bubble has a place, with the tails drawn
 * (judge). All costs are in the same made-up unit: covering a px² of a face
 * costs about one.
 */
import { fitsOf, type Fit } from "./body-fit";
import { apart, holds, spanAt, type Oval } from "./oval";
import type { Figure, PanelMap } from "./panel-map";
import { tailTimeOf, type Bubble, type Speech, type TailTime } from "./speech";
import {
  alongTail,
  crossings,
  othersThan,
  tailsCross,
  tailTo,
  toBox,
  toHead,
  toRim,
  type Tail,
} from "./tail";
import { VOICE_LOOKS } from "./voices";

/** Clear px, at 12 px letters: from the panel's edge, */
export const EDGE = 5;
/** between two bubbles, */
const BETWEEN = 7;
/** round a bubble, off what it shouldn't cover, */
const ROUND = 2;
/** and over a bubble for its name. */
const NAME_ROOM = 14;
/** Clear px between a name and another's bubble or name. */
const NAME_CLEAR = 5;
/** One line's ways: what it costs, whatever else is said. */
export interface Way {
  body: Oval;
  fit: Trial;
  cost: number;
}
export interface Start {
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
export interface Trial extends Fit {
  strips: Strips;
}
export const trialsOf = (speech: Speech): Trial[] =>
  fitsOf(speech).map((fit) => {
    const more = ROUND * speech.unit + reachOf(speech) * speech.unit;
    return { ...fit, strips: stripsOf(fit.a + more, fit.b + more) };
  });

export const reachOf = (speech: Speech) => VOICE_LOOKS[speech.voice].reach;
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

/** A tail's tip further from its speaker's head than this many px doesn't say
 *  who speaks, and each px more costs this. */
const UNSURE = { from: 22, cost: 10 };

/** What a tail costs by its way: too short, too long, going up, across
 *  someone else. */
function tailCost(
  tail: Tail,
  goal: Speech["goals"][number],
  body: Oval,
  { unit, voice }: Speech,
  map: PanelMap,
) {
  const { root, tip, clear } = tail;
  const length = Math.hypot(tip.x - root.x, tip.y - root.y) / unit;
  // (Among a shout's spikes a short tail is one more spike.)
  const shortest = 13 + VOICE_LOOKS[voice].reach;
  let cost = 0;
  if ("figure" in goal) {
    const far = clear / unit;
    cost =
      Math.max(0, far - 27) * 0.4 +
      // (Across half the panel, nobody follows it.)
      Math.max(0, far - 75) * 2.5 +
      Math.max(0, shortest - far) * 9 +
      Math.max(0, toBox(tip, goal.figure.headBox) / unit - UNSURE.from) *
        UNSURE.cost +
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

/** A tail's edge this near somebody else's head, px at 12 px letters, reads
 *  as on them, and costs this at each of a few points along it. */
const ON_THEM = 4;
const BRUSHED = 45;
/** Everyone a tail to `goal` must keep off. */
const rivalsOf = (goal: Speech["goals"][number], map: PanelMap) =>
  othersThan("figure" in goal ? goal.figure : undefined, map);
/** At how many points along its `way` a tail is on one of these. */
function brushed(
  way: ReturnType<typeof alongTail>,
  rivals: readonly Figure[],
  unit: number,
) {
  let count = 0;
  for (const p of way) {
    const near = p.half + ON_THEM * unit;
    for (const figure of rivals)
      // (Its box first: thousands of tails are tried.)
      if (toBox(p, figure.rimBox) < near && toRim(p, figure) < near) count++;
  }
  return count;
}

/** The cost of a body by itself, whatever else is said. */
export function aloneCost(
  body: Oval,
  { strips }: Trial,
  speech: Speech,
  tailTime: TailTime,
  map: PanelMap,
): number {
  const { unit, wish } = speech;
  const reach = reachOf(speech) * unit;
  const name = speech.named ? NAME_ROOM * unit : 0;
  const edge = EDGE * unit + reach;
  const { x, y, a, b } = body;
  // (A long name reaches past a small bubble's sides.)
  const half = Math.max(a, name && speech.name / 2 - reach);
  const outside =
    Math.max(0, edge - (x - half)) +
    Math.max(0, x + half - map.width + edge) +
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
  if (tailTime === "none") return cost;
  if (cost > HOPELESS) return cost + TAIL_UNSEEN;
  tailsOf(body, speech, map).forEach((tail, i) => {
    const goal = speech.goals[i];
    // (Seen a moment only: it may be long, but on nobody.)
    if (tailTime === "first") {
      cost += brushed(alongTail(tail), rivalsOf(goal, map), unit) * BRUSHED;
      return;
    }
    cost += tailCost(tail, goal, body, speech, map);
    if ("figure" in goal)
      cost +=
        (Math.max(0, Math.abs(x - goal.figure.mouth.x) - a) * 0.15) / unit;
  });
  return cost;
}

/** About where a bubble's name is, over it. */
function nameOver({ x, y, b }: Oval, speech: Speech): Oval {
  const half = (NAME_ROOM * speech.unit) / 2;
  const top = y - b - reachOf(speech) * speech.unit;
  return { x, y: top - half, a: speech.name / 2, b: half };
}

/** How many px too near each other two bubbles are for the names over them. */
function namesTooNear(body: Oval, speech: Speech, other: Oval, said: Speech) {
  if (!speech.named && !said.named) return 0;
  const mine = speech.named && nameOver(body, speech);
  const theirs = said.named && nameOver(other, said);
  const tooNear = (p: Oval, q: Oval) =>
    Math.max(0, NAME_CLEAR - apart(p, q) / speech.unit);
  return (
    (mine ? tooNear(mine, other) : 0) +
    (theirs ? tooNear(theirs, body) : 0) +
    (mine && theirs ? tooNear(mine, theirs) : 0)
  );
}

/** How much lower still, in its own half heights, a later one starts a row. */
const ROW = 0.6;
/** How much lower, in the first one's half heights, one to the left of it
 *  must be to be read after it. */
const ORDER = 0.84;
/** One this far to the left of the one before it, px, is read first unless
 *  it starts most of a bubble lower ("Duel me.", chapter 2's opening). */
const BACK = { from: 24, lower: 0.75 };

/**
 * How low a body must stand at least to be read after `other`, wherever it
 * is across (tests/visual/comic-reading-order.ts holds the same). Two that
 * are joined lead the eye on by themselves, so they may stand closer.
 */
function readFrom(body: Oval, other: Oval, joined: boolean, unit: number) {
  const left = other.x - body.x;
  /** It starts this much of the other's height below its top. */
  const lower = (share: number) =>
    other.y + (2 * share - 1) * other.b + body.b + unit;
  const under = lower(1) - 2 * unit;
  const onward = left < -0.3 * other.a;
  let least = onward
    ? other.y - other.b
    : other.y + Math.max(other.b * ORDER, body.b - other.b);
  if (left > BACK.from * unit) least = Math.max(least, lower(BACK.lower));
  if (left > 0.7 * (body.a + other.a)) least = Math.max(least, under);
  if (joined) return least;
  if (body.x - body.a < other.x - other.a - 3 * unit)
    return Math.max(least, under);
  const clear = body.x - body.a >= other.x + other.a;
  return Math.max(least, lower(clear ? -0.5 : 0.5));
}

/** What standing among the ones before it costs a body. */
export function amongCost(
  body: Oval,
  speech: Speech,
  start: Start,
  all: Speech[],
) {
  const { unit } = speech;
  let cost = 0;
  start.ways.forEach(({ body: other }, i) => {
    const joined = speech.follows && i === start.ways.length - 1;
    if (!joined) {
      const clear =
        apart(body, other) / unit - reachOf(speech) - reachOf(all[i]);
      if (clear < BETWEEN) cost += (BETWEEN - clear) * 12;
      cost += namesTooNear(body, speech, other, all[i]) * 12;
    }
    // Read across, then down: the next is to the right at about the same
    // height, or lower by half a bubble at least, and its top too: of two
    // side by side, the one that starts higher is read first.
    const onward = body.x > other.x + other.a * 0.3;
    const from = onward
      ? other.y - other.b * 0.6
      : other.y + Math.max(other.b, body.b - other.b * 0.5);
    if (body.y < from) cost += ((from - body.y) * 5) / unit;
    // Higher than this it is read first.
    const least = readFrom(body, other, joined, unit);
    if (body.y < least) cost += 80 + ((least - body.y) * 4) / unit;
    // (Back to the left it is best a whole row down.)
    else if (!onward && !joined)
      cost += (Math.max(0, from + body.b * ROW - body.y) * 3) / unit;
  });
  return cost;
}

/** What two tails across each other cost: neither says who speaks. */
const TANGLED = 150;

/**
 * How well a tail alone says who speaks: it ends nearer its own speaker's
 * head than anyone else's, and crosses nobody's face, no other bubble and
 * no other tail that is drawn.
 */
function tailTrouble(
  tail: Tail,
  bubble: Bubble,
  goal: Speech["goals"][number],
  others: readonly Bubble[],
  drawn: readonly Tail[],
  map: PanelMap,
) {
  const own = "figure" in goal ? goal.figure : undefined;
  const { unit } = bubble.speech;
  const rivals = rivalsOf(goal, map);
  let crossed =
    drawn.filter((o) => o !== tail && tailsCross(tail, o)).length *
    (TANGLED / 2);
  let unsure = 0;
  const way = alongTail(tail);
  crossed += brushed(way, rivals, unit) * BRUSHED;
  for (const p of way)
    if (others.some((o) => holds(o, p, 2 * unit))) crossed += 30;
  if (own) {
    const near = toHead(tail.tip, own);
    unsure = Math.max(0, near / unit - UNSURE.from);
    for (const figure of rivals)
      unsure = Math.max(
        unsure,
        (near * 1.25 - toHead(tail.tip, figure)) / unit,
      );
  }
  return { crossed, unsure };
}

export interface Placement {
  /** How bad the whole of it is: the least is taken. */
  cost: number;
  bubbles: Bubble[];
  /** By line: its name must show, since its tail, or that of the ones
   *  joined after it, doesn't say who speaks. */
  unsure: boolean[];
}

/** A whole start looked at closely, with its tails drawn. */
export function judge(
  start: Start,
  speeches: Speech[],
  map: PanelMap,
): Placement {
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
  // (The first of two joined gives its tail to the next.)
  const pointing = bubbles.filter((_, i) => !speeches[i + 1]?.follows);
  const drawn = pointing.flatMap(({ tails }) => tails);
  const unsure = bubbles.map((bubble) => {
    if (!pointing.includes(bubble)) return false;
    const others = bubbles.filter((o) => o !== bubble);
    let doubt = 0;
    bubble.tails.forEach((tail, t) => {
      const trouble = tailTrouble(
        tail,
        bubble,
        bubble.speech.goals[t],
        others,
        drawn,
        map,
      );
      // (Two in one breath can't both have it near: their names say it.)
      cost += trouble.crossed;
      if (bubble.tails.length === 1) cost += trouble.unsure * UNSURE.cost;
      doubt = Math.max(doubt, trouble.unsure);
    });
    return doubt > 0;
  });
  // Until the next one comes, a first one's own tail is seen too.
  bubbles.forEach((bubble, i) => {
    if (tailTimeOf(speeches[i], speeches[i + 1]) !== "first") return;
    const before = bubbles.slice(0, i);
    const standing = before
      .filter((o) => pointing.includes(o))
      .flatMap(({ tails }) => tails);
    bubble.tails.forEach((tail, t) => {
      const goal = bubble.speech.goals[t];
      cost += tailTrouble(tail, bubble, goal, before, standing, map).crossed;
    });
  });
  // Of those joined, the first has the name: over a later one it would be in
  // the seam.
  for (let i = unsure.length - 1; i > 0; i--)
    if (unsure[i] && speeches[i].follows)
      [unsure[i - 1], unsure[i]] = [true, false];
  return { cost, bubbles, unsure };
}
