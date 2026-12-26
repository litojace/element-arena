import { flat, type Pt } from "../../champion-redesign/kit";
import { collarBand, type CollarBand } from "./collar-band";
import type { Kit } from "./types";

/**
 * A front that crosses left over right (the wearer's), as a kimono, a practice
 * jacket and a hanbok's do: the open neck, the under front's collar band where
 * it shows, and the over front's in one length to the belt.
 */
const UNDER_FRONT: readonly Pt[] = [
  [84.6, 112],
  [91, 122],
  [99.4, 131],
];
const OVER_FRONT: readonly Pt[] = [
  [115.4, 112],
  [108, 123],
  [96, 135],
  [80.4, 146],
];
/** In profile it runs from the neck to the far hip. */
const OVER_SIDE: readonly Pt[] = [
  [101, 112],
  [94, 124],
  [86, 136],
  [77, 146],
];
const NECK: Record<"down" | "left", string> = {
  down: "M86 106H114L98 131Z",
  left: "M80 106H100L82 133L76 124Z",
};
export interface CrossedFront {
  /** What the open neck shows, and the shade it lies in. */
  neck: string;
  shade: string;
  band: Omit<CollarBand, "wide">;
}
export const crossedFront = (
  k: Kit,
  dir: "down" | "left",
  { neck, shade, band }: CrossedFront,
) => {
  const chest = flat(NECK[dir], neck) + flat(NECK[dir], shade, 0.16),
    laid = (name: string, run: readonly Pt[], wide: number) =>
      collarBand(k, name, run, { ...band, wide });
  return dir === "down"
    ? chest +
        laid("underband", UNDER_FRONT, 6.4) +
        laid("overband", OVER_FRONT, 6.8)
    : chest + laid("overband", OVER_SIDE, 6.6);
};
