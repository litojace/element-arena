import { titleTier } from "../../../packages/shared/src/title-tier";
import { TIER_BODY } from "./title-badge-bodies";
import { titleDesign } from "./title-designs";

/** A title's icon as an SVG: its own, or its tier's. */
export const titleBadgeSvg = (title: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${titleDesign(title)?.icon ?? TIER_BODY[titleTier(title)]}</svg>`;

/** The same few pictures again and again: encoded once each. */
const addresses = new Map<string, string>();
/**
 * It is shown as a picture, not as drawn markup: one element and one decoded
 * image however many titles show, and a fighter's plate, which moves every
 * frame, has nothing inside it to restyle.
 */
export function titleBadgeSrc(title: string) {
  const svg = titleBadgeSvg(title);
  let src = addresses.get(svg);
  if (!src) {
    src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    addresses.set(svg, src);
  }
  return src;
}
