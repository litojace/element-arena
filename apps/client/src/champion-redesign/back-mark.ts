import { group } from "./kit";

/**
 * A mark of a champion's own on its back: Mossloth's snail, Wombolder's
 * fossil. Half hidden under a costume it reads as a mistake, so it is seen
 * whole or not at all: tests/visual/back-marks.spec.ts measures each by the
 * name it is given here.
 */
export type MarkName =
  | "snail"
  | "snowflake"
  | "heart"
  | "moon"
  | "fossil"
  | "constellation"
  | "crescent"
  | "mushroom"
  | "crystal"
  | "plates";

/** How far a mark moves from its usual place, or null where none is clear. */
type Shift = readonly [dx: number, dy: number] | null;

/** Each mark under the costumes that would cross it where it usually is. */
const UNDER: Partial<Record<MarkName, Readonly<Record<string, Shift>>>> = {
  snail: {
    "moonlit-tea": [5, -13],
    "astral-court": [2, 15],
    "sky-pirates": [2, 15],
    "hero-squad": null,
    "stars-stripes": [8, -2],
    "rainy-day": [2, -10],
    "sun-dynasty": [13, 2],
    "alma-mexicana": [-2, 21],
    // On the lid of the jar it carries.
    arirang: [-6, -19],
    "cozy-knit": [3, 17],
    goldmend: [-9, -1],
  },
  fossil: {
    wayfarer: null,
    "moonlit-tea": null,
    "astral-court": [0, 3],
    "sky-pirates": null,
    "hon-viet": [0, 8],
    "hero-squad": null,
    "starlight-idol": null,
    "sun-dynasty": null,
    // In the hub of the tire it carries.
    "grand-prix": [0, -5],
    bulldozer: null,
  },
  snowflake: {
    "astral-court": [0, 8],
    "cryo-unit": [0, 5],
    "hero-squad": [0, 4],
    "sky-pirates": [0, 3],
    "abyssal-expedition": [0, 9],
    "starlight-idol": [0, 4],
    "grand-prix": null,
    "sun-dynasty": null,
    "rainy-day": null,
    arirang: [0, 12],
  },
  moon: {
    "sky-pirates": [0, 10],
    "hon-viet": [0, 9],
    "stars-stripes": [0, 6],
    "starlight-idol": [0, 6],
    "grand-prix": [4, 11.5],
    "sun-dynasty": [0, 6],
    "alma-mexicana": [0, 6],
    goldmend: [-5, 3],
  },
  // The straps of an apron cross it, or a capelet's hem.
  constellation: { "mochi-maker": null, clover: null },
  heart: { "snow-globe": null },
  mushroom: {
    "hon-viet": [7, -3],
    "rainy-day": [9, 0],
    "world-shell": null,
  },
  crystal: { "hon-viet": null, "rainy-day": null, "world-shell": [0, -2] },
  // Under a coat or a pack only the last one's foot would peep out.
  plates: {
    "astral-court": null,
    "chili-pepper": null,
    "blue-flame": null,
    wayfarer: null,
    "abyssal-expedition": null,
    "nova-vanguard": null,
    "sky-pirates": null,
    "hon-viet": null,
    "stars-stripes": null,
    "rainy-day": null,
    "wa-no-kokoro": null,
    "hua-yun": null,
    "alma-mexicana": null,
    reactor: null,
    goldmend: null,
  },
};

const STAY: Shift = [0, 0];
/** How far the mark moves under the skin worn ("mossloth-hon-viet"). */
export function markShift(name: MarkName, skin: string | null): Shift {
  const costume = skin?.slice(skin.indexOf("-") + 1) ?? "",
    shifts = UNDER[name] ?? {};
  return costume in shifts ? shifts[costume] : STAY;
}

/** The mark as it is drawn under the skin worn. */
export function backMark(name: MarkName, art: string, skin: string | null) {
  const shift = markShift(name, skin);
  if (!shift) return "";
  const [dx, dy] = shift;
  const placed = dx || dy ? group(art, `translate(${dx} ${dy})`) : art;
  return `<g data-back-mark="${name}">${placed}</g>`;
}
