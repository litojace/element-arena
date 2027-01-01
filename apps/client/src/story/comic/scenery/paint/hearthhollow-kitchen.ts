/**
 * What stands close by us in Auntie Ladle's soup kitchen (chapter 6, panel 2;
 * the room is modeled in scripts/comic-blender/hearth_kitchen): a big teapot,
 * and its steam, a picture of its own.
 */
import { bloom } from "./brush";
import { DUSK, PEAKS, ROOFS, type PeaksLight } from "./peaks-light";
import { teapot } from "./teapot";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

/** Indoors at dusk: the window and the door are the only light. */
const INDOORS: PeaksLight = { ...DUSK, dark: 0.12 };

/** The near teapot: its own small picture, at the panel's left foot. */
const POT = { w: 620, h: 900 } as const;

export const HEARTHHOLLOW_KITCHEN_SET = {
  id: "hearthhollow-kitchen",
  pictures: {
    "hearthhollow-teapot": {
      ...POT,
      scale: DEN_SCALE,
      paint: (c) => teapot(c, 270, 930, 150, ROOFS.brick, INDOORS),
    },
    "hearthhollow-steam": {
      ...POT,
      scale: DEN_SCALE,
      paint: (c) => {
        for (let i = 0; i < 14; i++) {
          const t = i / 13;
          bloom(
            c,
            520 + Math.sin(t * 5) * 26 * t,
            690 - t * 300,
            16 + t * 44,
            20 + t * 40,
            PEAKS.paper,
            0.4 * (1 - t) ** 0.8,
          );
        }
      },
    },
  },
} satisfies ScenerySet;
