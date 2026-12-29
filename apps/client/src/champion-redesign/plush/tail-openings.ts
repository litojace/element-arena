import { mixHex } from "../../champion-markings";
import { inTheAir, line, smooth, type Pt } from "../kit";

/**
 * Where a tail comes out of a costume, seen from behind: an opening in the
 * cloth with a soft band round it in the costume's own trim, so that fur never
 * melts into cloth.
 */

/** Looks with no cloth where the tail grows: fur runs on into fur. */
export const BARE: Readonly<Record<string, readonly string[]>> = {
  voltkit: [
    "birthstone",
    "midnight",
    "peach-fizz",
    "mint-static",
    "wayfarer",
    "goldmend",
  ],
  pyranda: [
    "birthstone",
    "snowy",
    "cinnamon",
    "plum",
    "wayfarer",
    "chestnut-grove",
  ],
  coilemur: ["birthstone", "sifaka", "copper-wire", "blackout", "wayfarer"],
  auralynx: [
    "birthstone",
    "snowshoe",
    "desert",
    "twilight",
    "wayfarer",
    "wa-no-kokoro",
  ],
  cindrake: ["birthstone", "ashen", "coral", "lime-flame"],
  tidefin: ["birthstone", "bubblegum", "abyss", "sandbar", "wayfarer"],
};
/** What `openingOf` says of those: not a color. */
export const UNDER_CLOTH = "under-cloth";
/** The trim of the opening a costume has for the tail, or null on a bare back. */
export const openingOf = (
  champion: string,
  skin: string | null,
  accent: string,
) => {
  const look = skin?.replace(`${champion}-`, "");
  if (!look || BARE[champion]?.includes(look)) return null;
  return UNDER_CLOTH;
};

/** A soft band along an opening's edge, its shade on the tail under it. */
export const openingBand = (
  edge: readonly Pt[],
  trim: string,
  { dark, ink }: { dark: string; ink: string },
  scale = 1,
) => {
  const open = (points: readonly Pt[]) => smooth(points, false);
  const under = edge
      .slice(1, -1)
      .map(([x, y]) => [x, y + 3.6 * scale] as const),
    lit = edge.slice(2, -2).map(([x, y]) => [x, y - 0.5 * scale] as const);
  // The costume's, not the tail's: a skin's print on the tail leaves it alone.
  return inTheAir(
    line(open(under), dark, 4 * scale, 0.3) +
      line(open(edge), ink, 5.6 * scale) +
      line(open(edge), trim, 2.9 * scale) +
      line(open(lit), mixHex(trim, "#ffffff", 0.5), 0.8 * scale, 0.7),
  );
};
/** The edge of a round opening: an arc about `middle`, bulging toward `away`. */
export const roundEdge = (
  [x, y]: Pt,
  [across, deep]: readonly [number, number],
  away: number,
): Pt[] =>
  Array.from({ length: 7 }, (_, i): Pt => {
    const turn = ((i - 3) / 3) * 1.75,
      [out, side] = [Math.cos(turn) * deep, Math.sin(turn) * across];
    return [
      x + Math.cos(away) * out - Math.sin(away) * side,
      y + Math.sin(away) * out + Math.cos(away) * side,
    ];
  });
