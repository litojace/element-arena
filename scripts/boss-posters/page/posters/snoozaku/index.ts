// Snoozaku: asleep on duty, and snoring so hard that its cradle rears
// back, the clouds over the deck tear open, its lamp shakes its stars out and
// the dreams fly out of its net, over our heads.
//
// Far to near: the night and the torn lid of cloud, the sea of cloud, the rail,
// the columns, its shadow on the deck, Snoozaku over it (as its rig lays it),
// the boat, the fish, the snore, the sheep.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { COLUMNS, LIT, BANKS, SCENE, STARS } from "./scene";
import { MOONLIT, breathe } from "./breath";
import { SEA } from "./sky";

const flying = (pose: string, at: Vec, tall: number, tilt: number): Stood => ({
  pose,
  at,
  tall,
  tilt,
});
/** The deck's columns: x, z, how tall, unused. */
const STANDING = [
  [-10.8, 2.5, 9.5, 0],
  [-11.8, 8.5, 9.5, 0],
  [-12.4, 14, 9.5, 0],
  [10.4, 2.5, 9.5, 0],
  [11.4, 8.5, 9.5, 0],
  [12, 14, 9.5, 0],
] as const;
/** Shaken out of its lamp: down in an arc, and off over the deck in bounces. */
const SHAKEN = [
  [6.3, 6.5, -0.6, 0.3],
  [6.9, 5.5, -0.9, 0.42],
  [6.9, 3.9, -1.5, 0.34],
  [6.3, 2.0, -2.2, 0.46],
  [5.4, 0.45, -3.0, 0.42],
  [4.2, 1.5, -4.2, 0.3],
  [3.1, 0.38, -5.4, 0.36],
  [2.2, 1.35, -6.8, 0.24],
  [-5.1, 0.42, 0.2, 0.42],
  [-3.4, 0.36, 6.5, 0.36],
  [8.2, 0.4, 2.0, 0.4],
] as const;
/** Cloud lapping round the columns' feet and over the rail, no two alike. */
const SPILLED = [
  [-9.8, 0.15, 3.6, 4.0],
  [-6.4, 0.9, 14.8, 4.6],
  [10.8, 0.1, 6.6, 3.3],
] as const;
if (
  STANDING.length !== COLUMNS ||
  SHAKEN.length !== STARS ||
  SPILLED.length !== BANKS
)
  throw new Error(
    "Snoozaku: the scene counts its columns, stars or clouds wrongly",
  );
/** Its mouth on its cutout: across and down it. */
const MOUTH = [0.34, 0.77] as const;
/** How wide the cloud it snores is, against its own height. */
const SNORE = 0.233;
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: [0, 2.2, -13], to: [0, 4.45, 0], tall: 44, roll: -4 },
  bosses: [
    flying("snoozaku", [2.4, 5.0, 0], 9.0, 11),
    flying("dream-boat", [-3.6, 7.5, -1.2], 1.4, -24),
    flying("dream-fish", [-6.0, 6.35, -1.2], 1.55, 24),
    flying("dream-sheep", [-4.6, 3.85, -2.6], 2.0, -20),
  ],
  places: { snored: [-2.7, 3.75, -1.5] },
};
export const SNOOZAKU: Poster = {
  boss: "somnara",
  scene: SCENE,
  bossLight: LIT,
  uniforms({ size, bosses: [{ at }] }) {
    return {
      uAir: 44,
      uTorn:
        size[0] > size[1]
          ? [-0.06, 0.47, 0.17, 0.86]
          : [-0.03, 0.56, 0.15, 1.1],
      uSwells: SEA,
      uRing: [at[0], at[2]],
      uColumns: STANDING,
      uStars: SHAKEN,
      uBanks: SPILLED,
    };
  },
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0, 4.75, 0] } },
    portrait: {
      size: [600, 900],
      eye: { from: [0, 2.2, -13], to: [0, 4.3, 0], tall: 54, roll: -4 },
      bosses: [
        flying("snoozaku", [1.15, 4.9, 0], 7.6, 9),
        flying("dream-boat", [-1.9, 9.7, -1.2], 1.25, -24),
        flying("dream-fish", [-3.1, 8.0, -1.2], 1.35, 24),
        flying("dream-sheep", [-2.3, 4.75, -3.4], 1.5, -14),
      ],
      places: { snored: [-2.0, 2.95, -1.5] },
    },
    thumb: {
      ...HERO,
      size: [320, 213],
      eye: { ...HERO.eye, to: [-0.1, 4.7, 0], tall: 41 },
      pen: 0.45,
    },
  },
  over(c, { places, bosses }, see, on) {
    const wide = bosses[0].tall * SNORE,
      to = see(places.snored),
      mouth = see(on(0, ...MOUTH));
    breathe(c, [mouth], {
      way: [(to.x - mouth.x) / mouth.unit, (to.y - mouth.y) / mouth.unit],
      wide,
      light: [0.4, -0.9],
      strong: 0.75,
      tones: MOONLIT,
    });
  },
};
