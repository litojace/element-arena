import type { CosmeticTier } from "../../../../packages/shared/src/cosmetic-tier";
import { MATERIAL, type Material } from "../art/rarity-materials";
import { bothSides, line, rim, shape, star } from "./pen";

/**
 * The icons at the two ends of Legendary, Mythical and Limited titles, in a
 * 40 x 40 box. One drawing each for every size and place (owner, 2 Jan 2027),
 * so it is drawn for the smallest: one clear thing, two or three tones, one
 * light, no mark under 1.5 px at 17 px (3.5 units here). The lower tiers have
 * none. A title had for a time and not for skill (the Founder pack's, an
 * event's) has a wax seal.
 */

/** Two big laurel leaves up each side. */
const laurel = (m: Material) =>
  bothSides(
    shape("M15 36C7 37 2 33 .8 25.500 8 25 13 28 15 36Z", m.mid, rim()) +
      shape(
        "M6.500 25C.5 20 0 12 4.500 5.500 10 11 10.500 18.500 6.500 25Z",
        m.light,
        rim(),
      ),
  );
/** A small wing at each side. */
const wings = (m: Material) =>
  bothSides(
    shape(
      "M12 27C6 28 2 25 .8 20.500 2.500 21 3.500 20.800 4.300 20.300 1.800 18 1.200 14.500 2 11c3 4.500 7 5.500 11 7Z",
      m.hi,
      rim(),
    ),
  );

const medal = (m: Material) =>
  `${laurel(m)}<circle cx="20" cy="19" r="13" fill="${m.mid}" ${rim()}/>${line("M9.500 14A11.500 11.500 0 0 1 30.500 14", m.hi, 3)}${shape(star(20, 19.5, 8.5), m.deep)}`;
const crystal = (m: Material) =>
  `${wings(m)}${shape(star(20, 20, 17, 0.56), m.mid, rim())}${shape("M20 5.500V20L5.500 15.500 15 13.500Z", m.hi)}${shape("M34.500 15.500 28.500 31.500 20 27.500V20Z", m.dark)}`;

/** A tier's icon for a title that has no design of its own yet. */
export const TIER_BODY: Partial<Record<CosmeticTier, string>> = {
  legendary: medal(MATERIAL.legendary),
  mythic: crystal(MATERIAL.mythic),
};

/** Wax pressed round a sign: eight soft lobes. */
const WAX = `M${Array.from({ length: 48 }, (_, i) => {
  const a = (i * Math.PI) / 24,
    r = 15.6 + 1.9 * Math.cos(a * 8);
  return `${(20 + r * Math.cos(a)).toFixed(1)} ${(20 + r * Math.sin(a)).toFixed(1)}`;
}).join("L")}Z`;
export const seal = (
  color: { wax: string; light: string; field: string },
  sign: string,
) =>
  `${shape(WAX, color.wax, rim())}${line("M8.500 14.500C10.500 10 14 7.500 19 7.200", color.light, 2.4)}<circle cx="20" cy="20" r="10.600" fill="${color.field}"/>${shape(sign, "#fff", rim(1))}`;
