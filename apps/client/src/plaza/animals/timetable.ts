/**
 * A Plaza animal's day: where it is and what it does at any moment, worked
 * out from the server's clock alone. So everyone in the Plaza sees the same
 * dog at the same bush, with nothing sent over the network. What it does
 * about the people round it comes on top (corgi-mind.ts, cat-mind.ts).
 *
 * Time is cut into turns of one length. In each the animal walks from the
 * last place to the next, then does one of the things that place is for.
 */
export interface Spot {
  x: number;
  y: number;
}
/** One thing it does, for how long. */
export interface Act {
  /** The stance it draws (GFX.dog, GFX.cat), or "circle". */
  do: string;
  for: number;
  /** Goes on this far ahead while it does it (px). */
  ahead?: number;
  /** What it does instead after dark. */
  atNight?: string;
}
export interface Place extends Spot {
  name: string;
  /** What the place is for: one of these each time it comes. */
  acts: readonly (readonly Act[])[];
  /** The way it faces there. */
  face: 1 | -1;
  /** It gets wet there. */
  wet?: true;
  /** A seat to jump up on: how far above the place it is, and across. */
  seat?: { up: number };
}
export interface Plan extends Spot {
  /** "walk", or what it is doing. */
  do: string;
  atNight?: string;
  /** How long it has been at it, and how long it has left here (s). */
  since: number;
  left: number;
  face: 1 | -1;
  place: Place;
  /** Which turn this is: things that happen once a turn go by it. */
  turn: number;
  /** 0 on the ground, 1 up on the seat. */
  seated: number;
  /** What it will spring at, where it is hovering; gone once it sprang. */
  prey: (Spot & { came: number; fled: number }) | null;
}
export interface Habits {
  places: readonly Place[];
  /** One turn (s), and how fast it walks (px/s). */
  turnS: number;
  speed: number;
  /** So two animals never keep the same time. */
  seed: number;
  /** The place it comes home to for `homeTurns` of every `homeEvery`. */
  home?: { name: string; turns: number; every: number };
  route: (from: Spot, to: Spot) => readonly Spot[];
}

/** Seconds a jump up or down takes (cat-poses.ts, pounce). */
export const HOP_S = 0.62;
/** Up again, and looking about, this long before it goes. */
const RISE_S = 0.9;
/** The ring it turns on before it lies down. */
/** What a hunt is after: this far past where the paws come down (px), off
 *  this long before they do, and out of sight this long after (s). */
const PREY = { ahead: 20, earlyS: 0.26, goneS: 2.6 };
const CIRCLE = { r: 13, s: 1.25 };

/** A number from 0 to 1 for two whole numbers, always the same one. */
export function chance(a: number, b: number): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
/** Every place once, in an order of its own for each round. */
function deal(n: number, seed: number, round: number): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const k = Math.floor(chance(seed + i, round) * (i + 1));
    [order[i], order[k]] = [order[k], order[i]];
  }
  return order;
}

export function makeTimetable(h: Habits) {
  const home = h.home && h.places.find((p) => p.name === h.home!.name),
    roam = h.places.filter((p) => p !== home);
  /** The place of the `k`th outing. A round never starts where the last
   *  one ended. */
  function outing(k: number): Place {
    const n = roam.length,
      round = Math.floor(k / n),
      order = deal(n, h.seed, round),
      before = deal(n, h.seed, round - 1)[n - 1];
    if (order[0] === before) [order[0], order[1]] = [order[1], order[0]];
    return roam[order[k - round * n]];
  }
  function placeOf(turn: number): Place {
    if (!home || !h.home) return outing(turn);
    const { turns, every } = h.home,
      cycle = Math.floor(turn / every),
      at = turn - cycle * every;
    return at < turns ? home : outing(cycle * (every - turns) + at - turns);
  }
  const actsOf = (turn: number): readonly Act[] => {
    const { acts } = placeOf(turn);
    return acts[Math.floor(chance(h.seed + 7, turn) * acts.length)];
  };
  /** Where a turn leaves it: the place, and as far on as it went there. */
  const endOf = (turn: number): Spot => {
    const p = placeOf(turn),
      on = actsOf(turn).reduce((sum, a) => sum + (a.ahead ?? 0), 0);
    return { x: p.x + on * p.face, y: p.y };
  };

  interface Walk {
    turn: number;
    points: readonly Spot[];
    /** How far along each point is, and how long the walk takes (s). */
    far: number[];
    s: number;
  }
  let walk: Walk | null = null;
  function walkOf(turn: number): Walk {
    if (walk?.turn === turn) return walk;
    const from = endOf(turn - 1),
      to = placeOf(turn),
      stays = placeOf(turn - 1) === to && !!to.seat,
      points = stays ? [to] : [from, ...h.route(from, to), to],
      far = [0];
    for (let i = 1; i < points.length; i++)
      far.push(
        far[i - 1] +
          Math.hypot(
            points[i].x - points[i - 1].x,
            points[i].y - points[i - 1].y,
          ),
      );
    return (walk = { turn, points, far, s: far[far.length - 1] / h.speed });
  }
  function along(w: Walk, s: number): Spot {
    const d = s * h.speed;
    let i = 1;
    while (i < w.points.length - 1 && w.far[i] < d) i++;
    const a = w.points[i - 1],
      b = w.points[i] ?? a,
      k = Math.min(1, (d - w.far[i - 1]) / (w.far[i] - w.far[i - 1] || 1));
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  }

  /** What it is at, `now` ms on the server's clock. */
  return function plan(now: number): Plan {
    const clock = now / 1000 + h.seed * 1.7,
      turn = Math.floor(clock / h.turnS),
      into = clock - turn * h.turnS,
      place = placeOf(turn),
      w = walkOf(turn),
      base = {
        place,
        turn,
        face: place.face,
        left: h.turnS - into,
        seated: 0,
        prey: null,
      };
    if (into < w.s)
      return {
        ...base,
        ...along(w, into),
        do: "walk",
        since: into,
        left: 0,
      };
    let since = into - w.s;
    const spot = { x: place.x, y: place.y };
    if (place.seat) {
      // Up on the seat as it comes, and down again before it goes.
      const came = placeOf(turn - 1) !== place,
        goes = placeOf(turn + 1) !== place;
      if (came && since < HOP_S)
        return { ...base, ...spot, do: "pounce", since, seated: since / HOP_S };
      if (goes && base.left < HOP_S)
        return {
          ...base,
          ...spot,
          do: "pounce",
          since: HOP_S - base.left,
          seated: base.left / HOP_S,
        };
      return {
        ...base,
        ...spot,
        do: place.acts[0][0].do,
        since,
        seated: 1,
      };
    }
    const acts = actsOf(turn),
      spring = acts.findIndex((a) => a.do === "pounce"),
      on = acts.reduce((sum, a) => sum + (a.ahead ?? 0), 0),
      all = since,
      // Off as the paws come down.
      fled = Math.max(
        0,
        all -
          acts.slice(0, spring + 1).reduce((sum, a) => sum + a.for, 0) +
          PREY.earlyS,
      );
    let gone = 0;
    for (let i = 0; i < acts.length; i++) {
      const act = acts[i],
        last = i === acts.length - 1,
        lasts = last ? Infinity : act.for;
      if (since >= lasts) {
        since -= act.for;
        gone += act.ahead ?? 0;
        continue;
      }
      const k = Math.min(1, since / act.for),
        x = spot.x + (gone + (act.ahead ?? 0) * k) * place.face,
        prey =
          spring < 0 || fled > PREY.goneS
            ? null
            : {
                x: spot.x + (on + PREY.ahead) * place.face,
                y: spot.y,
                came: all,
                fled,
              };
      if (base.left < RISE_S && !act.ahead)
        return {
          ...base,
          x,
          y: spot.y,
          do: "stand",
          since: RISE_S - base.left,
          prey,
        };
      if (act.do === "circle") {
        const a = (since / CIRCLE.s) * Math.PI * 2;
        return {
          ...base,
          x: x + Math.sin(a) * CIRCLE.r,
          y: spot.y + (1 - Math.cos(a)) * CIRCLE.r * 0.5,
          do: "walk",
          since,
          prey,
        };
      }
      return {
        ...base,
        x,
        y: spot.y,
        do: act.do,
        atNight: act.atNight,
        since,
        prey,
      };
    }
    throw new Error(`plaza timetable: ${place.name} has nothing to do`);
  };
}
export type Timetable = ReturnType<typeof makeTimetable>;
/** How long `circle` takes to come round whole, twice. */
export const CIRCLE_TWICE_S = CIRCLE.s * 2;
