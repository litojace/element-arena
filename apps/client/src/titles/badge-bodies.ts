import type { CosmeticTier } from "../../../../packages/shared/src/cosmetic-tier";
import { INK, MATERIAL, type Material } from "../art/rarity-materials";

/**
 * The icons at the two ends of a title, one for each tier, in a 40 x 40 box
 * and read from 15 px. The tier shows in the shape and the material, so it
 * reads without its color: a wooden button, a steel nut, a cut gem, a gold
 * medal in laurel, a winged crystal star. A title had for a time and not for
 * skill (the Founder pack's, an event's) has a wax seal instead.
 */

/** The dark line round a solid: as wide on screen at every size. */
const rim = (px = 1.4) =>
  `stroke="${INK}" stroke-width="${px}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"`;
const shape = (d: string, fill: string, more = "") =>
  `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const bothSides = (left: string) =>
  `${left}<g transform="matrix(-1 0 0 1 40 0)">${left}</g>`;
const star = (x: number, y: number, r: number, inner = 0.5) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2,
      k = i % 2 ? r * inner : r;
    return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`;
  }).join("L")}Z`;

/** A laurel branch up each side, three big leaves. */
const laurel = (m: Material) =>
  bothSides(
    shape("M12 35C5 35 2 31 1.500 27 7 26.500 11 29 12 35Z", m.mid, rim()) +
      shape(
        "M6.500 27.500C1.500 24.500.5 20 1.500 16 6.500 17.500 8.500 22 6.500 27.500Z",
        m.light,
        rim(),
      ) +
      shape(
        "M5.500 17.500C2 13.500 2.500 9 5 6c3.500 3 4 7.500.5 11.500Z",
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
    ) + line("M5.500 20.500c2 1.500 4 2 6.500 1.700", m.mid, 1.6),
  );

const button = (m: Material) =>
  `<circle cx="20" cy="20" r="14" fill="${m.mid}" ${rim()}/><circle cx="20" cy="20" r="11.300" fill="none" stroke="${m.light}" stroke-width="2.600"/>${line("M8 24a12.700 12.700 0 0 0 24 0", m.dark, 2.6)}${line("M9.500 13.500A12.500 12.500 0 0 1 20 7.700", m.hi, 2)}<g fill="${m.deep}"><circle cx="15.800" cy="20" r="2.600"/><circle cx="24.200" cy="20" r="2.600"/></g>`;
const nut = (m: Material) =>
  `${shape("M11.500 5h17L37 20l-8.500 15h-17L3 20Z", m.mid, rim())}${shape("M12.700 7.200h14.600l-3.200 5.600h-8.200L11.700 20H5.500Z", m.light)}${shape("M34.500 20 27.300 32.800H12.700l3.200-5.600h8.200l4.200-7.200Z", m.dark)}${line("M12.700 7.600h14", m.hi, 1.8)}<circle cx="20" cy="20" r="6.600" fill="${m.deep}"/><circle cx="20" cy="20" r="4.500" fill="${m.light}"/>${line("M17 19a3.300 3.300 0 0 1 4-2.400", m.hi, 1.7)}`;
const gem = (m: Material) =>
  `${shape("M11 6h18l8 10L20 36.500 3 16Z", m.mid, rim())}${shape("M11.800 7.800h8.200L13 16H5.800Z", m.light)}${shape("M20 7.800h8.200L34.200 16H27Z", m.light)}${shape("M20 7.800 27 16H13Z", m.hi)}${shape("M5.800 17.800h7.600L19 32.800Z", m.light)}${shape("M26.600 17.800h7.600L21 32.800Z", m.dark)}`;
const medal = (m: Material) =>
  `${laurel(m)}<circle cx="20" cy="19" r="13" fill="${m.mid}" ${rim()}/>${line("M8.600 23a11.800 11.800 0 0 0 22.800 0", m.dark, 2.4)}${line("M8.700 15A12 12 0 0 1 31.300 15", m.hi, 2.2)}<circle cx="20" cy="19" r="8.800" fill="${m.deep}"/>${shape(star(20, 19, 8), m.light)}${shape("M20 11v8l-7.600-2.500h5.300Z", m.hi)}`;
const crystal = (m: Material) =>
  `${wings(m)}${shape(star(20, 20, 17, 0.56), m.mid, rim())}${shape("M20 5.500V20L15 13.500Z M5.500 15.500 20 20l-8.500 3Z M11.500 31.500 20 20v7.500Z M34.500 15.500 20 20l5-6.500Z M28.500 31.500 20 20l8.500 3Z", m.light)}${shape("M20 5.500V20l5-6.500Z M5.500 15.500 20 20l-5-6.500Z", m.hi)}${shape("M11.500 31.500 20 20l-8.500 3Z M28.500 31.500 20 20v7.500Z", m.dark)}<circle cx="20" cy="20" r="4.600" fill="#ff8bdc" ${rim(1)}/><circle cx="18.600" cy="18.600" r="1.500" fill="#fff"/>`;

export const TIER_BODY: Record<CosmeticTier, string> = {
  common: button(MATERIAL.common),
  rare: nut(MATERIAL.rare),
  epic: gem(MATERIAL.epic),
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
