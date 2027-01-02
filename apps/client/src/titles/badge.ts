import { titleTier } from "../../../../packages/shared/src/title-tier";
import { TIER_BODY } from "./badge-bodies";
import { titleDesign } from "./designs";
import { ICON_HEIGHT, ICON_TOP, type IconBox } from "./pen";

/** A tier's own icon fills the whole box. */
const WHOLE: IconBox = [-1, ICON_HEIGHT];
/** What stands at a title's two ends: its own icon, its tier's until it has
 *  one, or nothing (Common, Rare and Epic). */
function titleIcon(title: string) {
  const design = titleDesign(title);
  if (design) return design;
  const icon = TIER_BODY[titleTier(title)];
  return icon ? { icon, box: WHOLE } : undefined;
}
/** A title's icon as an SVG, or none. */
export function titleBadgeSvg(title: string) {
  const design = titleIcon(title);
  return (
    design &&
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${design.box[0]} ${ICON_TOP} ${design.box[1]} ${ICON_HEIGHT}">${design.icon}</svg>`
  );
}
/** Its width in heights. */
export const titleBadgeRatio = (title: string) =>
  (titleIcon(title)?.box[1] ?? 0) / ICON_HEIGHT;

/** The same few pictures again and again: encoded once each. */
const addresses = new Map<string, string>();
/**
 * It is shown as a picture, not as drawn markup: one element and one decoded
 * image however many titles show, and a fighter's plate, which moves every
 * frame, has nothing inside it to restyle.
 */
export function titleBadgeSrc(title: string) {
  const svg = titleBadgeSvg(title);
  if (!svg) return undefined;
  let src = addresses.get(svg);
  if (!src) {
    src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    addresses.set(svg, src);
  }
  return src;
}
