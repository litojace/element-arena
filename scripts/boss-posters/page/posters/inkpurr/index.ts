// Inkpurr, watching in the dark: up over his pot's rim right at us, both paws
// hooked on it, lit from below by the last paper lantern, which is next. Every
// other light in the yard is out, and in each pot behind him a lid lifts over a
// pair of eyes.
//
// Far to near: the wall and its gate, the strings and their dead lanterns, the
// pots and lamp posts, his pool and pot, his tail and its moon, himself (ears,
// head, lid, paws, as his rig lays them), the drop off his paw, the lantern on
// the floor, its smoke.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { falling } from "./drop";
import { HUNG, KNOTS, LIT, POSTS, POTS, SCENE } from "./scene";
import { smoke } from "./smoke";

/** The middle of his pool on his cutout, and how far it comes toward us. */
const POOL = { down: 0.935, deep: 1.7 };
const inkpurr = (x: number, tall: number): Stood => ({
  pose: "inkpurr",
  at: [x, 0, 0],
  tall,
  tilt: 0,
  stands: { floor: 0, foot: POOL },
});
/** The pots behind him: x, z, how large, how far the lid is up. */
const DARK_POTS = [
  [-3.9, 3.2, 1.05, 0.5],
  [4.3, 3.6, 1.05, 0.3],
  [-7.2, 6.4, 1.15, 0.42],
  [7.6, 6.2, 1.15, 0.62],
  [-3.0, 8.6, 1.1, 0.66],
  [3.4, 8.8, 1.1, 0.34],
  [-11, 9, 1.2, 0.56],
  [11.2, 9, 1.2, 0.42],
] as const;
const GATE = [0, 5.4, 11, 4.6] as const;
/** The lamp posts, all out: x, z, how tall, how brightly it burns. */
const LAMPS = [
  [-6.4, 2.2, 3.7, 0],
  [6.9, 1.6, 3.7, 0],
] as const;
/** 0 in moonlight, 1 with no light but the lantern's. */
const DARK = 0.36;
/** From its string to a dead lantern's middle, which leans. */
const HANGS = [0.42, -0.59] as const;
/** From the lantern's middle to its top, where its smoke gets out. */
const TOP = 0.76;
/** Under his paw's drip on his cutout, across and down it, and how large the drop is. */
const DROP = { at: [0.444, 0.905], r: 0.105 } as const;
/** A string from one place to another, hanging by `sag` in its middle. */
function string(a: Vec, b: Vec, sag: number): Vec[] {
  return Array.from({ length: KNOTS }, (_, i) => {
    const k = i / (KNOTS - 1);
    return a.map(
      (v, n) => v + (b[n] - v) * k - (n === 1 ? sag * 4 * k * (1 - k) : 0),
    ) as Vec;
  });
}
const STRINGS = [
  string([-12, 10.4, 7], [0, 10.6, 9.5], 1),
  string([0, 10.6, 9.5], [12, 10.4, 7], 1),
];
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: [0, 2.3, -10], to: [0.15, 3.2, 0], tall: 44, roll: 2 },
  bosses: [inkpurr(-0.1, 7.2)],
  places: { lantern: [3.2, 0.88, -2.2] },
};
export const INKPURR: Poster = {
  boss: "gloomshade",
  scene: SCENE,
  bossLight: LIT,
  uniforms({ places }) {
    const hung = [
      [...places.lantern, 1],
      ...STRINGS.flatMap((line) => line.slice(1, -1)).map(([x, y, z]) => [
        x + HANGS[0],
        y + HANGS[1],
        z,
        0,
      ]),
    ];
    if (
      hung.length !== HUNG ||
      LAMPS.length !== POSTS ||
      DARK_POTS.length !== POTS
    )
      throw new Error("Inkpurr: the scene counts its lanterns or pots wrongly");
    return {
      uAir: 30,
      uDark: DARK,
      uGate: GATE,
      uPosts: LAMPS,
      uHung: hung,
      uKnots: STRINGS.flat(),
      uPots: DARK_POTS,
    };
  },
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0.15, 3.42, 0] } },
    portrait: {
      size: [600, 900],
      eye: { from: [0, 2.6, -14], to: [0, 3.0, 0], tall: 48, roll: 2 },
      bosses: [inkpurr(-0.15, 7)],
      places: { lantern: [1.86, 0.88, -4.4] },
    },
    thumb: {
      ...HERO,
      size: [320, 213],
      eye: { ...HERO.eye, to: [0.15, 3.75, 0], tall: 35 },
      pen: 0.45,
    },
  },
  over(c, { places }, see, on) {
    const [x, y, z] = places.lantern;
    falling(c, see(on(0, ...DROP.at)), DROP.r);
    smoke(c, see([x, y + TOP, z]));
  },
};
