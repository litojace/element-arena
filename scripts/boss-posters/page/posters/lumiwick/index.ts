// Lumiwick: a balloon so vain of its toasting that the whole volcano is its
// campfire, tipped over the crater's edge with its marshmallow in the fire's
// own tongue.
// Far to near: sky, smoke, fire, cone, columns, braziers, Lumiwick, embers.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { SCENE, LIT } from "./scene";
import { plumeBeads } from "./plume";
import { embers } from "./embers";
import { splash } from "./splash";

/** Its coals are this far under the middle of its cutout, of its height. */
const COALS = 0.3;

/** Broken basalt columns round the terrace: x, z, how thick, how tall. */
const COLUMNS = [
  [-8.3, 1, 1.25, 14],
  [-9.6, 13, 1.1, 9.4],
  [-15.5, 17, 1.2, 12.5],
  [-4.4, 18, 1.0, 3.4],
  [1.2, 22, 1.0, 1.4],
  [7.4, -1.2, 1.05, 2.3],
  [16.6, 11, 1.2, 7.2],
  [9.6, 19, 1.0, 2.6],
] as const;

/** How far it tips toward the fire, in degrees. */
const TIPPED = 27;
/** The one way the wind blows: fire, smoke, flag and embers. */
const WIND = -1;
/** The way from Lumiwick to the crater's light, on the picture. */
const FIREWARD: Vec = [0.74, 0.36, 0.55];
const unit = (v: Vec) => v.map((k) => k / Math.hypot(...v)) as Vec;
const lumiwick = (at: Vec, tall: number): Stood => ({
  pose: "lumiwick",
  at,
  tall,
  tilt: TIPPED,
});
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: [0, 0.9, -13], to: [0, 3.7, 0], tall: 43, roll: -5 },
  bosses: [lumiwick([-1.9, 4.5, 0], 8.2)],
  places: {
    volcano: [22, 14, 75],
    // How large the eruption is.
    plume: [27, 0, 0],
    brazier0: [-1.6, 0, 9],
    brazier1: [6.8, 0, 3],
    brazier2: [3.2, 0, 13],
    // Where a clot of lava comes down.
    landing: [2.6, 0, -1.5],
  },
};
export const LUMIWICK: Poster = {
  boss: "emberwing",
  scene: SCENE,
  bossLight: LIT,
  uniforms({ bosses: [{ at, tall }], places }) {
    const { volcano, plume, brazier0, brazier1, brazier2 } = places;
    return {
      uAir: 150,
      uKey: [at[0], at[1] - tall * COALS, at[2] - 0.6],
      uVolcano: volcano,
      uPlume: plume[0],
      uLean: WIND,
      uFireward: unit(FIREWARD),
      uBeads: plumeBeads(volcano, plume[0], WIND),
      uBrazier: [brazier0, brazier1, brazier2],
      uColumns: COLUMNS.map((column) => [...column]),
    };
  },
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0, 4.15, 0] } },
    portrait: {
      size: [600, 900],
      eye: { from: [0, 0.9, -13], to: [0, 4.3, 0], tall: 58, roll: -5 },
      bosses: [lumiwick([-0.35, 4.75, 0], 7.4)],
      places: {
        ...HERO.places,
        volcano: [18, 15, 75],
        plume: [36, 0, 0],
        brazier0: [-5.6, 0, 9],
        brazier1: [3.3, 0, 4],
        brazier2: [1.2, 0, 13],
        landing: [-0.9, 0, -1],
      },
    },
    thumb: {
      ...HERO,
      size: [320, 213],
      places: { ...HERO.places, landing: [2.9, 0, 4] },
      eye: { ...HERO.eye, to: [0.2, 4.1, 0], tall: 38 },
      pen: 0.45,
    },
  },
  over(c, { places }, see) {
    splash(c, see, { at: places.landing, wide: 0.42 });
    embers(c, see, {
      from: [6, 2.5, 0],
      wind: [0.9 * WIND, 0.5, 0],
      reach: 9,
      many: 70,
    });
  },
};
