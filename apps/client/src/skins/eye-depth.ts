// Depth on a champion's iris, graded by the worn skin's rarity, and an iris
// lifted off the pupil's ink where the two would melt together (owner,
// 15 Dec, picked "B"; docs/eye-depth.md).
//
// Only a crescent of the iris shows under the pupil, so the depth sits
// there: a lighter band at its bottom (every rank), a shade under the lid
// (Rare up), a deep rim round its edge (Epic up) and a bright line along
// its lower edge (Legendary and Mythical, under their own finishes).
import { CHAMPION_SKIN_BY_ID } from "../../../../packages/shared/src/shop";
import { mixHex } from "../champion-markings";

/** The pupil's and the eye's outline ink (creature-design.ts INK). */
const INK = "#1b1636";
const HEX = /^#[0-9a-f]{6}$/i;

/** WCAG relative luminance of a #rrggbb color (0 to 1). */
export function luminance(c: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const x = Number.parseInt(c.slice(i, i + 2), 16) / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** WCAG contrast between two #rrggbb colours (1 to 21). */
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
}

/** The least contrast an iris keeps against the pupil's ink. */
export const IRIS_MIN_CONTRAST = 3;
/**
 * The iris colour as drawn: the ring, lifted toward white in steps until
 * it reads against the ink (a dark accent made Voltkit's eyes one black
 * blot). A ring that already reads, or isn't a plain hex, stays as it is.
 */
export function irisColour(ring: string) {
  if (!HEX.test(ring)) return ring;
  let out = ring;
  for (
    let t = 0.1;
    contrast(out, INK) < IRIS_MIN_CONTRAST && t < 0.85;
    t += 0.1
  )
    out = mixHex(ring, "#ffffff", t);
  return out;
}

/** How much depth an iris gets: 1 for a base look and Common, up to 4. */
export type EyeDepth = 1 | 2 | 3 | 4;
const DEPTH_BY_RARITY: Record<string, EyeDepth> = {
  common: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
  mythical: 4,
};
/** The depth for a worn skin (none: the champion's own look, as Common). */
export function eyeDepthFor(skin: string | undefined): EyeDepth {
  const rarity = skin ? CHAMPION_SKIN_BY_ID[skin]?.rarity : undefined;
  return (rarity && DEPTH_BY_RARITY[rarity]) || 1;
}

/** A near-white iris greys over with shade: it keeps its plain colour. */
const PALE = 0.8;
const n = (v: number) => +v.toFixed(2);

/**
 * The depth drawn over an iris ellipse (centre cx, cy; radii rx, ry) of
 * colour `iris`, before the pupil goes on top.
 */
export function irisDepthSvg(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  iris: string,
  depth: EyeDepth,
) {
  if (!HEX.test(iris) || luminance(iris) > PALE) return "";
  let out = `<ellipse cx="${n(cx)}" cy="${n(cy + ry * 0.4)}" rx="${n(rx * 0.76)}" ry="${n(ry * 0.52)}" fill="${mixHex(iris, "#ffffff", 0.45)}" opacity=".85" stroke="none"/>`;
  if (depth >= 2)
    out += `<path d="M${n(cx - rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 0 1 ${n(cx + rx)} ${n(cy)}Q${n(cx)} ${n(cy - ry * 0.3)} ${n(cx - rx)} ${n(cy)}Z" fill="${mixHex(iris, INK, 0.5)}" opacity=".8" stroke="none"/>`;
  if (depth >= 3)
    out += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx - 0.7)}" ry="${n(ry - 0.7)}" fill="none" stroke="${mixHex(iris, INK, 0.62)}" stroke-width="1.4"/>`;
  if (depth >= 4)
    out += `<path d="M${n(cx - rx * 0.62)} ${n(cy + ry * 0.66)}Q${n(cx)} ${n(cy + ry * 1.02)} ${n(cx + rx * 0.62)} ${n(cy + ry * 0.66)}" fill="none" stroke="${mixHex(iris, "#ffffff", 0.8)}" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>`;
  return out;
}
