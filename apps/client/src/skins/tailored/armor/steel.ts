import { mixHex } from "../../../champion-markings";
import { dot, flat, line, type Pt } from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * Black plate steel and what is set in it: the material every Void Knight's
 * armor is made of. The light is the bodies' own, from above on the viewer's
 * left; a plate has a beveled rim worn bright where it is handled, and rune
 * light only where it is cut open.
 */
export interface Steel {
  /** The far side of a plate, its body, and the band where light lands. */
  deep: string;
  base: string;
  light: string;
  /** Bare metal: worn edges and rivets. */
  edge: string;
  /** The light in its cuts, and its white-hot core. */
  rune: string;
  hot: string;
}
export const blackSteel = (rune: string, hot: string): Steel => ({
  deep: mixHex("#10131f", rune, 0.06),
  base: mixHex("#363e55", rune, 0.05),
  light: mixHex("#93a1c4", rune, 0.1),
  edge: "#d3dcf0",
  rune,
  hot,
});
/** The same metal straight from the fire: warm, its worn edges copper. */
export const forgedIron = (rune: string, hot: string): Steel => ({
  deep: "#150d10",
  base: "#443639",
  light: "#a08782",
  edge: "#ffc394",
  rune,
  hot,
});
type Span = readonly [number, number, number, number];

/** A turned plate between two points: its lit edge, and the one in shade. */
export const steelFill = (k: Kit, name: string, s: Steel, span: Span) =>
  k.linear(name, span, [
    [0, mixHex(s.base, s.light, 0.4)],
    [0.16, s.light],
    [0.32, mixHex(s.base, s.light, 0.3)],
    [0.56, s.base],
    [0.88, s.deep],
    [1, mixHex(s.deep, s.light, 0.35)],
  ]);

interface PlateLook {
  span: Span;
  /** Drawn on the plate, under its rim. */
  inner?: string;
  /** How wide its beveled rim is; 0 for none. */
  rim?: number;
  /** Its ink line, if part of its edge runs under another plate. */
  outline?: string;
}
/** One plate: its turn from light to shade, and a beveled, worn rim. */
export function plate(
  k: Kit,
  name: string,
  d: string,
  s: Steel,
  { span, inner = "", rim = 1.7, outline }: PlateLook,
) {
  const bevel =
    rim &&
    line(d, s.deep, rim * 2 + 2, 0.6) +
      line(
        d,
        k.linear(`${name}rim`, span, [
          [0, s.edge],
          [0.35, mixHex(s.light, s.edge, 0.3)],
          [0.7, mixHex(s.base, s.light, 0.45)],
          [1, mixHex(s.base, s.light, 0.7)],
        ]),
        rim * 2,
      );
  return k.form(
    d,
    steelFill(k, name, s, span),
    inner + (bevel || ""),
    outline === undefined ? {} : { outline },
  );
}
/** Round rivet heads, each with its shade and its light. */
export const rivets = (s: Steel, at: readonly Pt[], r = 1.5) =>
  at
    .map(
      ([x, y]) =>
        dot(x + 0.3, y + 0.5, r + 0.5, r + 0.5, s.deep) +
        dot(x, y, r, r, s.light) +
        dot(x - r * 0.3, y - r * 0.35, r * 0.45, r * 0.45, "#ffffff", 0.9),
    )
    .join("");
/** Short bright nicks where a plate has been struck. */
export const nicks = (s: Steel, d: string) => line(d, s.edge, 1.1, 0.75);
/**
 * A line of rune light cut in the steel: its halo, its light, its core. It is
 * painted hot but doesn't pulse: a costume's one living light is its weapon's
 * (`livingLight`, glow.ts). It is a crack, a seam or a plain bar, never a
 * letter: real runes are letters, and some belong to extremist groups now.
 */
export const rune = (s: Steel, d: string, width = 1.4) =>
  line(d, "#05060b", width + 2.6) +
  line(d, s.rune, width + 0.9) +
  line(d, s.hot, width * 0.6);
/** An opening in the steel with the light behind it. */
export const opening = (
  k: Kit,
  name: string,
  s: Steel,
  d: string,
  [x, y, r]: readonly [number, number, number],
) =>
  line(d, "#05060b", 3.4) +
  flat(
    d,
    k.radial(
      name,
      [x, y, r],
      [
        [0, "#ffffff"],
        [0.35, s.hot],
        [0.8, s.rune],
        [1, mixHex(s.rune, s.deep, 0.35)],
      ],
    ),
  );
