import type { CommonMarks } from "../../skins/common-marks";
import { dot, line } from "../kit";
import type { RedesignView } from "../registry";

/**
 * The stone a skin makes Terradon of, drawn in its own coat: the grain of
 * granite, or the beds of sandstone. The marks lie on the head and the shell,
 * inside their outlines and clear of the eyes and the mouth.
 */
interface StoneTones {
  dark: string;
  light: string;
}
type Speck = readonly [x: number, y: number, r: number];
/** A place's dark specks, and its light ones. */
type Grain = readonly [dark: readonly Speck[], light: readonly Speck[]];
type Place = "head" | "shell";

const GRAIN: Record<Place, Record<RedesignView, Grain>> = {
  head: {
    down: [
      [
        [88, 62, 1.9],
        [109, 67, 2.2],
        [124, 66, 1.6],
        [72, 72, 1.7],
        [98, 78, 1.8],
        [134, 80, 1.8],
        [62, 88, 1.5],
      ],
      [
        [99, 63, 1.7],
        [118, 60, 1.4],
        [80, 66, 1.4],
        [105, 85, 1.5],
        [128, 73, 1.4],
        [66, 80, 1.4],
        [138, 91, 1.3],
      ],
    ],
    left: [
      [
        [92, 60, 1.9],
        [112, 66, 2.2],
        [100, 76, 1.7],
        [124, 78, 1.9],
        [109, 88, 1.9],
        [128, 96, 1.8],
        [118, 109, 1.7],
        [66, 82, 1.5],
      ],
      [
        [102, 65, 1.6],
        [82, 64, 1.4],
        [117, 75, 1.5],
        [130, 87, 1.5],
        [116, 98, 1.6],
        [101, 86, 1.4],
        [127, 106, 1.4],
      ],
    ],
    up: [
      [
        [100, 60, 1.9],
        [70, 76, 2],
        [106, 82, 1.9],
        [130, 72, 2],
        [128, 94, 2.1],
        [64, 92, 1.8],
        [112, 64, 1.7],
      ],
      [
        [88, 63, 1.6],
        [122, 67, 1.5],
        [76, 86, 1.7],
        [133, 84, 1.6],
        [70, 98, 1.5],
        [96, 78, 1.4],
        [120, 90, 1.5],
      ],
    ],
  },
  shell: {
    down: [[], []],
    left: [
      [
        [138, 128, 1.7],
        [156, 138, 1.7],
        [140, 150, 1.7],
      ],
      [
        [134, 136, 1.7],
        [148, 126, 1.5],
        [160, 126, 1.6],
        [147, 154, 1.6],
      ],
    ],
    up: [
      [
        [92, 118, 1.9],
        [76, 126, 2],
        [126, 124, 1.9],
        [108, 130, 1.8],
        [86, 148, 1.8],
        [120, 150, 2],
      ],
      [
        [104, 116, 1.8],
        [70, 118, 1.7],
        [131, 116, 1.7],
        [94, 128, 1.8],
        [74, 136, 1.7],
        [127, 134, 1.7],
        [92, 154, 1.7],
        [111, 146, 1.7],
      ],
    ],
  },
};

/** Beds of stone, each a gentle wave: [path, width, light or dark]. */
type Bed = readonly [d: string, width: number, tone: keyof StoneTones];
const BEDS: Record<Place, Record<RedesignView, readonly Bed[]>> = {
  head: {
    down: [
      ["M60 66Q80 58 100 63Q120 68 142 61", 4.6, "dark"],
      ["M56 73Q78 66 100 70.5Q122 75 146 68", 2.6, "light"],
    ],
    left: [
      ["M60 67Q84 57 104 63Q122 68 142 62", 4.6, "dark"],
      ["M54 74Q82 65 104 71Q122 76 144 70", 2.6, "light"],
      // They come out from behind the eye.
      ["M84 95Q92 84 114 84Q130 84 144 88", 4.6, "dark"],
      ["M84 97Q100 92 116 93Q130 94 144 97", 2.6, "light"],
    ],
    up: [
      ["M60 66Q80 58 100 63Q120 68 142 61", 4.6, "dark"],
      ["M56 74Q78 67 100 71.5Q122 76 146 69", 2.6, "light"],
      ["M52 86Q78 79 100 84Q122 89 148 82", 5.4, "dark"],
      ["M52 95Q78 88 100 92.5Q122 97 148 91", 2.6, "light"],
    ],
  },
  shell: {
    down: [],
    left: [
      ["M120 128Q136 122 150 127Q160 131 170 127", 3.4, "light"],
      ["M118 139Q136 133 150 138Q160 142 172 138", 3.6, "dark"],
      ["M118 149Q136 143 150 148Q160 152 170 148", 3, "light"],
    ],
    up: [
      ["M52 118Q78 110 100 115.5Q122 121 148 113", 3.6, "light"],
      ["M50 128Q78 120 100 125.5Q122 131 150 123", 4.2, "dark"],
      ["M50 138Q78 130 100 135.5Q122 141 150 133", 3.4, "light"],
      ["M50 148Q78 140 100 145.5Q122 151 150 143", 4.2, "dark"],
    ],
  },
};

/** The marks of its stone in one place; "" for the champion's own hide. */
export function stoneMarks(
  stone: CommonMarks["stone"],
  place: Place,
  dir: RedesignView,
  tones: StoneTones,
) {
  if (stone === "speckled") {
    const [dark, light] = GRAIN[place][dir];
    const specks = (spots: readonly Speck[], color: string, opacity: number) =>
      spots.map(([x, y, r]) => dot(x, y, r, r * 0.84, color, opacity)).join("");
    return specks(dark, tones.dark, 0.6) + specks(light, tones.light, 0.85);
  }
  if (stone === "layered")
    return BEDS[place][dir]
      .map(([d, width, tone]) => line(d, tones[tone], width, 0.5))
      .join("");
  return "";
}
