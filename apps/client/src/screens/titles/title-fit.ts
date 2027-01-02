import {
  titleTier,
  type TitleTier,
} from "../../../../../packages/shared/src/title-tier";
import { titleName } from "../../cosmetic-names";

/**
 * How wide a title is, in its own font size, so CSS alone can shrink a long
 * one to its box (`--em`, themes/poster/titles-page.css): two hundred rows are
 * never laid out to be measured. Measured once a title on a canvas, in the
 * letters themes/poster/titles.css gives its tier.
 */
interface Letters {
  /** Its own font, before the game's. */
  family?: string;
  /** Against the title's font size. */
  size: number;
  spacing: number;
  /** Written as its words are, not in capitals. */
  asWritten?: boolean;
}
const LETTERS: Record<TitleTier, Letters> = {
  common: { size: 1, spacing: 0.03 },
  rare: { size: 1, spacing: 0.03 },
  epic: { family: "Title Epic", size: 1, spacing: 0.03 },
  legendary: { family: "Title Legendary", size: 1.1, spacing: 0 },
  mythic: { family: "Title Mythic", size: 1.08, spacing: 0, asWritten: true },
};
/** An icon at both ends, with its air (`--badge`, `--air`). */
const ICONS = 4.6;
/** Room for the dark edge, and for rounding. */
const SPARE = 0.4;
/** A letter's width where there is no canvas to ask (unit tests). */
const ROUGH_LETTER = 0.72;
const PX = 100;

let pen: CanvasRenderingContext2D | null | undefined, body: string;
function letterPen() {
  if (pen === undefined) {
    pen =
      typeof document === "undefined"
        ? null
        : (document.createElement?.("canvas").getContext?.("2d") ?? null);
    if (pen)
      body = getComputedStyle(document.documentElement).getPropertyValue(
        "--font-body",
      );
  }
  return pen;
}

const known = new Map<string, number>();
/** `icons`: it is worn with an icon at both ends. */
export function titleEms(title: string, icons: boolean) {
  const { family, size, spacing, asWritten } = LETTERS[titleTier(title)],
    name = titleName(title),
    words = asWritten ? name : name.toUpperCase(),
    ends = SPARE + (icons ? ICONS : 0);
  let ems = known.get(title);
  if (ems === undefined) {
    const ink = letterPen();
    let sure = true;
    if (ink) {
      ink.font = `800 ${PX}px ${family ? `"${family}", ` : ""}${body}`;
      // Before its font has come, the canvas measures another: not kept.
      sure = !family || document.fonts.check(`12px "${family}"`, words);
    }
    ems =
      size *
      ((ink ? ink.measureText(words).width / PX : words.length * ROUGH_LETTER) +
        words.length * spacing);
    if (sure) known.set(title, ems);
  }
  return ems + ends;
}
