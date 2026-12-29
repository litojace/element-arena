/** The two shots that are not in the kitchen, moving. */
import type { FontUrls } from "../../../engine/fonts";
import { openCard } from "../shots/outside-kitchen";
import { openArrival } from "../shots/arrival";

/** A picture for each second of the shot. */
export type Moving = (t: number) => HTMLCanvasElement;
export const OUTSIDE: Readonly<
  Record<number, (fonts: FontUrls) => Promise<Moving>>
> = {
  2: openCard,
  async 3(fonts) {
    const { picture } = await openArrival(fonts);
    return picture;
  },
};
