import { mirrored } from "../../champion-redesign/kit";
import { onTheWing } from "../carry-strap";
import { paired } from "./pair";
import type { Kit, TailoredLayers, TailorView } from "./types";

/**
 * Halcyra's wings are its arms: from the front and the side they hang on the
 * arms' layers, from behind on the wings'. A costume draws one wing for each
 * way it is seen, on the viewer's right.
 */
export type Seen = "front" | "side" | "back";
/** Where the feathers leave the shoulder, and how each is turned from hanging. */
export const HUNG = {
  front: { joint: [124, 121], turns: [4, -10, -24, -38, -52], long: 47 },
  side: { joint: [108, 121], turns: [14, 0, -14, -28, -42], long: 46 },
  back: { joint: [129, 119], turns: [10, -5, -20, -35, -50], long: 50 },
} as const;
/** What covers their roots: the shoulder of the wing. */
export const COVERT: Record<Seen, string> = {
  front:
    "M112 118Q124 109 137 117Q147 126 148 139L141 134L139 143L131 136L127 144L121 136L115 139Q110 128 112 118Z",
  side: "M97 119Q107 110 119 117Q129 126 131 138L124 134L121 143L114 136L109 143L104 136L98 138Q94 128 97 119Z",
  back: "M116 116Q129 107 142 116Q151 125 152 139L145 134L142 143L135 136L130 144L125 136L119 139Q113 127 116 116Z",
};
export const halcyraWings = (
  { dir }: TailorView,
  wing: (k: Kit, name: string, seen: Seen) => string,
): TailoredLayers => {
  if (dir === "up")
    return {
      wings: {
        keep: "",
        over: (k) =>
          onTheWing(paired(dir, wing(k, "r", "back"), wing(k, "l", "back"))),
      },
    };
  if (dir === "left")
    return { armR: { keep: "", over: (k) => wing(k, "n", "side") } };
  return {
    armR: { keep: "", over: (k) => wing(k, "r", "front") },
    armL: { keep: "", over: (k) => mirrored(wing(k, "l", "front")) },
  };
};
