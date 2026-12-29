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
  tidefin: ["birthstone", "bubblegum", "abyss", "sandbar", "koi-pond"],
};
/** The band's color, by champion and look; the palette's accent for the rest. */
export const TRIMS: Readonly<Record<string, Readonly<Record<string, string>>>> =
  {
    voltkit: {
      "moonlit-tea": "#f2a9c4",
      "astral-court": "#f3e3b0",
      "abyssal-expedition": "#e8c23c",
      "nova-vanguard": "#ff9a3c",
      "sky-pirates": "#e0a93a",
      "hon-viet": "#e03b2e",
      "hero-squad": "#f2c14e",
      "neon-campus": "#ff4fb0",
      "stars-stripes": "#3f6fe0",
      "starlight-idol": "#f0e8e8",
      "rainy-day": "#3f78c0",
      "grand-prix": "#ffd23e",
      "sun-dynasty": "#f0b43c",
      "wa-no-kokoro": "#f2c53a",
      arirang: "#f2c430",
      "hua-yun": "#f0b840",
      "alma-mexicana": "#e04a4a",
      snowcap: "#eaf5ff",
      "kite-runner": "#e03a3a",
      "neon-arcade": "#ff4fd8",
      "arc-unit": "#f0ede0",
      goldmend: "#dda935",
    },
    pyranda: {
      "moonlit-tea": "#f2a9c4",
      "astral-court": "#f3e3b0",
      "nova-vanguard": "#7fe0d0",
      "sky-pirates": "#f0a92e",
      "sun-dynasty": "#f0b43c",
      "hua-yun": "#f0b840",
      "harvest-moon": "#ff8a2c",
      goldmend: "#dda935",
    },
    coilemur: {
      "moonlit-tea": "#f2a9c4",
      "astral-court": "#f3e3b0",
      "abyssal-expedition": "#f2cf3e",
      "nova-vanguard": "#ff7a3c",
      "sky-pirates": "#c8963e",
      "hon-viet": "#c23a4a",
      "hero-squad": "#f08a3a",
      "neon-campus": "#3f62b0",
      "stars-stripes": "#4f9be8",
      "starlight-idol": "#5fe8ff",
      "rainy-day": "#fff0d8",
      "grand-prix": "#f7efe0",
      "sun-dynasty": "#2fb5b0",
      "wa-no-kokoro": "#e0a93a",
      arirang: "#e04a4a",
      "hua-yun": "#e0402e",
      "alma-mexicana": "#e0304a",
      firecracker: "#e0402e",
      "frost-fuse": "#f2f8ff",
      "tesla-coil": "#9a6238",
      goldmend: "#dda935",
    },
    auralynx: {
      "moonlit-tea": "#f2a9c4",
      "astral-court": "#f3e3b0",
      "abyssal-expedition": "#f0f4ff",
      "nova-vanguard": "#b9a4ff",
      "sky-pirates": "#e0a93a",
      "hon-viet": "#f0b840",
      "hero-squad": "#ff9acb",
      "neon-campus": "#f2c14e",
      "stars-stripes": "#f2b83a",
      "starlight-idol": "#ffe27a",
      "rainy-day": "#d9c8ff",
      "grand-prix": "#8a5ae0",
      "sun-dynasty": "#2f62d0",
      arirang: "#d8d4e0",
      "hua-yun": "#565566",
      "alma-mexicana": "#f0b83a",
      "cherry-blossom": "#fff0f4",
      goldmend: "#dda935",
    },
    tidefin: {
      "moonlit-tea": "#f2a9c4",
      "nova-vanguard": "#5ff0ff",
      "sky-pirates": "#e0a93a",
      "hero-squad": "#ff9a7a",
      "stars-stripes": "#22c7c8",
      "wa-no-kokoro": "#f4efe4",
      arirang: "#e8e8ee",
      "hua-yun": "#e04a3a",
      goldmend: "#dda935",
    },
  };

/** Looks whose cloth lies over the root: it is drawn whole, with no opening. */
const COVERED: Readonly<Record<string, readonly string[]>> = {
  voltkit: ["rainy-day"],
  pyranda: ["rainy-day"],
  coilemur: ["hon-viet"],
  auralynx: ["hon-viet"],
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
  if (COVERED[champion]?.includes(look)) return UNDER_CLOTH;
  return TRIMS[champion]?.[look] ?? accent;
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
