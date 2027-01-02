// Inkpurr, up late in his ink studio: up over his pot's rim right at us, both
// paws hooked on it, lit from below by the paper lamp beside him. In each pot
// behind him a lid lifts over a pair of eyes.
//
// Far to near: the night, the studio and its lit windows, the pots, the lamp on
// the slabs, his pool and pot, his tail and its moon, himself (ears, head, lid,
// paws, as his rig lays them), the drop off his paw, the lamp's smoke.
import type { Picture, Poster, Stood } from "../../poster";
import { falling } from "./drop";
import { LIT, POTS, SCENE } from "./scene";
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
] as const;
/** From the lamp's middle to its top, where its smoke gets out. */
const TOP = 0.95;
/** Under his paw's drip on his cutout, across and down it, and how large the drop is. */
const DROP = { at: [0.444, 0.905], r: 0.105 } as const;
if (DARK_POTS.length !== POTS)
  throw new Error("Inkpurr: the scene counts its pots wrongly");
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
  backdrop: { sky: true },
  uniforms: ({ places: { lantern } }) => ({
    uAir: 30,
    uPots: DARK_POTS,
    uLamp: lantern,
  }),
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
