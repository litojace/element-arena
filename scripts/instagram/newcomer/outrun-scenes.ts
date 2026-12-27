/**
 * "You can't outrun this one": Pyranda takes a Volt Boba and runs through the
 * Plaza, and its Quillpup is right behind it every time. The person walks as
 * a player's stick would send it; the pet's place is the game's own
 * (plaza-pets.ts: 40 px behind, easing there), never ours. The last slide, at
 * the pond, is outrun-dock.spec.ts.
 */
import { PLAZA_CAFE } from "../../../packages/shared/src/plaza";
import type { PlazaScene, Visitor } from "../reels-2-0/plaza-scene";

export const QUILLPUP = {
  species: "quillpup",
  skin: "pet-quillpup-classic",
} as const;

const runner = (from: Visitor["from"], deeds: Visitor["deeds"]): Visitor => ({
  id: "runner",
  character: "pyranda",
  pet: QUILLPUP,
  from,
  deeds,
});
const MIDDAY = {
  tod: 0.42,
  seed: 3,
  now: true,
  clearSky: true,
  you: "runner",
} as const;

export const OUTRUN_SCENES: Record<string, PlazaScene> = {
  // The cover: flat out over the square, below the fountain.
  "outrun-run": {
    ...MIDDAY,
    seconds: 2.2,
    warm: 1.2,
    // The Plaza's corgi stays home: two pets would be one too many.
    dog: [600, 1450],
    people: [
      runner(
        [1000, 1090],
        [
          { at: -1.2, boba: true },
          { at: -1, walk: [1800, 1090] },
          { at: 0.7, dash: true },
        ],
      ),
    ],
    look: {
      watchedFrom: [1950, 900],
      moves: [{ at: -2, on: ["runner"], off: [70, -40], zoom: 1.6 }],
    },
  },
  "outrun-truck": {
    ...MIDDAY,
    seconds: 2.4,
    warm: 2.2,
    bubbles: true,
    people: [
      runner(
        [PLAZA_CAFE.x - 255, PLAZA_CAFE.y + 108],
        [
          { at: -2, walk: [PLAZA_CAFE.x - 48, PLAZA_CAFE.y + 62] },
          { at: 0.3, boba: true },
          { at: 0.8, jump: true },
          { at: 1.6, emote: "😎" },
        ],
      ),
    ],
    look: {
      watchedFrom: [PLAZA_CAFE.x + 860, PLAZA_CAFE.y + 300],
      moves: [
        { at: -3, on: [PLAZA_CAFE.x - 36, PLAZA_CAFE.y - 10], zoom: 1.38 },
      ],
    },
  },
  // Right through the middle, 9 s into the four bots' own match.
  "outrun-pitch": {
    ...MIDDAY,
    seconds: 1.6,
    warm: 9,
    pitch: true,
    people: [
      runner(
        [2060, 600],
        [
          { at: -0.7, boba: true },
          { at: -0.6, walk: [2210, 860] },
          { at: 0.4, walk: [2330, 960] },
          { at: 1, walk: [2480, 1190] },
        ],
      ),
    ],
    look: {
      watchedFrom: [2280, 900],
      moves: [{ at: -20, on: [2378, 912], zoom: 1.36 }],
    },
  },
};
