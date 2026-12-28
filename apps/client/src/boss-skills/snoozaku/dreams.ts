// The Dream Sequence as a constellation: each right step sends a star to its
// place on the ring round Snoozaku. Solved, they all rush to its lamp; a
// wrong step puts them out, and the Nightmare breaks over the court.
import { somnaraPads } from "../../../../../packages/shared/src/raid";
import type { Fx } from "../../fx-engine";
import { CONSTELLATION } from "../../raid-cloud-deck-pieces";
import { correctStepPad } from "../../raid-somnara-art";
import { play } from "../kit/calm";
import { clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound } from "../kit/thrown";
import {
  drawPuff,
  drawRollOut,
  drawSparks,
  heartOf,
  netOf,
  turning,
} from "./clouds";
import { DREAM } from "./palette";
import { offRunes } from "./runes";

/** How long a star takes to its place, and what comes after a dream (s). */
const FLIES = 0.55,
  ENDS = { solved: 1.3, nightmare: 1.4 },
  /** The moment of each that Reduce motion holds. */
  HELD = { solved: 0.95, nightmare: 0.3 };
/** How far out the Nightmare breaks (px): the server's own ring. */
const NIGHTMARE = 500;
/** Its torn wisps: how many, how long, and how thick at the cloud (px). */
const WISPS = { low: 12, else: 22 },
  WISP = { long: [90, 190], thick: [11, 20] } as const;

interface Star {
  /** The pad it rises from, and its place among the dream's. */
  x: number;
  y: number;
  place: number;
  age: number;
}
export class Dreams {
  stars: Star[] = [];
  /** How many steps this dream has. */
  length = 0;
  ending?: {
    how: "solved" | "nightmare";
    age: number;
    stars: Star[];
    length: number;
  };
  private raid = -1;
  private last = -1;
  private event = -1;
  private mistakes = 0;
  private solved = 0;

  follow({ state }: Stage, clock: number) {
    const r = state.raid!,
      mistakes = r.dreamMistakes ?? 0,
      solved = r.dreamsSolved ?? 0,
      step =
        state.phase === "paused" || this.last < 0
          ? 0
          : clamp(clock - this.last, 0, 0.1);
    this.last = clock;
    if (r.seed !== this.raid) {
      this.raid = r.seed;
      this.stars = [];
      this.ending = undefined;
      this.mistakes = mistakes;
      this.solved = solved;
      this.event = Math.max(-1, ...state.events.map((e) => e.id));
    }
    for (const s of [...this.stars, ...(this.ending?.stars ?? [])])
      s.age += step;
    if (this.ending && (this.ending.age += step) > ENDS[this.ending.how])
      this.ending = undefined;
    // The steps first: the last one of a dream comes with its end.
    for (const e of state.events) {
      if (e.id <= this.event) continue;
      if (correctStepPad(e, r.variant))
        this.stars.push({ x: e.x, y: e.y, place: this.stars.length, age: 0 });
      this.event = e.id;
    }
    if (r.dream) this.length = r.dream.length;
    const how =
      mistakes > this.mistakes
        ? "nightmare"
        : solved > this.solved
          ? "solved"
          : undefined;
    this.mistakes = mistakes;
    this.solved = solved;
    if (how) {
      this.ending = { how, age: 0, stars: this.stars, length: this.length };
      this.stars = [];
    } else if (!r.dream) this.stars = [];
    return this;
  }
}
const all = new WeakMap<Fx, Dreams>();
export function dreamsOf(fx: Fx) {
  let mine = all.get(fx);
  if (!mine) all.set(fx, (mine = new Dreams()));
  return mine;
}

/** The i-th of a dream's places on the ring inlaid in the floor. */
const placeOf = (i: number, length: number) => {
  // (Clear of the two healing springs, straight up and down from it.)
  const a = -Math.PI / 3 + (i / Math.max(1, length)) * TAU;
  return {
    x: CONSTELLATION.x + Math.cos(a) * CONSTELLATION.r,
    y: CONSTELLATION.y + Math.sin(a) * CONSTELLATION.r,
  };
};
/** Where a star is on its way: it leaps from its pad and drops into place. */
function flightOf(stage: Stage, s: Star, length: number) {
  const u = stage.calm ? 1 : clamp(s.age / FLIES),
    to = placeOf(s.place, length),
    k = smooth(u);
  return {
    x: mix(s.x, to.x, k),
    y: mix(s.y, to.y, k),
    up: 16 + 120 * 4 * u * (1 - u) + 3 * Math.sin(s.age * 3) * k,
    there: u >= 1,
    seen: smooth(s.age / 0.07),
  };
}
/** The line of light between the stars that are in their places. */
function thread(
  stage: Stage,
  stars: readonly Star[],
  length: number,
  alpha: number,
) {
  const g = stage.fx.floorSolid;
  for (let i = 1; i < stars.length; i++) {
    const drawn = smooth((stars[i].age - FLIES) / 0.3);
    if (drawn <= 0) continue;
    const a = placeOf(i - 1, length),
      b = placeOf(i, length),
      x = mix(a.x, b.x, drawn),
      y = mix(a.y, b.y, drawn);
    g.lineStyle(7, DREAM.night[1], 0.6 * alpha).lineBetween(a.x, a.y, x, y);
    g.lineStyle(2.6, DREAM.gold[2], alpha).lineBetween(a.x, a.y, x, y);
  }
}
/** The dream so far: its stars in their places, the empty ones as sockets. */
function sofar(stage: Stage, { stars, length }: Dreams) {
  for (let i = stars.length; i < length; i++) {
    const { x, y } = placeOf(i, length);
    stage.fx.floorSolid
      .fillStyle(DREAM.night[1], 0.55)
      .fillCircle(x, y, 15)
      .lineStyle(2.5, DREAM.cloud[2], 0.9)
      .strokeCircle(x, y, 15);
  }
  thread(stage, stars, length, 0.9);
  for (const s of stars) {
    const at = flightOf(stage, s, length),
      landed = s.age - FLIES;
    stage.put(
      at.there ? "star-2" : turning(stage.sway, s.place),
      at.x,
      at.y,
      at.up,
      {
        scale:
          0.72 * (1 + 0.35 * Math.exp(-Math.max(0, landed) * 8) * +at.there),
        turn: at.there ? 0.12 * Math.sin(stage.sway * 2 + s.place) : 0,
        alpha: at.seen,
        clear: true,
      },
    );
    if (at.there)
      drawSparks(
        stage,
        thrownRound(
          at.x,
          at.y,
          8,
          stage.low ? 3 : 7,
          [40, 90],
          [120, 220],
          s.place * 17 + 5,
        ),
        landed,
        0.6,
      );
  }
}
/** Solved: they rush in to the lamp, and it wakes in a burst of cloud and light. */
function solved(
  stage: Stage,
  { age, stars, length }: NonNullable<Dreams["ending"]>,
) {
  const { x } = stage.boss,
    heart = heartOf(stage),
    { ground } = heart,
    first = FLIES,
    out = age - first - 0.12;
  thread(stage, stars, length, 0.9 * (1 - smooth(age / first)));
  for (const s of stars) {
    // The last one is still on its way: it goes straight there.
    const at = flightOf(stage, s, length),
      from = s.age - age < FLIES ? { x: s.x, y: s.y } : at,
      u = clamp((age - 0.03 * s.place) / first) ** 2;
    if (u >= 1) continue;
    stage.put(
      turning(stage.sway, s.place),
      mix(from.x, heart.x, u),
      mix(from.y, ground, u),
      mix(at.up, heart.up, u) + 60 * Math.sin(u * Math.PI),
      {
        scale: 0.72 * (1 - 0.4 * u),
        clear: true,
        body: heart.body,
      },
    );
  }
  if (out < 0) return;
  drawRollOut(stage, x, ground - 6, [40, 170], out / 0.7, {
    count: stage.low ? 6 : 11,
    size: [0.6, 1.25],
    seed: 7,
  });
  drawSparks(
    stage,
    thrownRound(
      heart.x,
      ground - 20,
      40,
      stage.low ? 8 : 20,
      [120, 300],
      [220, 420],
      71,
    ),
    out,
    0.95,
  );
}
/**
 * A wisp torn off the ring of cloud at the angle `a` and drawn in toward the
 * middle, bending as it goes: thick where it leaves, nothing at its end.
 */
function wisp(
  x: number,
  y: number,
  r: number,
  a: number,
  long: number,
  thick: number,
) {
  const n = 8,
    side = (way: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const u = i / n,
          far = Math.max(0, r - long * u),
          turn = a + 0.42 * u ** 1.5,
          half = (way * thick * (1 - u) ** 0.8) / Math.max(40, far);
        return {
          x: x + Math.cos(turn + half) * far,
          y: y + Math.sin(turn + half) * far,
        };
      });
  return [...side(-1), ...side(1).reverse()];
}
/** The bad dream itself: dark cloud boiling up out of its net. */
function boilsOver(stage: Stage, age: number) {
  const net = netOf(stage),
    count = stage.low ? 3 : 6;
  for (let i = 0; i < count; i++) {
    const u = (stage.calm ? 0.45 : age / 0.9) - i * 0.05,
      seed = 90 + i * 7,
      way = ((i + 0.5) / count - 0.5) * 2;
    if (u <= 0 || u >= 1) continue;
    drawPuff(
      stage,
      net.x + way * mix(14, 70, easeOut(u)),
      net.ground + 1,
      net.up + mix(-8, 62 - 40 * way * way, easeOut(u)),
      seed,
      {
        scale: mix(0.3, 0.72 + 0.2 * hash(seed + 2), easeOut(u)),
        alpha: smooth(u / 0.12) * smooth((1 - u) / 0.5),
        tint: DREAM.ash[1],
        clear: true,
        body: net.body,
      },
    );
  }
}
/** The stars go out and fall; a black cloud breaks out of it over everyone. */
function nightmare(
  stage: Stage,
  { age, stars, length }: NonNullable<Dreams["ending"]>,
) {
  const { x, y } = stage.boss,
    u = age / 0.7,
    g = stage.fx.floorSolid;
  for (const s of stars) {
    const at = placeOf(s.place, length),
      falls = Math.max(0, age - 0.12 - 0.05 * s.place);
    stage.put(
      "star-5",
      at.x,
      at.y + 6,
      Math.max(-6, 16 - 420 * falls * falls),
      {
        scale: 0.72,
        turn: (hash(s.place) - 0.5) * 2.4 * Math.min(1, falls * 4),
        alpha: 1 - smooth((age - 0.7) / 0.5),
      },
    );
  }
  boilsOver(stage, age);
  if (u >= 1) return;
  // Held still, it is out at its edge.
  const r = stage.calm
      ? NIGHTMARE
      : mix(50, NIGHTMARE, easeOut(u) * 0.6 + u * 0.4),
    left = 1 - smooth((u - 0.35) / 0.65);
  const count = stage.low ? WISPS.low : WISPS.else;
  for (let i = 0; i < count; i++) {
    const seed = 40 + i * 9;
    g.fillStyle(DREAM.ash[1], (0.3 + 0.25 * hash(seed + 2)) * left).fillPoints(
      wisp(
        x,
        y,
        r,
        ((i + 0.7 * hash(seed)) / count) * TAU,
        Math.min(r * 0.8, mix(...WISP.long, hash(seed + 1))),
        mix(...WISP.thick, hash(seed + 3)),
      ),
      true,
    );
  }
  const pads = somnaraPads(stage.state.raid!.variant);
  // Two rows roll on it, the one behind in the gaps of the one in front.
  for (const [row, back] of [24, 74].entries()) {
    if (stage.low && row) break;
    drawRollOut(stage, x, y + 14, [50, NIGHTMARE - back], u, {
      count: stage.low ? 11 : 13,
      size: [0.7, row ? 1.2 : 1.6],
      tint: DREAM.ash[1],
      seed: 11 + row * 60,
      seen: (px, py, scale) => offRunes(pads, px, py, scale),
    });
  }
}
export function drawDream(stage: Stage, dreams: Dreams) {
  if (stage.state.raid!.dream) sofar(stage, dreams);
  const { ending } = dreams;
  if (ending)
    play(
      stage,
      ending,
      ENDS[ending.how],
      HELD[ending.how],
      ending.how === "solved" ? solved : nightmare,
    );
}
