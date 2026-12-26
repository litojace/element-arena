/**
 * After a pick, a list never stops with the picked tile's heading cut by the
 * list's top edge: it moves on until the heading reads whole, with air above
 * it (a Vietnamese heading's marks are the first thing the edge cuts).
 */
import { reducedMotion } from "../reduced-motion";

/** The air above the heading, in px. */
const AIR = 8;
type Span = { top: number; bottom: number };

/** How far to move the list, in px; 0: the heading is whole already, or it
 *  can't be without pushing the picked tile past the list's bottom edge. */
export function headingShift(list: Span, heading: Span, tile: Span) {
  const shift = heading.top - AIR - list.top;
  return shift < 0 && tile.bottom - shift <= list.bottom ? shift : 0;
}

/** Moves `list` so that the heading over `tile`'s grid reads whole. */
export function showHeading(list?: Element | null, tile?: Element | null) {
  let heading = tile?.closest(".fit-grid")?.previousElementSibling;
  while (heading && !heading.matches(".fit-section"))
    heading = heading.previousElementSibling;
  if (!list || !tile || !heading) return;
  const [at, head, pick] = [list, heading, tile].map((e) =>
    e.getBoundingClientRect(),
  );
  const top = headingShift(at, head, pick);
  if (top)
    list.scrollBy({ top, behavior: reducedMotion() ? "instant" : "smooth" });
}
