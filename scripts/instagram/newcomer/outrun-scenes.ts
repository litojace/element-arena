/**
 * "You can't outrun this one": Pyranda takes a Volt Boba and runs through the
 * Plaza, and its Quillpup is right behind it every time. One run in the real
 * Plaza: the person walks as a player's stick would send it, and the pet's
 * place is the game's own (plaza-pets.ts).
 */
import { PLAZA_CAFE } from "../../../packages/shared/src/plaza";
import type { PlazaScene } from "../reels-2-0/plaza-scene";

export const OUTRUN_SCENES: Record<string, PlazaScene> = {
  outrun: {
    seconds: 9,
    warm: 3,
    tod: 0.42,
    seed: 3,
    now: true,
    clearSky: true,
    bubbles: true,
    // The four bots play on as they do with nobody there.
    pitch: true,
    you: "runner",
    people: [
      {
        id: "runner",
        character: "pyranda",
        pet: { species: "quillpup", skin: "pet-quillpup-classic" },
        from: [PLAZA_CAFE.x - 215, PLAZA_CAFE.y + 118],
        deeds: [
          { at: -1.8, walk: [PLAZA_CAFE.x - 42, PLAZA_CAFE.y + 62] },
          { at: 0.5, boba: true },
          { at: 0.8, jump: true },
          { at: 1.6, walk: [2110, 610] },
          { at: 3.1, walk: [2250, 1190] },
          { at: 5.2, walk: [1925, 1300] },
          { at: 6.4, walk: [1945, 1417] },
          { at: 6.9, walk: [2028, 1417] },
        ],
      },
    ],
    look: {
      watchedFrom: [2280, 900],
      moves: [
        { at: -3, on: [PLAZA_CAFE.x - 30, PLAZA_CAFE.y + 10], zoom: 1.05 },
        { at: 1.6, on: ["runner"], off: [0, -40], zoom: 1.05 },
      ],
    },
  },
};
