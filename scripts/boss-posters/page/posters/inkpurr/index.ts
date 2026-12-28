// Inkpurr: up out of his pot with both paws, blowing the yard's lanterns out.
// Those on his right still burn; on his left only smoke is left of them. Two of
// his copies peep out of their own pots behind him.
//
// Far to near: the misty hills, the wall and its moon gate, the strings and
// their paper lanterns, the copies' pots, the far lamp posts, his pool and pot,
// his tail and its moon, himself (ears, head, lid, paws, as his rig lays them),
// the near lamp posts, his breath and the smoke.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { breath, smokes } from "./smoke";
import { HUNG, KNOTS, LIT, POSTS, POTS, SCENE } from "./scene";

/** The middle of his pool on his cutout, and how far it comes toward us. */
const POOL = { down: 0.925, deep: 1.7 };
const inkpurr = (x: number, z: number, tall: number): Stood => ({
  pose: "inkpurr",
  at: [x, 0, z],
  tall,
  tilt: 0,
  stands: { floor: 0, foot: POOL },
});
type Four = readonly [number, number, number, number];
/** The lamp posts' places: x, how tall, z. The first two still burn. */
const LAMPS = ["lit0", "lit1", "out0", "out1"] as const;
const burns = (lamp: string) => (lamp.startsWith("lit") ? 1 : 0);
/** x, z, how large, how far its lid is up. */
const COPIES: Four[] = [
  [-4.6, 5.2, 0.95, 0.34],
  [5.9, 6.8, 0.95, 0.24],
];
/** A string from one place to another, hanging by `sag` in its middle. */
function string(a: Vec, b: Vec, sag: number): Vec[] {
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
const MOUTH = [0.6, 0.525] as const;
/** He is painted from this high: 14 degrees over his pool. */
const EYE: Vec = [0, 3.2, -13];
const YARD: Record<string, Vec> = {
  gate: [0.3, 5.3, 10],
  left: [-11, 11, 6],
  right: [11, 11, 6],
};
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: EYE, to: [0, 3.7, 0], tall: 39, roll: -3 },
  bosses: [inkpurr(-0.35, 0, 7.9)],
  places: {
    ...YARD,
    lit0: [-6.1, 3.5, 0.6],
    lit1: [-7.4, 3.6, 6.4],
    out0: [6.3, 3.5, 0.2],
    out1: [7.6, 3.6, 6.0],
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
        .map(([x, y, z], i) => [x, y - HANGS, z, BURNING[i]]);
    if (
      hung.length !== HUNG ||
      LAMPS.length !== POSTS ||
      COPIES.length !== POTS
    )
      throw new Error("Inkpurr: the scene counts its lanterns or pots wrongly");
    return {
      uAir: 40,
      uGate: [...gate, 5.3],
      uPosts: LAMPS.map((lamp) => {
        const [x, tall, z] = places[lamp];
        return [x, z, tall, burns(lamp)];
      }),
      uHung: hung,
      uKnots: knots.flat(),
      uPots: COPIES,
    };
  },
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0, 4.2, 0] } },
    portrait: {
      size: [600, 900],
      eye: { from: EYE, to: [0, 3.75, 0], tall: 50, roll: -3 },
      bosses: [inkpurr(0.15, 0, 7.7)],
      places: {
        ...YARD,
        lit0: [-4.9, 4.2, 6.2],
        lit1: [-14, 3.6, 8],
        out0: [7.2, 4.2, 6.0],
        out1: [14, 3.6, 8],
      },
    },
    thumb: { ...HERO, size: [320, 213], pen: 0.45 },
  },
  over(c, { places }, see, on) {
    const out = LAMPS.filter((lamp) => !burns(lamp)).map(
        (lamp) => places[lamp],
      ),
      above = ([x, tall, z]: Vec, up: number): Vec => [x, tall + up, z];
    smokes(
      c,
      see,
      out.map((lamp) => ({ roof: above(lamp, ROOF), wick: above(lamp, WICK) })),
    );
    breath(c, see(on(0, ...MOUTH)), see(above(out[0], WICK)));
  },
};
