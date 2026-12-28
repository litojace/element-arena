// Inkpurr: up out of his pot with both paws, blowing the yard's lanterns out.
// Those on his right still burn; on his left only smoke is left of them. Two of
// his copies peep out of their own pots behind him.
//
// Far to near: the misty hills, the wall and its moon gate, the strings and
// their paper lanterns, the copies' pots, the far lamp posts, his pool and pot,
// his tail and its moon, himself (ears, head, lid, paws, as his rig lays them),
// the near lamp posts, his breath and the smoke.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { flung } from "./drops";
import { breath, dying, smokes } from "./smoke";
import { HUNG, KNOTS, LIT, POSTS, POTS, SCENE, SWING } from "./scene";

/** The middle of his pool on his cutout, and how far it comes toward us. */
export const POOL = { down: 0.935, deep: 1.7 };
const inkpurr = (x: number, z: number, tall: number): Stood => ({
  pose: "inkpurr",
  at: [x, 0, z],
  tall,
  tilt: 0,
  stands: { floor: 0, foot: POOL },
});
/** The lamp posts' places: x, how tall, z. The first two still burn, the third is going out. */
const LAMPS = { lit0: 1, lit1: 1, dying: 0.07, out: 0 } as const;
/** How far the lid of each copy's pot is up, by its place. */
const COPIES = { copy0: 0.34, copy1: 0.24 } as const;
const COPY_SIZE = 0.95;
/** A string from one place to another, hanging by `sag` in its middle. */
export function string(a: Vec, b: Vec, sag: number): Vec[] {
  return Array.from({ length: KNOTS }, (_, i) => {
    const k = i / (KNOTS - 1);
    return a.map(
      (v, n) => v + (b[n] - v) * k - (n === 1 ? sag * 4 * k * (1 - k) : 0),
    ) as Vec;
  });
}
/** From its string to a paper lantern's middle. */
const HANGS = 0.72;
/** Which of them still burn, from the left. */
const BURNING = [1, 1, 0, 0];
/** Over a lamp's post: its wick, and its roof's top, where its smoke gets out. */
const WICK = 0.5,
  ROOF = 2.05;
/** His mouth on his cutout: across and down it. */
const MOUTH = [0.65, 0.527] as const;
/** What his thrown up paws fling: from where on his cutout, toward which place, and how many. */
const PAWS = [
  { at: [0.38, 0.385], toward: "flung0", many: 1 },
  { at: [0.93, 0.25], toward: "flung1", many: 4 },
] as const;
/** He is painted from this high: 14 degrees over his pool. */
const EYE: Vec = [0, 3.2, -13];
const YARD: Record<string, Vec> = {
  gate: [1.1, 5.05, 10],
  left: [-11, 11.6, 6],
  right: [11, 11, 6],
};
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: EYE, to: [0, 3.7, 0], tall: 39, roll: -3 },
  bosses: [inkpurr(-0.7, 0, 7.75)],
  places: {
    ...YARD,
    lit0: [-6.15, 3.5, 0.9],
    lit1: [-8.0, 3.6, 6.4],
    dying: [5.0, 3.5, 1.2],
    out: [10.2, 3.6, 8.5],
    copy0: [-6.35, 0, 6],
    copy1: [4.9, 0, 6.8],
    flung0: [-3, 8, 0],
    flung1: [8, 9.9, 0],
  },
};
export const INKPURR: Poster = {
  boss: "gloomshade",
  scene: SCENE,
  bossLight: LIT,
  uniforms({ places }) {
    const { gate, left, right } = places;
    const middle: Vec = [gate[0], 11.7, gate[2] - 0.6],
      knots = [string(left, middle, 1), string(middle, right, 1)],
      hung = knots
        .flatMap((line) => line.slice(1, -1))
        .map(([x, y, z], i) => {
          const swing = BURNING[i] ? 0 : SWING;
          return [
            x + HANGS * Math.sin(swing),
            y - HANGS * Math.cos(swing),
            z,
            BURNING[i],
          ];
        });
    if (
      hung.length !== HUNG ||
      Object.keys(LAMPS).length !== POSTS ||
      Object.keys(COPIES).length !== POTS
    )
      throw new Error("Inkpurr: the scene counts its lanterns or pots wrongly");
    return {
      uAir: 40,
      uGate: [...gate, 4.9],
      uPosts: Object.entries(LAMPS).map(([lamp, burns]) => {
        const [x, tall, z] = places[lamp];
        return [x, z, tall, burns];
      }),
      uHung: hung,
      uKnots: knots.flat(),
      uPots: Object.entries(COPIES).map(([copy, up]) => {
        const [x, , z] = places[copy];
        return [x, z, COPY_SIZE, up];
      }),
    };
  },
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0, 4.05, 0] } },
    portrait: {
      size: [600, 900],
      eye: { from: EYE, to: [0, 3.6, 0], tall: 52, roll: -3 },
      bosses: [inkpurr(-0.4, 0, 7.2)],
      places: {
        ...YARD,
        lit0: [-5.5, 4.2, 6.2],
        lit1: [-14, 3.6, 8],
        dying: [3.55, 2.95, 3.4],
        out: [14, 3.6, 8],
        copy0: [-4.6, 0, 5.4],
        copy1: [12, 0, 6.8],
        flung0: [-2.6, 8, 0],
        flung1: [1.7, 9.5, 0],
      },
    },
    thumb: {
      ...HERO,
      size: [320, 213],
      eye: { ...HERO.eye, to: [-0.2, 4.15, 0], tall: 33.5 },
      pen: 0.45,
    },
  },
  over(c, { places }, see, on) {
    const above = ([x, tall, z]: Vec, up: number): Vec => [x, tall + up, z],
      mouth = see(on(0, ...MOUTH)),
      wick = see(above(places.dying, WICK));
    smokes(c, see, [
      { roof: above(places.out, ROOF), wick: above(places.out, WICK) },
    ]);
    dying(c, mouth, wick);
    breath(c, mouth, wick);
    for (const { at, toward, many } of PAWS) {
      const paw = see(on(0, at[0], at[1])),
        there = see(places[toward]);
      flung(c, paw, [there.x - paw.x, there.y - paw.y], many);
    }
  },
};
