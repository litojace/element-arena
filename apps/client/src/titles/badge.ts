import { titleTier } from "../../../../packages/shared/src/title-tier";
import { TIER_BODY } from "./badge-bodies";
import { titleDesign } from "./designs";

/** What stands at a title's two ends: its own icon, its tier's until it has
 *  one, or nothing (Common, Rare and Epic). */
const titleIcon = (title: string) =>
  titleDesign(title)?.icon ?? TIER_BODY[titleTier(title)];
/** A title's icon as an SVG, or none. */
export function titleBadgeSvg(title: string) {
  const icon = titleIcon(title);
  return (
    icon &&
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${icon}</svg>`
  );
}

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
