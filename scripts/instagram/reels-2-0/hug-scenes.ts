/**
 * "Hug?" (30 Jan, README.md here): a little ghost alone at dusk while the
 * others pair up, and Mossloth, who comes across the square for it.
 */
import type { PlazaScene } from "./plaza-scene";

export const HUG_SCENES: Record<string, PlazaScene> = {
  "hug-try": {
    seconds: 4.2,
    warm: 1.3,
    tod: 0.72,
    seed: 3,
    now: true,
    bubbles: true,
    dog: [1000, 700],
    people: [
      {
        id: "sloth",
        character: "mossloth",
        from: [1200, 1096],
        deeds: [
          { at: 0.2, walk: [1312, 1096] },
          { at: 1.4, pair: "hug", with: "ghost" },
        ],
      },
      { id: "ghost", character: "duskveil", from: [1376, 1096] },
      {
        id: "a",
        character: "pyranda",
        from: [1222, 1004],
        deeds: [{ at: 1.2, pair: "highfive", with: "b" }],
      },
      { id: "b", character: "voltkit", from: [1284, 1004] },
      {
        id: "c",
        character: "tidefin",
        from: [1404, 1006],
        deeds: [{ at: 0.8, pair: "dance", with: "d" }],
      },
      { id: "d", character: "lumoth", from: [1470, 1006] },
    ],
    look: {
      moves: [{ at: -5, on: [1344, 1040], zoom: 1.5 }],
      watchedFrom: [1100, 1250],
    },
  },
};
