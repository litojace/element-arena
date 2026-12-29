/** Shot 43b, between two scenes: the empty street, later. The bakery has one
 *  hiccup: the flour had only one way out. */
import type { FontUrls } from "../../../engine/fonts";
import { loadFonts } from "../../../engine/fonts";
import { createHiccup, flourLight } from "../bakery/hiccup";
import { createStreet, LATER, type StreetView } from "../bakery/street";

/** The roof and its chimney; the closed door small below, over what an app
 *  writes. */
const ROOF: StreetView = { x: 270, y: 646, zoom: 2.02 };
/** When it comes, in seconds of the shot. */
export const HICCUPS_AT = 0.5;
/** The lamp by the door feels it: a hair, and it comes to rest. */
const lampAt = (age: number) =>
  age <= 0 ? 0 : 0.07 * Math.exp(-age * 1.6) * Math.sin(age * 9);

export async function openHiccup(fonts: FontUrls) {
  await loadFonts(fonts);
  const street = await createStreet(),
    puff = createHiccup();
  return (t: number) => {
    const age = t - HICCUPS_AT;
    return street.picture({
      ...{ view: ROOF, doorOpen: 0, hour: LATER, lampTurned: lampAt(age) },
      stand: (c) => puff(c, age),
      lights: [flourLight(age)],
    });
  };
}
