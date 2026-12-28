// Lumiwick: a balloon so vain of its toasting that the whole volcano is its
// campfire. It holds the marshmallow up right where the crater's fire leans.
// Far to near: sky, smoke, fire, cone, columns, braziers, Lumiwick, embers.
import type { Picture, Poster, Vec } from "../../poster";
import { SCENE, LIT } from "./scene";
import { lumpsOver, plumeBeads } from "./plume";
import { embers } from "./embers";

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

const lumiwick = (at: Vec, tall: number, tilt: number) => ({
  pose: "lumiwick",
  at,
  tall,
  tilt,
});
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: [0, 0.9, -13], to: [0, 2.5, 0], tall: 40 },
  bosses: [lumiwick([-3.05, 3.72, 0], 7, 12)],
  places: {
    volcano: [11.5, 17, 75],
    plume: [17.5, 0, 0],
    brazier0: [-1.3, 0, 8],
    brazier1: [5.4, 0, 3],
    brazier2: [3.4, 0, 12],
  },
};
export const LUMIWICK: Poster = {
  boss: "emberwing",
  scene: SCENE,
  bossLight: LIT,
  uniforms({ bosses: [{ at, tall }], places }) {
    const { volcano, plume } = places,
      beads = plumeBeads(volcano, plume[0]),
      { heads, tails } = lumpsOver(volcano, plume[0]);
    return {
      uAir: 150,
      uKey: [at[0], at[1] - tall * COALS, at[2] - 0.6],
      uVolcano: volcano,
      uPlume: plume[0],
      uBeads: beads,
      uLumps: heads,
      uTails: tails,
      uBrazier: [places.brazier0, places.brazier1, places.brazier2],
      uColumns: COLUMNS.map((c) => [...c]),
    };
  },
  pictures: {
    hero: HERO,
    lower: {
      ...HERO,
      eye: { from: [0, 0.9, -13], to: [0, 2.95, 0], tall: 40 },
    },
    portrait: {
      size: [600, 900],
      eye: { from: [0, 0.9, -13], to: [0, 2.6, 0], tall: 46 },
      bosses: [lumiwick([-0.72, 3.75, 0], 5.5, 10)],
      places: {
        volcano: [12.8, 18.5, 75],
        plume: [17, 0, 0],
        brazier0: [-4.1, 0, 5.5],
        brazier1: [3.7, 0, 4],
        brazier2: [5.6, 0, 13],
      },
    },
    thumb: {
      size: [320, 213],
      eye: { from: [0, 0.9, -13], to: [0, 2.9, 0], tall: 35 },
      bosses: [lumiwick([-2.1, 3.62, 0], 6.5, 12)],
      places: HERO.places,
      pen: 0.45,
    },
  },
  over(c, { places }, see) {
    // Off the near brazier, clear of its face.
    const [x, , z] = places.brazier1;
    embers(c, see, {
      from: [x + 1.5, 2.2, z],
      wind: [-1, 0.42, 0],
      reach: 6,
      many: 40,
    });
  },
};
