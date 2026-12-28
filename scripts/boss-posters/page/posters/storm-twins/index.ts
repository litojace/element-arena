// The Storm Twins: the instant before the plug meets the outlet. Fizz dives,
// Crackle braces, and the storm's gold half and blue half wheel round the gap
// between them.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { meeting } from "./meeting";

const fizz = (at: Vec, tall: number, tilt: number): Stood => ({
    pose: "fizz",
    at,
    tall,
    tilt,
  }),
  crackle = (at: Vec, tall: number, tilt: number): Stood => ({
    pose: "crackle",
    at,
    tall,
    tilt,
  });

/** On its cutout, across and down: the end of each prong, and the slot it goes in. */
const PRONGS = [
    [0.467, 0.05],
    [0.61, 0.02],
  ] as const,
  SLOTS = [
    [0.535, 0.15],
    [0.41, 0.15],
  ] as const;
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: [0, 1.0, -13], to: [0, 3.2, 0], tall: 41 },
  bosses: [fizz([-2.45, 5.35, 0], 5.0, 122), crackle([2.1, 2.36, 0], 4.9, -34)],
  places: {
    gap: [-0.02, 3.95, -0.2],
    wheel: [0, 14.2, 41],
    pylon0: [-8.8, 0, 6],
    pylon1: [8.8, 0, 6],
    pylon2: [-5.6, 0, 17],
    pylon3: [6.6, 0, 17],
  },
};
export const STORM_TWINS: Poster = meeting({
  meets: () => [PRONGS, SLOTS],
  bite: 0,
  live: 0,
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0, 3.7, 0] } },
    portrait: {
      size: [600, 900],
      eye: { from: [0, 1.0, -13], to: [0, 2.9, 0], tall: 46 },
      bosses: [
        fizz([-1.45, 5.95, 0], 4.3, 142),
        crackle([0.9, 1.98, 0], 4.5, -16),
      ],
      places: {
        ...HERO.places,
        gap: [0.08, 4.25, -0.2],
        pylon0: [-5.4, 0, 6],
        pylon1: [5.4, 0, 6],
        pylon2: [-3.4, 0, 16],
        pylon3: [3.4, 0, 16],
      },
    },
    thumb: {
      ...HERO,
      size: [320, 213],
      eye: { from: [0, 1.0, -13], to: [0, 3.6, 0], tall: 35 },
      pen: 0.45,
    },
  },
});
