/** Reel 2's cover: four small friends under a raid boss's own attack. */
import { beatFrames } from "./beats";
import { FPS } from "./plan";
import type { Scene } from "./scene";

/**
 * The ram's stomp, the four friends standing still between its slabs, which
 * the game draws see-through over whoever is under one.
 */
const COVER: Scene = {
  seed: 37,
  battle: {
    kind: "raid",
    boss: "grumblecrag",
    level: "easy",
    fighters: [
      ["pip", "astrabun"],
      ["sprout", "pangrove"],
      ["biscuit", "sunbara"],
      ["pebble", "wombolder"],
    ],
    floors: [0.5, 0.5, 0.5, 0.5],
    starts: [
      [1245, 508],
      [1133, 433],
      [1332, 460],
      [1168, 512],
    ],
  },
  seconds: 2.4,
  warm: 50,
  cues: [],
  boss: {
    stands: [1230, 400],
    facesUs: true,
    attacks: [{ kind: "slam", lands: (2 * beatFrames("raid")) / FPS }],
  },
  basicsOnly: true,
  roam: 0,
  opens: { steps: 60, fire: 60 },
  camera: { closest: 600, widest: 600, over: [1230, 360] },
  ultNames: false,
};

export const RAID_SCENES: Record<string, Scene> = { "raid-cover": COVER };
