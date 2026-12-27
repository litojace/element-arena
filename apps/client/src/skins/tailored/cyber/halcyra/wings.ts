import { line, mirrored } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import type { Kit, TailoredLayers } from "../../types";
import { CHROME, INK } from "../props/paint";
import { COBALT } from "./cloth";
import { rotors } from "./rotors";

/** Tin down to the bend of the wing, its feathers free below the edge. */
const PLATE = {
  open: {
    shape:
      "M112 110Q131 108.6 142 121Q149 130 150 137Q142 143.6 133 140.4Q126 143.6 119 139.6Q118 124 112 110Z",
    hem: "M150 137Q142 143.6 133 140.4Q126 143.6 119 139.6",
  },
  behind: {
    shape:
      "M108 117Q118 112.6 130 114Q137 116 142 121Q149 130 150 137Q142 143.6 133 140.4Q126 143.6 119 139.6Q113 142 108 140Z",
    hem: "M150 137Q142 143.6 133 140.4Q126 143.6 119 139.6Q113 142 108 140",
  },
  side: {
    shape:
      "M95 122Q98 113 109 113.4Q121 115 129 125.6Q135 133 138 139Q129 146.6 117 144Q104 143 98 137Q93 130 95 122Z",
    hem: "M138 139Q129 146.6 117 144Q104 143 98 137",
  },
} as const;
const wingPlate = (k: Kit, name: string, view: keyof typeof PLATE) => {
  const { shape, hem } = PLATE[view];
  return plate(k, name, shape, COBALT, {
    span: [104, 112, 146, 140],
    rim: 0,
    inner:
      line(hem, INK, 9.4) +
      line(hem, CHROME.base, 6.4) +
      line(hem, "#ffffff", 1.2),
  });
};
export const plated = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? { armR: { over: (k) => wingPlate(k, "near", "side") } }
    : dir === "down"
      ? {
          armR: { over: (k) => wingPlate(k, "r", "open") },
          armL: { over: (k) => mirrored(wingPlate(k, "l", "open")) },
        }
      : {
          // The wings' layer lies over the body from behind; so do the rotors.
          wings: {
            over: (k) =>
              wingPlate(k, "r", "behind") +
              mirrored(wingPlate(k, "l", "behind")) +
              rotors(dir),
          },
        };
