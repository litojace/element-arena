import { line, mirrored } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit, TailoredLayers } from "../../types";
import { BLUE, FLARE } from "./cloth";

/** A short sleeve over the shoulder of each wing, its feathers free below. */
const SLEEVE = {
  open: {
    shape:
      "M112 110Q131 108.6 142 121Q146 126 148 131.6Q139 138.6 130.6 135.4Q124.6 137.6 118.4 134Q117 120 112 110Z",
    outline: "M124 110.6Q135 113 142 121Q146 126 148 131.6",
    hem: "M148 131.6Q139 138.6 130.6 135.4Q124.6 137.6 118.4 134",
  },
  behind: {
    shape:
      "M99 118Q116 112.4 130 114Q137 116 142 121Q146 126 148 131.6Q139 138.6 130.6 135.4Q120 138.4 99 137Z",
    outline: "M130 114Q137 116 142 121Q146 126 148 131.6",
    hem: "M148 131.6Q139 138.6 130.6 135.4Q120 138.4 99 137",
  },
  side: {
    shape:
      "M95 122Q98 113 109 113.4Q121 115 129 125.6Q133 130.6 135.4 135Q126.6 142 115.6 139.6Q103 139 96.4 133Q93.4 127 95 122Z",
    outline: "M129 125.6Q133 130.6 135.4 135",
    hem: "M135.4 135Q126.6 142 115.6 139.6Q103 139 96.4 133",
  },
} as const;
const sleeve = (k: Kit, name: string, view: keyof typeof SLEEVE) => {
  const { shape, outline, hem } = SLEEVE[view];
  return k.form(
    shape,
    clothFill(k, name, BLUE, [100, 112, 148, 138]),
    line(hem, BLUE.deep, 7.6) + line(hem, FLARE.base, 3),
    { outline: `${outline}${hem}` },
  );
};
/** `collar`: what lies over both wings from behind. */
export const wingSleeves = (
  dir: RedesignView,
  collar: (k: Kit) => string,
): TailoredLayers =>
  dir === "left"
    ? { armR: { over: (k) => sleeve(k, "near", "side") } }
    : dir === "down"
      ? {
          armR: { over: (k) => sleeve(k, "r", "open") },
          armL: { over: (k) => mirrored(sleeve(k, "l", "open")) },
        }
      : {
          wings: {
            over: (k) =>
              sleeve(k, "r", "behind") +
              mirrored(sleeve(k, "l", "behind")) +
              collar(k),
          },
        };
