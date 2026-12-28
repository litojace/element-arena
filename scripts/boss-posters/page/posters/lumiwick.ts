// Lumiwick: the volcano behind it does its hair the same way. The plume is
// Lumiwick's own hairdo in smoke, lock for lock, and the terrace's polished
// obsidian is the mirror it combs itself in.
import type { Picture, Poster, Vec } from "../poster";
import { SCENE, LIT } from "./lumiwick-scene";
import { plumeBeads } from "./lumiwick-plume";
import { embers } from "./embers";

/** Lumiwick's middle on its cutout is this far under its hair, of its height. */
const HAIR_UP = 0.26;

/** Broken basalt columns round the terrace: x, z, how thick, how tall. */
const COLUMNS = [
  [-12.6, 6, 1.15, 8.4],
  [-9.4, 13, 1.1, 5.2],
  [-15.5, 12, 1.2, 11],
  [-5.2, 18, 1.0, 2.2],
  [0.4, 21, 1.0, 3.1],
  [11.6, 5, 1.15, 4.3],
  [14.6, 11, 1.2, 7.6],
  [8.6, 19, 1.0, 1.7],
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
  bosses: [lumiwick([-1.75, 3.55, 0], 5.9, -5)],
  places: {
    volcano: [19, 17, 75],
    plume: [20, 0, 0],
    brazier0: [-6.1, 0, 4.5],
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
      beads = plumeBeads(volcano, plume[0]);
    return {
      uAir: 60,
      uKey: [at[0], at[1] + tall * HAIR_UP, at[2] - 0.6],
      uVolcano: volcano,
      uPlume: plume[0],
      uBeads: beads,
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
      bosses: [lumiwick([-0.1, 3.0, 0], 5.0, -5)],
      places: {
        volcano: [9, 19, 75],
        plume: [19, 0, 0],
        brazier0: [-3.3, 0, 5.5],
        brazier1: [3.4, 0, 4],
        brazier2: [2.6, 0, 13],
      },
    },
    thumb: {
      size: [320, 213],
      eye: { from: [0, 0.9, -13], to: [0, 2.9, 0], tall: 35 },
      bosses: [lumiwick([-1.55, 3.35, 0], 6.2, -5)],
      places: HERO.places,
      pen: 0.45,
    },
  },
  over(c, picture, see) {
    const { at, tall } = picture.bosses[0];
    embers(c, see, {
      from: [at[0], at[1] + tall * 0.3, at[2]],
      wind: [-1, 0.42, 0],
      reach: tall * 1.1,
      many: 46,
    });
  },
};
