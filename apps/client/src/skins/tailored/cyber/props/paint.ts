import { mixHex } from "../../../../champion-markings";
import type { Steel } from "../../armor/steel";
import type { ClosedPaw } from "../../closed-paw";
import { fabric, type Fabric } from "../../fabric";

/**
 * What every robot of the set is made of: tin in its own glossy paint, bare
 * chrome where it is handled, and a ribbed rubber suit in the joints.
 */
export const INK = "#161c2a";
const SHADE = "#1b1440";
/** Painted tin, as a plate takes it (armor/steel.ts). */
export const painted = (base: string, glow = "#ffffff"): Steel => ({
  deep: mixHex(base, SHADE, 0.36),
  base,
  light: mixHex(base, "#ffffff", 0.4),
  edge: mixHex(base, "#ffffff", 0.78),
  rune: glow,
  hot: "#ffffff",
});
/** The same paint on what is cut like cloth: a cuff, a cap. */
export const enamel = ({ base, light, deep }: Steel): Fabric =>
  fabric("silk", base, { light, deep });
export const CHROME: Steel = {
  deep: "#5c6880",
  base: "#c3cddd",
  light: "#f2f6fc",
  edge: "#ffffff",
  rune: "#ffffff",
  hot: "#ffffff",
};
export const RUBBER = fabric("cotton", "#3c4660", {
  light: "#8390b4",
  deep: "#191e30",
});
/** A paw in the skin's own paint, for a hand a costume draws. */
export const pawIn = (coat: string): Pick<ClosedPaw, "fur"> => ({
  fur: {
    lit: mixHex(coat, "#f4f8ff", 0.62),
    mid: mixHex(coat, "#f4f8ff", 0.18),
    deep: mixHex(coat, INK, 0.26),
    ink: INK,
  },
});
