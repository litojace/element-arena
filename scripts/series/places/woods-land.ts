/** The places along their road, each painted once. */
import { paintBrookside } from "./brookside";
import { paintFarBank } from "./far-bank";
import type { Land } from "./land";
import { paintPastTheBend, paintPineBend } from "./pine-bend";

const PLACES = {
  bend: paintPineBend,
  pastTheBend: paintPastTheBend,
  brookside: paintBrookside,
  farBank: paintFarBank,
} as const satisfies Record<string, () => Land>;
export type Place = keyof typeof PLACES;

/** The color of the sky at the very top of the hills' picture. */
function topOf({ canvas }: Land["far"]) {
  const [r, g, b] = canvas
    .getContext("2d")!
    .getImageData(canvas.width >> 1, 1, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}
const kept = new Map<Place, Land & { skyAbove: string }>();
export function picturesOf(place: Place) {
  let pictures = kept.get(place);
  if (!pictures) {
    const land = PLACES[place]();
    kept.set(place, (pictures = { ...land, skyAbove: topOf(land.far) }));
  }
  return pictures;
}
