import type { GFX } from "../../hub-art/gfx";
import type { EyesSeen } from "../../hub-art/animals/cat";
import type { Ctx } from "../../hub-art/animals/kit";
import { makeAnimalLife, type Around } from "./animal-life";
import type { Mood } from "./mind";
import { RestPicture } from "./rest-picture";
import type { Spot } from "./timetable";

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

/**
 * The Plaza's corgi and cat, drawn: what they do is animal-life.ts's. The
 * scene says what is round them.
 */
export function makePlazaAnimals(o: {
  art: Pick<typeof GFX, "dog" | "cat" | "catShine" | "butterfly">;
  bench: Spot;
}) {
  const { art, bench } = o,
    life = makeAnimalLife(bench);
  const who = { corgi: {}, cat: {}, loaf: {}, prey: {} };
  /** Where the cat's eyes were last drawn. */
  const eyes: EyesSeen = { at: null, xs: [], y: 0, open: 0 };
  /** The same, in its picture. */
  const catEyes: EyesSeen = { at: null, xs: [], y: 0, open: 0 };
  /** Reduce motion; Low graphics. */
  let calm = false,
    few = false;
  function step(dt: number, now: number, around: Around) {
    ({ calm, few } = around);
    life.step(dt, now, around);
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
    const m = { ...life.corgi },
      wet = life.dogPlan?.place.wet;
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
    const m = { ...life.cat },
      up = life.catPlan?.seated ?? 0,
      at = {
        x: m.x + (bench.x + SEAT.x - m.x) * up,
        y: m.y + (bench.y + SEAT.y - m.y) * up,
      };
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
    if (life.catPlan?.seated !== 1) return;
    const st = life.catAwake ? "awake" : "sleep",
      at = { x: bench.x + SEAT.x, y: bench.y + SEAT.y };
    showCat(g, at, t, `bench ${st}`, (to) =>
      art.cat(to, st, t, at.x, at.y, CAT.bench, 1, who.loaf, { eyes }),
    );
  }
  /** The butterfly it is after: down to the grass, then up and away. */
  function drawPrey(g: Ctx, t: number) {
    const p = life.catPlan?.prey;
    if (!p) return;
    const up = Math.max(0, 1 - p.came / 1.3) ** 2,
      k = p.fled,
      // Down on the grass it all but rests.
      still = 0.35 + 0.65 * Math.min(1, up * 4 + k * 3),
      face = life.catPlan!.place.face,
      // Before its paws, if somebody made the cat step aside.
      dx = life.cat.x - life.catPlan!.x,
      dy = life.cat.y - life.catPlan!.y;
    g.save();
    g.globalAlpha *= Math.min(1, p.came / 0.5, Math.max(0, 2.6 - k) / 0.9);
    art.butterfly(
      g,
      t,
      p.x + dx + Math.sin(t * 1.7) * 3 * still + (up * 46 + k * 26) * face,
      p.y + dy - 15 + Math.sin(t * 2.6) * 3 * still - up * 52 - k * 40,
      "#c9a3ff",
      1.15,
      who.prey,
    );
    g.restore();
  }
  /** At night, over the dark: its eyes catch the light. */
  function drawEyes(g: Ctx, night: number) {
    if (!life.covered) art.catShine(g, eyes, night);
    // Not drawn again (out of view): no eyes there next time.
    eyes.open = 0;
  }
  return {
    step,
    hearGoal: life.hearGoal,
    send: life.send,
    drawEyes,
    drawDog,
    drawCat,
    drawOnBench,
    drawPrey,
    /** Where they are (the pigeons mind them). */
    corgi: life.corgi,
    cat: life.cat,
    /** Everybody here, and how they move: the small animals mind them too. */
    get people() {
      return life.people;
    },
    get catOnBench() {
      return life.catPlan?.seated === 1;
    },
    get prey() {
      return life.catPlan?.prey ?? null;
    },
  };
}
export type PlazaAnimals = ReturnType<typeof makePlazaAnimals>;
