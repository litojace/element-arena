import { mixHex } from "../../champion-markings";
import { alongSpine, flat, line, ribbon, smooth, type Pt } from "../kit";
import { rail, type Spine } from "./materials";
import type { furOf } from "./base";
import type { Kit } from "./soft";
import { grownBehind, roundedBehind } from "./tail-behind";

/**
 * Cindrake's tail from behind. It starts in the middle of the lower back,
 * comes down toward the camera and sweeps round to its side in one curve, so
 * no end of it is ever seen (the owner, 28 Dec: it was not in the middle).
 */

/** Its middle, for the light along it. */
export const MIDDLE: Spine = [
  [100, 149, 10],
  [102, 158, 12],
  [115, 163.2, 12],
  [137, 163.4, 12],
  [153, 160, 11.5],
  [168, 149, 9],
  [172, 137, 5.6],
];
/** On a bare back: out sideways from just under the last plate, over its feet. */
export const CINDRAKE_TAIL_BEHIND: Spine = [
  [100, 160.4, 5.2],
  [112, 161.6, 6.6],
  [126, 161, 8.6],
  [140, 158.4, 10.4],
  [153.6, 155.4, 11],
  [165.4, 148.6, 9.2],
  [171, 141, 6.8],
  // Its tip lies under the flame.
  [172.4, 134, 4.6],
];
/** Its outline from beside the last plate, round the bottom and out to the flame... */
const OUTER: readonly Pt[] = [
  [87.4, 151],
  [88, 157.4],
  [91.4, 163.8],
  [97.6, 169],
  [107, 173],
  [118.9, 175.4],
  [138, 175.3],
  [157.8, 170.4],
  [175, 154.7],
  [177.3, 138.8],
];
/** ...and back along the top to the other side of that plate. */
const INNER: readonly Pt[] = [
  [166.7, 135.2],
  [161, 143.3],
  [148, 149.6],
  [135.7, 151.5],
  [125, 150.8],
  [117.5, 148],
];
/** Its soft shadow on the body and the leg behind it, thin at both ends. */
const SHADOW: Spine = [
  [86.6, 150, 0.3],
  [85.6, 156.6, 2],
  [89, 164, 2.6],
  [95.4, 169.6, 2],
  [104, 173, 0.3],
];
/** The arched hem of the opening it comes out of, over its root. */
const ARCH: readonly Pt[] = [
  [86.8, 156.5],
  [87.2, 149.6],
  [92, 144.2],
  [100, 142.2],
  [109, 142.6],
  [116.4, 145.8],
  [122, 151],
];

/**
 * How a costume meets the tail: a hem it comes out from under, or an opening
 * in the cloth with the costume's own trim (its horns' color by default).
 */
type Exit = { hem: number } | { trim: string };
const EXITS: Readonly<Record<string, Exit>> = {
  "astral-court": { hem: 151.2 },
  "abyssal-expedition": { trim: "#e0953f" },
  "alma-mexicana": { trim: "#22c7b8" },
  arirang: { trim: "#e9bf4c" },
  "blue-flame": { trim: "#f2f6ff" },
  goldmend: { trim: "#dda935" },
  "grand-prix": { trim: "#f7efe0" },
  "hero-squad": { trim: "#ffa52a" },
  "hon-viet": { trim: "#a92a3e" },
  "hua-yun": { trim: "#d8342a" },
  "moonlit-tea": { trim: "#f2a9c4" },
  "neon-campus": { trim: "#dbe3ec" },
  "nova-vanguard": { trim: "#dd7a34" },
  "rainy-day": { trim: "#ef6a58" },
  "sky-pirates": { trim: "#c8963e" },
  "starlight-idol": { trim: "#f2c14e" },
  "stars-stripes": { trim: "#ffb02e" },
  "sun-dynasty": { trim: "#2fb5b0" },
  "volcano-forge": { trim: "#ff9a3c" },
  "wa-no-kokoro": { trim: "#e8eefc" },
  wayfarer: { trim: "#e3c48c" },
};
const BARE: ReadonlySet<string> = new Set([
  "birthstone",
  "ashen",
  "coral",
  "lime-flame",
]);

interface Tones {
  p: { dark: string; accent: string };
  fur: ReturnType<typeof furOf>;
}
const open = (points: readonly Pt[]) => smooth(points, false);

/** The shade along its lower side, thin where it starts. */
const shaded = (dark: string, reach: [number, number]) =>
  flat(
    ribbon(
      alongSpine(MIDDLE, 9, reach).map(({ x, y, half, dx, dy }, i) => [
        x - dy * half * 0.78,
        y + dx * half * 0.78,
        3.4 * Math.min(1, 0.1 + i / 3),
      ]),
    ),
    dark,
    0.34,
  );

export const tailBehind = (k: Kit, t: Tones, skin: string | null) => {
  const look = skin?.replace("cindrake-", "") ?? "",
    bare = !look || BARE.has(look),
    exit = bare ? null : (EXITS[look] ?? { trim: t.p.accent }),
    hem = exit && "hem" in exit ? exit.hem : null;
  const outer: readonly Pt[] =
      hem === null
        ? OUTER
        : [[87.6, hem], ...OUTER.filter(([, y]) => y > hem + 2 || y < 145)],
    inner: readonly Pt[] =
      hem === null ? INNER : [...INNER.slice(0, -2), [120, hem]];
  const edge = open([...outer, ...inner]);
  // The root's top: through cloth it fills the arch, under a hem it stops there.
  const top =
    hem === null
      ? open([inner.at(-1)!, [109, 143.2], [100, 142.6], [92, 144.8], outer[0]])
      : `M${inner.at(-1)!.join(" ")}Q104 ${hem + 1.6} 87.6 ${hem}`;
  const shape = `${edge}${top.replace(/^M[^A-Z]+/, "")}Z`;
  const shadeFrom = (x: number, y: number) =>
    k.linear(
      "tail",
      [x, y, 160, 166],
      [
        [0, t.fur.deep, 0],
        [0.4, t.fur.deep, 0.8],
        [0.75, t.fur.mid],
        [1, t.fur.coat],
      ],
    );
  if (bare)
    return grownBehind(
      k,
      CINDRAKE_TAIL_BEHIND,
      { fur: t.fur.mid, ink: t.fur.ink, dark: t.p.dark },
      (own) =>
        flat(own, shadeFrom(107, 162)) +
        roundedBehind(CINDRAKE_TAIL_BEHIND, 11, t.p.dark),
      9,
    );
  return (
    flat(ribbon(SHADOW), t.p.dark, 0.26) +
    k.form(
      shape,
      t.fur.mid,
      flat(shape, shadeFrom(104, 150)) +
        shaded(t.p.dark, [0.08, 0.96]) +
        line(rail(MIDDLE, -0.42, [0.3, 0.96]), "#ffffff", 3.7, 0.6),
      { outline: hem === null ? edge : shape },
    ) +
    (exit && "trim" in exit ? arch(exit.trim, t.p.dark, t.fur.ink) : "")
  );
};
/** A soft band round the opening, its shade on the tail under it. */
const arch = (trim: string, dark: string, ink: string) => {
  const under = ARCH.slice(1, -1).map(([x, y]) => [x, y + 3.6] as const),
    lit = ARCH.slice(2, -2).map(([x, y]) => [x, y - 0.5] as const);
  return (
    line(open(under), dark, 4, 0.3) +
    line(open(ARCH), ink, 5.6) +
    line(open(ARCH), trim, 2.9) +
    line(open(lit), mixHex(trim, "#ffffff", 0.5), 0.8, 0.7)
  );
};
/**
 * The root alone, in armor's own colors, for a costume whose tail goes on from
 * it another way: that tail is drawn over its open side.
 */
export const armoredRoot = (
  k: Kit,
  iron: { fill: string; dark: string; ink: string; trim: string },
) => {
  const shape = `${open([...OUTER.slice(0, 7), ...INNER.slice(-3), [109, 143.2], [100, 142.6], [92, 144.8]])}Z`;
  return (
    flat(ribbon(SHADOW), iron.dark, 0.26) +
    k.form(
      shape,
      iron.fill,
      shaded(iron.dark, [0.08, 0.6]) +
        line(rail(MIDDLE, -0.42, [0.24, 0.6]), "#ffffff", 3, 0.28),
      { outline: open(OUTER.slice(0, 7)) },
    ) +
    arch(iron.trim, iron.dark, iron.ink)
  );
};
