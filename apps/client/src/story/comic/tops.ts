/**
 * The tops somebody is up `on` (ComicActor.on), in one list: of what is
 * painted in a backdrop (Floor.things, backdrops/backdrop.ts) and of what is
 * a picture of its own (PROP_TOPS). The shadow up there ends at the top's
 * back edge (figure-shade.ts), and every sole is on it (comic-feet.ts;
 * owner, 1 Jan: feet at a rock's back edge seemed to hover).
 */
import type { Floor, Surface } from "./backdrops/backdrop";
import type { ComicProp, PanelSpot } from "./comic-types";

/** A prop's top, by its picture: the name it is `on` by, and how far down the
 *  picture its back edge and its front edge are, 0 to 1. */
const PROP_TOPS: Readonly<Record<string, { what: string } & Surface>> = {
  "sandstorm-rock": { what: "the rock", back: 0.072, front: 0.228 },
  "heights-log": { what: "its log", back: 0.09, front: 0.27 },
};

/** That top as the prop stands in a panel, in percent of the panel. */
function placed({ back, front }: Surface, spot: PanelSpot): Surface {
  const at = (down: number) => spot.bottom + spot.height * (1 - down);
  return { back: at(back), front: at(front) };
}

/** The tops of that name in a panel: a stair has one a tread. */
export function topsOf(
  on: string | undefined,
  floor: Floor | undefined,
  props: readonly ComicProp[] = [],
): Surface[] {
  if (!on) return [];
  return [
    ...(floor?.things ?? [])
      .filter((t) => t.what === on)
      .flatMap((t) => t.tops ?? []),
    ...props.flatMap(({ picture, spot }) => {
      const top = PROP_TOPS[picture];
      return top?.what === on ? [placed(top, spot)] : [];
    }),
  ];
}

/** The one of them whose feet are there: the lowest that isn't all under them. */
export const topUnder = (tops: readonly Surface[], feet: number) =>
  [...tops].sort((a, b) => a.back - b.back).find((t) => t.back > feet) ??
  tops.at(-1);
