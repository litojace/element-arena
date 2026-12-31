import { line } from "../../champion-redesign/kit";
import { clothFill, type Fabric } from "./fabric";
import type { Kit } from "./types";

/**
 * Halcyra's arms are its wings: a garment's short sleeve lies over the shoulder
 * of each, the flight feathers free below it. Drawn on the viewer's right.
 */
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
const ARMHOLE = "M112 110Q117 120 118.4 134";
export type WingSleeve = keyof typeof SLEEVE;
export const wingSleeve = (
  k: Kit,
  name: string,
  view: WingSleeve,
  {
    cloth,
    edged,
    seam,
  }: {
    cloth: Fabric;
    edged: (hem: string) => string;
    /** The color of the seam that sets it into the garment, seen in front. */
    seam?: string;
  },
) => {
  const { shape, outline, hem } = SLEEVE[view];
  return k.form(
    shape,
    clothFill(k, name, cloth, [100, 112, 148, 138]),
    (seam && view === "open" ? line(ARMHOLE, seam, 2.4) : "") + edged(hem),
    { outline: `${outline}${hem}` },
  );
};
