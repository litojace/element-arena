import { CHAMPION_OUTLINE } from "../../art-outline";
import {
  alongSpine,
  flat,
  line,
  ribbon,
  smooth,
  swelling,
  type Pt,
} from "../kit";
import { rail, type Spine } from "./materials";
import type { furOf } from "./base";
import type { Kit } from "./soft";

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
/** Where both run out on a bare back, coat into coat. */
const FADES: readonly (readonly Pt[])[] = [
  [
    [87.6, 154.6],
    [87.4, 151],
    [87.8, 147.8],
    [88.9, 144.8],
  ],
  [
    [121.5, 149.7],
    [117.5, 148],
    [115.2, 146.2],
    [113.4, 143.6],
  ],
];
/** Its soft shadow on the body and the leg behind it, thin at both ends. */
const SHADOW: Spine = [
  [86.6, 150, 0.3],
  [85.6, 156.6, 2],
  [89, 164, 2.6],
  [95.4, 169.6, 2],
  [104, 173, 0.3],
];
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

/** The root's outline over its top, on an open back. */
const ROUND: readonly Pt[] = [
  [109, 143.2],
  [100, 142.6],
  [92, 144.8],
];
/** Back along the top when clothes lie over the root: down in under their edge. */
const UNDER: readonly Pt[] = [
  ...INNER.slice(0, 4),
  [126.4, 150.8],
  [119, 151.8],
  [113.2, 156],
];

/** On an open back coat runs on into coat; `covered`, clothes lie over its root. */
export const tailBehind = (k: Kit, t: Tones, covered: boolean) => {
  const inner = covered ? UNDER : INNER,
    edge = open([...OUTER, ...inner]),
    top = open([inner.at(-1)!, ...(covered ? [] : ROUND), OUTER[0]!]),
    shape = `${edge}${top.replace(/^M[^A-Z]+/, "")}Z`;
  const coat = covered
    ? t.fur.mid
    : k.radial(
        "tailRoot",
        [99, 143, 20],
        [
          [0.62, t.fur.mid, 0],
          [1, t.fur.mid],
        ],
      );
  const shade = k.linear(
    "tail",
    [104, 150, 160, 166],
    [
      [0, t.fur.deep, 0],
      [0.4, t.fur.deep, 0.8],
      [0.75, t.fur.mid],
      [1, t.fur.coat],
    ],
  );
  return (
    flat(ribbon(SHADOW), t.p.dark, 0.26) +
    k.form(
      shape,
      coat,
      flat(shape, shade) +
        shaded(t.p.dark, [0.08, 0.96]) +
        line(rail(MIDDLE, -0.42, [0.3, 0.96]), "#ffffff", 3.7, 0.6),
      { outline: edge },
    ) +
    (covered
      ? ""
      : FADES.map((end) =>
          flat(swelling(end, CHAMPION_OUTLINE), t.fur.ink),
        ).join(""))
  );
};
/**
 * The root alone, in armor's own colors, for a costume whose tail goes on from
 * it another way: that tail is drawn over its open side, a plate over its top.
 */
export const armoredRoot = (k: Kit, iron: { fill: string; dark: string }) => {
  const shape = `${open([...OUTER.slice(0, 7), ...UNDER.slice(-3)])}Z`;
  return (
    flat(ribbon(SHADOW), iron.dark, 0.26) +
    k.form(
      shape,
      iron.fill,
      shaded(iron.dark, [0.08, 0.6]) +
        line(rail(MIDDLE, -0.42, [0.24, 0.6]), "#ffffff", 3, 0.28),
      { outline: open(OUTER.slice(0, 7)) },
    )
  );
};
