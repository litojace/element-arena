import { titleName } from "../../cosmetic-names";
import { titleTierRank } from "../../../../../packages/shared/src/title-tier";

/**
 * How wide a title is, in its own font size, so CSS alone can shrink a long
 * one to its box (`--em`, themes/poster/titles-page.css): two hundred rows are
 * never laid out to be measured. Measured once a title on a canvas, in the
 * lettering themes/poster/plaza.css gives `.title-tag`.
 */
const LETTER_SPACING = 0.06;
/** What stands at both ends from Legendary up, with its gaps. */
const ENDS = 2.8;
/** Room for the outline a title has on a scene, and for rounding. */
const SPARE = 0.5;
/** A letter's width where there is no canvas to ask (unit tests). */
const ROUGH_LETTER = 0.72;
const PX = 100;

let pen: CanvasRenderingContext2D | null | undefined;
function letterPen() {
  if (pen === undefined) {
    pen =
      typeof document === "undefined"
        ? null
        : (document.createElement?.("canvas").getContext?.("2d") ?? null);
    if (pen) {
      const family = getComputedStyle(
        document.documentElement,
      ).getPropertyValue("--font-body");
      pen.font = `800 ${PX}px ${family}`;
    }
  }
  return pen;
}

const known = new Map<string, number>();
export function titleEms(title: string) {
  let ems = known.get(title);
  if (ems === undefined) {
    const words = titleName(title).toUpperCase(),
      ink = letterPen();
    ems =
      (ink ? ink.measureText(words).width / PX : words.length * ROUGH_LETTER) +
      words.length * LETTER_SPACING +
      (titleTierRank(title) >= 3 ? ENDS : 0) +
      SPARE;
    known.set(title, ems);
  }
  return ems;
}
