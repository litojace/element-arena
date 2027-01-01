import type { GFX } from "../../hub-art/gfx";
import type { EyesSeen } from "../../hub-art/animals/cat";
import type { Ctx } from "../../hub-art/animals/kit";
import { plazaPath, standable } from "../plaza-path";
import { CAT_SPEED, CAT_TURN_S, catMind, catPlaces } from "./cat-mind";
import {
  CORGI_PLACES,
  CORGI_SPEED,
  CORGI_TURN_S,
  corgiMind,
} from "./corgi-mind";
import { nearest, type Mood, type World } from "./mind";
import { peopleWatcher, type Seen } from "./people";
import { RestPicture } from "./rest-picture";
import { makeTimetable, type Plan, type Spot } from "./timetable";

/** The sizes they are drawn at: the cat's, on the ground and on its bench
 *  (it is a little nearer us up there). */
const DOG = 0.8,
  CAT = { ground: 1, bench: 1.15 };
/** The bench's seat, from where the bench stands. */
const SEAT = { x: -14, y: -18 };

/** Poses they rest in, painted again so many times a second (fewer on Low):
 *  they only breathe, blink, wag or wash in them. */
const RESTS = new Set([
  "stand",
  "sit",
  "lie",
  "sleep",
  "alert",
  "lookUp",
  "lookDown",
  "wash",
]);
const REST_HZ = { full: 24, few: 12 };
/** What of a mood its picture changes with; "" on the move. */
const poseOf = (m: Mood) =>
  RESTS.has(m.st)
    ? [m.st, m.heading, m.face, m.glad, Math.round(m.tip * 20)].join()
    : "";

/** What the scene says is round them. */
type Around = Omit<World, "other" | "people" | "stir"> & {
  people: readonly Seen[];
  /** The Orb Shower's orbs. */
  orbs: readonly Spot[];
  /** Low graphics: fewer bits, and painted less often at rest. */
  few: boolean;
};

/** A straight walk over ground a body could stand on. */
function clear(a: Spot, b: Spot) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12);
  for (let k = 1; k <= n; k++)
    if (!standable(a.x + ((b.x - a.x) * k) / n, a.y + ((b.y - a.y) * k) / n))
      return false;
  return true;
}

/**
 * The Plaza's corgi and cat: they keep a timetable everyone shares
 * (timetable.ts) and have minds of their own (mind.ts). Here they are
 * stepped and drawn; the scene says what is round them.
 */
export function makePlazaAnimals(o: {
  art: Pick<typeof GFX, "dog" | "cat" | "catShine" | "butterfly">;
  bench: Spot;
}) {
  const { art, bench } = o;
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
  const watch = peopleWatcher();
  const mind = { corgi: corgiMind(clear), cat: catMind(clear) };
  const who = { corgi: {}, cat: {}, loaf: {}, prey: {} };
  let dogPlan: Plan | null = null,
    catPlan: Plan | null = null,
    /** Somebody by the bench keeps it awake (1), then it dozes off. */
    awake = 0,
    calm = false,
    few = false;
  /** Where the cat's eyes were last drawn. */
  const eyes: EyesSeen = { at: null, xs: [], y: 0, open: 0 };
  /** The same, in its picture. */
  const catEyes: EyesSeen = { at: null, xs: [], y: 0, open: 0 };
  let covered = false;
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
  /** On to `now` (ms, the server's clock). */
  function step(dt: number, now: number, around: Around) {
    const world = { ...around, people: watch(around.people, dt) };
    calm = world.calm;
    few = around.few;
    cheer.s = Math.max(0, cheer.s - dt);
    const stirFor = (me: Spot) =>
      cheer.s > 0 ? cheer : nearest(around.orbs, me, Infinity);
    const c = mind.cat.mood,
      d = mind.corgi.mood;
    catPlan = day.cat(now);
    const down = !catPlan.seated;
    dogPlan = sent ? sentPlan(dt) : day.corgi(now);
    mind.corgi.step(dt, dogPlan, {
      ...world,
      stir: stirFor(d),
      other: down ? c : null,
    });
    mind.cat.step(dt, catPlan, { ...world, stir: stirFor(c), other: d });
    const near = world.people.some(
      (p) => Math.hypot(p.x - bench.x, p.y - bench.y) < 120,
    );
    // Somebody in front of it hides its eyes.
    covered = world.people.some(
      (p) => p.y > c.y && p.y < c.y + 90 && Math.abs(p.x - c.x) < 40,
    );
    awake = near ? 1 : Math.max(0, awake - dt * 0.5);
  }

  const still = { corgi: new RestPicture(), cat: new RestPicture() };
  const restHz = () => (few ? REST_HZ.few : REST_HZ.full);
  /** The cat through its picture, its eyes told where they are on `g`. */
  function showCat(
    g: Ctx,
    at: Spot,
    t: number,
    pose: string,
    draw: (g: Ctx) => void,
  ) {
    const lies = still.cat.show(g, at, t, pose, restHz(), (to) => {
      draw(to);
      Object.assign(catEyes, eyes);
    });
    if (!lies || !catEyes.at) return;
    Object.assign(eyes, catEyes, {
      at: new DOMMatrix().translate(lies.x, lies.y).multiply(catEyes.at),
    });
  }

  function drawDog(g: Ctx, t: number) {
    const m = { ...mind.corgi.mood },
      wet = dogPlan?.place.wet;
    still.corgi.show(g, m, t, poseOf(m), restHz(), (to) =>
      dogOn(to, t, m, wet),
    );
  }
  function dogOn(g: Ctx, t: number, m: Mood, wet?: boolean) {
    art.dog(g, m.st, t, m.x, m.y, DOG, m.face, {
      collar: "#4fb3ff",
      pant: m.glad && m.st !== "roll",
      who: who.corgi,
      heading: m.heading,
      tip: m.tip,
      calm,
      few,
      wet,
    });
  }
  /** The cat on the ground, or in the air on its way up or down. */
  function drawCat(g: Ctx, t: number) {
    const m = { ...mind.cat.mood },
      up = catPlan?.seated ?? 0,
      at = { x: m.x, y: m.y - (m.y - (bench.y + SEAT.y)) * up };
    showCat(g, at, t, up ? "" : poseOf(m), (to) =>
      art.cat(
        to,
        m.st,
        t,
        at.x,
        at.y,
        CAT.ground + (CAT.bench - CAT.ground) * up,
        m.face,
        who.cat,
        { heading: m.heading, tip: m.tip, slow: m.slow, calm, eyes },
      ),
    );
  }
  /** The cat on its bench, with the bench. */
  function drawOnBench(g: Ctx, t: number) {
    if (catPlan?.seated !== 1) return;
    const st = awake > 0 ? "awake" : "sleep",
      at = { x: bench.x + SEAT.x, y: bench.y + SEAT.y };
    showCat(g, at, t, `bench ${st}`, (to) =>
      art.cat(to, st, t, at.x, at.y, CAT.bench, 1, who.loaf, { eyes }),
    );
  }
  /** The butterfly it is after: down to the grass, then up and away. */
  function drawPrey(g: Ctx, t: number) {
    const p = catPlan?.prey;
    if (!p) return;
    const up = Math.max(0, 1 - p.came / 1.3) ** 2,
      k = p.fled,
      // Down on the grass it all but rests.
      still = 0.35 + 0.65 * Math.min(1, up * 4 + k * 3),
      face = catPlan!.place.face;
    g.save();
    g.globalAlpha *= Math.min(1, p.came / 0.5, Math.max(0, 2.6 - k) / 0.9);
    art.butterfly(
      g,
      t,
      p.x + Math.sin(t * 1.7) * 3 * still + (up * 46 + k * 26) * face,
      p.y - 15 + Math.sin(t * 2.6) * 3 * still - up * 52 - k * 40,
      "#c9a3ff",
      1.15,
      who.prey,
    );
    g.restore();
  }
  /** At night, over the dark: its eyes catch the light. */
  function drawEyes(g: Ctx, night: number) {
    if (!covered) art.catShine(g, eyes, night);
    // Not drawn again (out of view): no eyes there next time.
    eyes.open = 0;
  }
  return {
    step,
    hearGoal: (at: Spot) => void Object.assign(cheer, at, { s: 1.5 }),
    drawEyes,
    drawDog,
    drawCat,
    drawOnBench,
    drawPrey,
    /** Where they are (the pigeons mind them). */
    corgi: mind.corgi.mood,
    cat: mind.cat.mood,
    get catOnBench() {
      return catPlan?.seated === 1;
    },
    get prey() {
      return catPlan?.prey ?? null;
    },
    send(x: number, y: number, tx: number, ty: number) {
      const at = { x, y };
      sent = {
        at,
        points: clear(at, { x: tx, y: ty })
          ? [{ x: tx, y: ty }]
          : plazaPath(at, { x: tx, y: ty }),
      };
    },
  };
}
export type PlazaAnimals = ReturnType<typeof makePlazaAnimals>;
