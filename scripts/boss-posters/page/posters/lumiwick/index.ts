// Lumiwick: a balloon so vain of its toasting that the whole volcano is its
// campfire, tipped over its camp on the crater's edge with its marshmallow in
// the fire's own tongue.
// Far to near: sky, clouds, the crater's fire, the camp, Lumiwick, embers.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { SCENE, LIT } from "./scene";
import { embers } from "./embers";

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
    crater: [7.6, 0, 15],
    // How large its fire is.
    plume: [11.5, 0, 0],
  },
};
export const LUMIWICK: Poster = {
  boss: "emberwing",
  scene: SCENE,
  bossLight: LIT,
  backdrop: { sky: true },
  uniforms: ({ places: { crater, plume } }) => ({
    uAir: 150,
    uCrater: crater,
    uPlume: plume[0],
    uLean: WIND,
    uFireward: unit(FIREWARD),
  }),
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0, 4.15, 0] } },
    portrait: {
      size: [600, 900],
      eye: { from: [0, 0.9, -13], to: [0, 4.3, 0], tall: 58, roll: -5 },
      bosses: [lumiwick([-0.35, 4.75, 0], 7.4)],
      places: {
        crater: [5.4, 0.2, 15],
        plume: [12.5, 0, 0],
      },
    },
    thumb: {
      ...HERO,
      size: [320, 213],
      eye: { ...HERO.eye, to: [0.2, 4.1, 0], tall: 38 },
      pen: 0.45,
    },
  },
  over(c, _picture, see) {
    embers(c, see, {
      from: [6, 2.5, 0],
      wind: [0.9 * WIND, 0.5, 0],
      reach: 9,
      many: 70,
    });
  },
};
