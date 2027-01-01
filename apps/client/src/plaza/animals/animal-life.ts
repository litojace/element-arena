import {
  PLAZA,
  plazaCollide,
  segmentDistance,
} from "../../../../../packages/shared/src/plaza";
import { plazaPath, standable } from "../plaza-path";
import { CAT_SPEED, CAT_TURN_S, catMind, catPlaces } from "./cat-mind";
import {
  CORGI_PLACES,
  CORGI_SPEED,
  CORGI_TURN_S,
  corgiMind,
} from "./corgi-mind";
import type { Body, Ground } from "./giving-way";
import { nearest, type Person, type World } from "./mind";
import { peopleWatcher, type Seen } from "./people";
import { makeTimetable, type Plan, type Spot } from "./timetable";

/** What the scene says is round them. */
export type Around = Omit<World, "other" | "people" | "stir" | "bodies"> & {
  people: readonly Seen[];
  /** The Orb Shower's orbs. */
  orbs: readonly Spot[];
  /** Low graphics: fewer bits, and painted less often at rest. */
  few: boolean;
};

/** Room the ball takes on the ground (px). */
const BALL_R = 22;
/** The open ground nearest to a spot. */
function openNear(p: Spot, r: number): Spot {
  for (let d = 2; d < 80; d += 2)
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12,
        q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d };
      if (standable(q.x, q.y, r)) return q;
    }
  throw new Error(`plaza animals: no open ground by ${p.x}, ${p.y}`);
}
/** How far beside the way in to a place it may step (px). */
const WAY_IN = 5;
/** The ground a body half `r` wide can walk on. A place hard by a trunk or a
 *  post has a way in of its own, straight from the nearest open ground. */
function groundFor(r: number, places: readonly Spot[]): Ground {
  const ways = places
    .filter((p) => !standable(p.x, p.y, r))
    .map((place) => ({ place, from: openNear(place, r) }));
  const free = (x: number, y: number) =>
    standable(x, y, r) ||
    ways.some((w) => segmentDistance(x, y, w.place, w.from) < WAY_IN);
  const wayAt = (p: Spot) =>
    standable(p.x, p.y, r)
      ? undefined
      : ways.find((w) => Math.hypot(w.place.x - p.x, w.place.y - p.y) < 40);
  return {
    free,
    onto: (p) => (free(p.x, p.y) ? p : plazaCollide({ x: p.x, y: p.y }, r)),
    clear(a, b) {
      const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12);
      for (let k = 1; k <= n; k++)
        if (!free(a.x + ((b.x - a.x) * k) / n, a.y + ((b.y - a.y) * k) / n))
          return false;
      return true;
    },
    route(from, to, taken) {
      const out = wayAt(from)?.from,
        end = wayAt(to),
        path = plazaPath(
          out ?? from,
          end?.from ?? to,
          taken.map((b) => ({ x: b.x, y: b.y, r: b.r + r + 9 })),
        );
      if (!path.length) return [];
      return [
        ...(out ? [out] : []),
        ...path,
        ...(end ? [end.from, end.place] : []),
      ];
    },
  };
}

/**
 * What the Plaza's corgi and cat do from frame to frame: they keep a
 * timetable everyone shares (timetable.ts), have minds of their own (mind.ts)
 * and go round whoever is in their way (giving-way.ts). plaza-animals.ts
 * draws them.
 */
export function makeAnimalLife(bench: Spot) {
  const day = {
    corgi: makeTimetable({
      places: CORGI_PLACES,
      turnS: CORGI_TURN_S,
      speed: CORGI_SPEED,
      seed: 11,
      route: plazaPath,
    }),
    cat: makeTimetable({
      places: catPlaces(bench),
      turnS: CAT_TURN_S,
      speed: CAT_SPEED,
      seed: 29,
      home: { name: "its bench", turns: 2, every: 4 },
      route: plazaPath,
    }),
  };
  const watch = { people: peopleWatcher(), things: peopleWatcher() };
  const ground = {
    corgi: groundFor(11, CORGI_PLACES),
    cat: groundFor(9, catPlaces(bench)),
  };
  const mind = { corgi: corgiMind(ground.corgi), cat: catMind(ground.cat) };
  let dogPlan: Plan | null = null,
    catPlan: Plan | null = null,
    /** Somebody by the bench keeps it awake (1), then it dozes off. */
    awake = 0,
    /** Somebody in front of the cat hides its eyes. */
    covered = false;
  /** Tests and pictures: the corgi sent somewhere, where it stays. */
  let sent: { points: Spot[]; at: Spot } | null = null;

  function sentPlan(dt: number): Plan {
    const s = sent!;
    let left = CORGI_SPEED * dt;
    while (s.points.length && left > 0) {
      const [to] = s.points,
        d = Math.hypot(to.x - s.at.x, to.y - s.at.y);
      if (d <= left) {
        s.at = s.points.shift()!;
        left -= d;
      } else {
        s.at = {
          x: s.at.x + ((to.x - s.at.x) * left) / d,
          y: s.at.y + ((to.y - s.at.y) * left) / d,
        };
        left = 0;
      }
    }
    return {
      ...s.at,
      do: s.points.length ? "walk" : "stand",
      since: 0,
      left: 0,
      face: 1,
      place: CORGI_PLACES[0],
      turn: 0,
      seated: 0,
      prey: null,
    };
  }

  /** A cheer they have just heard: where, and its seconds left. */
  const cheer = { x: 0, y: 0, s: 0 };
  /** Everybody here, as of the last step. */
  let people: Person[] = [];
  /** On to `now` (ms, the server's clock). */
  function step(dt: number, now: number, around: Around) {
    people = watch.people(around.people, dt);
    const [ball] = watch.things([around.ball], dt),
      world = { ...around, people },
      bodies: Body[] = people.map((p) => ({
        x: p.x,
        y: p.y,
        vx: p.vx,
        vy: p.vy,
        r: PLAZA.radius,
      }));
    bodies.push({ ...ball, r: BALL_R });
    cheer.s = Math.max(0, cheer.s - dt);
    const stirFor = (me: Spot) =>
      cheer.s > 0 ? cheer : nearest(around.orbs, me, Infinity);
    const c = mind.cat.mood,
      d = mind.corgi.mood;
    catPlan = mind.cat.way.day(day.cat, now, dt);
    const down = !catPlan.seated;
    dogPlan = sent ? sentPlan(dt) : mind.corgi.way.day(day.corgi, now, dt);
    // Each goes round the other, too.
    const [dog, cat] = watch.things([d, c], dt);
    mind.corgi.step(dt, dogPlan, {
      ...world,
      stir: stirFor(d),
      other: down ? c : null,
      bodies: down ? [...bodies, { ...cat, r: mind.cat.way.gait.r }] : bodies,
    });
    mind.cat.step(dt, catPlan, {
      ...world,
      stir: stirFor(c),
      other: d,
      bodies: [...bodies, { ...dog, r: mind.corgi.way.gait.r }],
    });
    const near = world.people.some(
      (p) => Math.hypot(p.x - bench.x, p.y - bench.y) < 120,
    );
    covered = world.people.some(
      (p) => p.y > c.y && p.y < c.y + 90 && Math.abs(p.x - c.x) < 40,
    );
    awake = near ? 1 : Math.max(0, awake - dt * 0.5);
  }

  return {
    step,
    hearGoal: (at: Spot) => void Object.assign(cheer, at, { s: 1.5 }),
    corgi: mind.corgi.mood,
    cat: mind.cat.mood,
    get dogPlan() {
      return dogPlan;
    },
    get catPlan() {
      return catPlan;
    },
    get catAwake() {
      return awake > 0;
    },
    /** How late each runs (s), for tests. */
    late: (who: "corgi" | "cat") => mind[who].way.behind,
    get people(): readonly Person[] {
      return people;
    },
    get covered() {
      return covered;
    },
    send(x: number, y: number, tx: number, ty: number) {
      const at = { x, y };
      sent = {
        at,
        points: ground.corgi.clear(at, { x: tx, y: ty })
          ? [{ x: tx, y: ty }]
          : plazaPath(at, { x: tx, y: ty }),
      };
    },
  };
}
export type AnimalLife = ReturnType<typeof makeAnimalLife>;
