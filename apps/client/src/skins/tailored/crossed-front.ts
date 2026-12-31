import { flat, type Pt } from "../../champion-redesign/kit";
import { collarBand, type CollarBand } from "./collar-band";
import type { Kit, TailorView } from "./types";

/**
 * A front that crosses left over right (the wearer's), as a kimono, a practice
 * jacket and a hanbok's do: the open neck, the under front's collar band where
 * it shows, and the over front's in one length to the belt. A costume that
 * wears one says `ownRight`, or its mirrored right view crosses the wrong way,
 * as the dead are dressed.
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
/** From the wearer's left it runs from the near neck to the far hip. */
const OVER_LEFT: readonly Pt[] = [
  [101, 112],
  [94, 124],
  [86, 136],
  [77, 146],
];
/**
 * From the wearer's right it comes from the far neck, down over the under
 * front's near band to the near hip.
 */
const OVER_RIGHT: readonly Pt[] = [
  [77.6, 112],
  [81, 122],
  [87.6, 133],
  [100, 146],
];
const UNDER_RIGHT: readonly Pt[] = [
  [101, 112],
  [95, 121],
  [86, 130],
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
  facing: Exclude<TailorView["facing"], "up">,
  { neck, shade, band }: CrossedFront,
) => {
  const open = NECK[facing === "down" ? "down" : "left"],
    chest = flat(open, neck) + flat(open, shade, 0.16),
    laid = (name: string, run: readonly Pt[], wide: number) =>
      collarBand(k, name, run, { ...band, wide });
  if (facing === "left") return chest + laid("overband", OVER_LEFT, 6.6);
  const [under, over] =
    facing === "down" ? [UNDER_FRONT, OVER_FRONT] : [UNDER_RIGHT, OVER_RIGHT];
  return chest + laid("underband", under, 6.4) + laid("overband", over, 6.8);
};
