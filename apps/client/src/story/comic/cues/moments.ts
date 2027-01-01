/**
 * What a picture shows happening, heard for as long as it lasts (owner,
 * 31 Dec: "chú ý làm trọn vẹn mấy cái âm thanh như vậy cho sinh động ...
 * ráng làm giống nhất có thể và dài đúng thời gian cái chi tiết đó diễn
 * ra"; docs/story-audio/events.md). MOMENT_MS says how long each recording
 * goes on; tests/unit/story-events.test.ts holds it to the motion.
 */
import type { CueSpec } from "./cue";
import { recipe, rush } from "./recipe-parts";

/** How long each is heard (ms), as scripts/sounds/cut-moments-sounds.py
 *  cuts it. */
export const MOMENT_MS = {
  rockfall: 1200,
  columnTips: 1600,
  gateRises: 2600,
  iceSlide: 2200,
  pencilWrites: 1800,
  clothWipes: 2600,
  softBump: 280,
} as const;

/** How long its stand-in is heard (s): a recipe lasts 1.6 s at most. */
const s = (cue: keyof typeof MOMENT_MS) => Math.min(1.6, MOMENT_MS[cue] / 1000);

export const MOMENT_CUES = {
  // A load of rocks comes down, each knocking as it lands, and two roll off.
  rockfall: {
    recording: "story-rockfall",
    recipe: recipe(0, rush(s("rockfall"), 900, 400, 0.3, { attack: 0.01 })),
  },
  // A tall stone column grinds as it leans over.
  columnTips: {
    recording: "story-column-tips",
    recipe: recipe(0, rush(s("columnTips"), 700, 450, 0.2)),
  },
  // A great stone gate goes up into the wall.
  gateRises: {
    recording: "story-gate-rises",
    recipe: recipe(0, rush(s("gateRises"), 500, 600, 0.2)),
  },
  // A long slide on ice, on a stomach or on two feet.
  iceSlide: {
    recording: "story-ice-slide",
    recipe: recipe(0, rush(s("iceSlide"), 1500, 2200, 0.14)),
  },
  // A pencil writes a line.
  pencilWrites: {
    recording: "story-pencil",
    recipe: recipe(0, rush(s("pencilWrites"), 2400, 2400, 0.1)),
  },
  // A soft cloth over crystal, there and back.
  clothWipes: {
    recording: "story-cloth-wipes",
    recipe: recipe(0, rush(s("clothWipes"), 1400, 1400, 0.1)),
  },
  // One soft brow against another: fur on fur, no knock.
  softBump: {
    recording: "story-soft-bump",
    recipe: recipe(0, rush(s("softBump"), 600, 300, 0.3, { attack: 0.01 })),
  },
} satisfies Record<string, CueSpec>;
