// Snoozaku, draft: asleep on duty, and snoring so hard that its cradle rears
// back, the clouds over the deck tear open, its lamp shakes its stars out and
// the dreams fly out of its net, over our heads.
//
// Far to near: the night and the torn lid of cloud, the sea of cloud, the rail,
// the columns, its shadow on the deck, Snoozaku over it (as its rig lays it),
// the boat, the fish, the snore, the sheep.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { COLUMNS, LIT, PUFFS, SCENE, STARS } from "./scene";
import { castNet } from "./net";
import { flew, snore } from "./snore";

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
  [-6.6, 0.4, 3.4, 0.42],
  [-3.4, 0.36, 6.5, 0.36],
  [8.2, 0.4, 2.0, 0.4],
] as const;
/** Torn off its bed and blown along with the snore. */
const TORN = [
  [-1.6, 2.0, -0.4, 0.42],
  [-2.9, 2.75, -0.2, 0.5],
  [-3.6, 1.45, -1.2, 0.46],
  [-5.3, 2.4, -1.0, 0.62],
  [-5.6, 1.0, -2.2, 0.5],
  [-6.9, 3.4, 0.4, 0.55],
  [5.7, 2.6, 0.8, 0.36],
  [-7.4, 1.6, -0.6, 0.66],
  [-0.4, 1.0, -1.4, 0.3],
] as const;
if (
  STANDING.length !== COLUMNS ||
  SHAKEN.length !== STARS ||
  TORN.length !== PUFFS
)
  throw new Error(
    "Snoozaku: the scene counts its columns, stars or clouds wrongly",
  );
/** Its mouth on its cutout: across and down it. */
const MOUTH = [0.34, 0.77] as const;
/** The middle of its net on its cutout. */
const NET = [0.5, 0.36] as const;
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: [0, 2.2, -13], to: [0, 4.3, 0], tall: 42, roll: -4 },
  bosses: [
    flying("snoozaku", [2.3, 5.0, 0], 7.7, 11),
    flying("dream-boat", [-2.3, 7.3, -0.8], 1.05, -24),
    flying("dream-fish", [-3.4, 7.6, -2.6], 1.3, 30),
    flying("dream-sheep", [-3.0, 4.2, -6], 1.7, -38),
  ],
  places: { snored: [-6.2, 1.5, -2.5] },
};
export const SNOOZAKU: Poster = {
  boss: "somnara",
  scene: SCENE,
  bossLight: LIT,
  uniforms({ bosses: [{ at }] }) {
    return {
      uAir: 44,
      uTorn: [at[0] / 14, 0.34, 0.47, 0.5],
      uRing: [at[0], at[2]],
      uColumns: STANDING,
      uStars: SHAKEN,
      uPuffs: TORN,
    };
  },
  pictures: { hero: HERO },
  over(c, { places, bosses }, see, on) {
    const to = see(places.snored),
      net = see(on(0, ...NET));
    snore(c, see(on(0, ...MOUTH)), to, to.unit * 1.5);
    bosses.slice(1).forEach(({ at, tall }) => {
      const there = see(at);
      flew(
        c,
        net,
        {
          x: net.x + (there.x - net.x) * 0.45,
          y: Math.min(net.y, there.y) - there.unit,
        },
        there,
        tall * there.unit,
      );
    });
  },
};

/** Its second draft: from straight ahead, its net cast over us with the dreams on it. */
const TIES = [
  [0.27, 0.3],
  [0.8, 0.31],
] as const;
export const SNOOZAKU_CASTS: Poster = {
  ...SNOOZAKU,
  uniforms: (picture) => ({
    ...SNOOZAKU.uniforms(picture),
    uTorn: [0, 0.36, 0.5, 0.5],
  }),
  pictures: {
    hero: {
      size: [1536, 1024],
      eye: { from: [0, 1.3, -13], to: [0, 4.9, 0], tall: 47, roll: 3 },
      bosses: [
        flying("snoozaku-cast", [-0.5, 4.0, 0.5], 7.0, -8),
        flying("dream-boat", [2.9, 8.3, -3.4], 1.35, 14),
        flying("dream-fish", [-2.5, 7.6, -4], 1.5, -24),
        flying("dream-sheep", [2.75, 4.75, -6.4], 1.45, 24),
      ],
      places: { hem: [0.1, 2.3, -9.4] },
    },
  },
  over(c, { places }, see, on) {
    const [left, right] = TIES.map(([x, y]) => on(0, x, y));
    castNet(
      c,
      see,
      { left, right, hem: places.hem, reach: [2.75, 2.15], billow: 3.4 },
      0.045,
    );
  },
};
