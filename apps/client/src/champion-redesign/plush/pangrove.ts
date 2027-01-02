import { smiling } from "../../art/mouths";
import { mark } from "../../art/marks";
import { mixHex } from "../../champion-markings";
import {
  alongSpine,
  definitions,
  dot,
  flat,
  line,
  onItsSide,
  path,
  type SpinePoint,
} from "../kit";
import { tailOf } from "../limbs";
import { leaf } from "../plants";
import type { Redesign, RedesignView } from "../registry";
import { bodyOf, furOf, glossyNose, headFrom, HEADS } from "./base";
import type { Spine } from "./materials";
import { blush, type Kit } from "./soft";
import { ownArms } from "./own-arms";
import {
  drawnBehind,
  staysFrom,
  type TailBehind,
  middleOf,
} from "./tail-behind";
import { ARM_POSES } from "./arm-poses";
import { HANGING } from "./limb-motion";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { RAISED_NAILS, raisedArms } from "./raised-arm";
import { roundClaws } from "./arm-rest";

/**
 * Pangrove, polished: the pangolin whose coat is living leaves. They lie in
 * rows like roof tiles, and one of them has already turned gold.
 */
const BLUSH = "#ff9a8c";
const PINK = "#ffb0c4";
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = (p: Redesign["palette"]) => ({
  p,
  fur: furOf(p, 0.36),
  belly: mixHex(p.light, "#ffffff", 0.2),
  /** Leaves in the light, in the middle, and in the shade. */
  leaves: [
    mixHex(p.mid, mixHex(p.glow, "#ffffff", 0.2), 0.34),
    mixHex(p.accent, p.mid, 0.55),
    p.accent,
  ] as const,
  under: mixHex(p.accent, p.dark, 0.5),
  rib: mixHex(p.light, p.mid, 0.2),
  gold: p.glow,
});

// --------------------------------------------------------------------- Leaves
/** One leaf scale: where it lies, how it turns, which color it has. */
type Scale = readonly [x: number, y: number, turn: number, fill: string];
const scale = (
  t: Tones,
  [w, h]: readonly [number, number],
  [x, y, turn, fill]: Scale,
) => {
  const at = (u: number, v: number) =>
      `${(x + u * w).toFixed(1)} ${(y + v * h).toFixed(1)}`,
    edge = `M${at(0, -1)}Q${at(0.95, -0.7)} ${at(0.92, 0)}Q${at(0.74, 0.66)} ${at(0, 1)}Q${at(-0.74, 0.66)} ${at(-0.92, 0)}Q${at(-0.95, -0.7)} ${at(0, -1)}Z`;
  const drawn =
    flat(edge, fill) +
    line(`M${at(0, -0.2)}L${at(0, 0.66)}`, t.rib, 1.7, 0.75) +
    line(
      `M${at(-0.62, -0.1)}Q${at(-0.5, 0.42)} ${at(-0.2, 0.64)}`,
      t.rib,
      1.3,
      0.5,
    ) +
    // Last, so a Goldmend's gold edge and rib lie over the leaf's own.
    mark(path(edge, "none", ' stroke-width="1.7"'), "scale", [x, y, w, h]);
  // Each line turned on its own, with no group round the leaf: what grows
  // from the tail's tip (Goldmend's plume and olive) then lies over the rest.
  return drawn.replaceAll(
    "<path ",
    `<path transform="rotate(${turn.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" `,
  );
};
/** Rows of scales, given from the top; each row lies over the next one. */
const tiled = (
  t: Tones,
  size: readonly [number, number],
  rows: readonly (readonly Scale[])[],
) =>
  [...rows]
    .reverse()
    .map((row) => row.map((s) => scale(t, size, s)).join(""))
    .join("");
/** A row round a curve: `xs` across, lower and more turned to the sides. */
const row = (
  xs: readonly number[],
  y: number,
  fill: string,
  { drop = 0.006, turn = 0.55, center = 100 } = {},
): Scale[] =>
  xs.map((x) => {
    const out = x - center;
    return [x, y + out * out * drop, -out * turn, fill];
  });

const cap = (t: Tones, dir: RedesignView) => {
  const [lit, mid, deep] = t.leaves;
  if (dir === "left")
    return tiled(
      t,
      [8.6, 9.6],
      [
        row([84, 98, 112, 124], 54, lit, {
          center: 98,
          turn: 0.9,
          drop: 0.012,
        }),
        row([77, 91, 105, 119, 131], 62, mid, {
          center: 98,
          turn: 0.9,
          drop: 0.009,
        }),
        row([98, 112, 126, 137], 74, mid, {
          center: 92,
          turn: 0.6,
          drop: 0.004,
        }),
        row([106, 119, 132], 87, deep, { center: 96, turn: 0.4, drop: 0.001 }),
        row([126, 138], 99, deep, { center: 100, turn: 0.2, drop: 0 }),
      ],
    );
  return tiled(
    t,
    [8.8, 9.6],
    [
      row([88, 100, 112], 53, lit, { drop: 0.012, turn: 0.9 }),
      row([79, 93, 107, 121], 59, mid, { drop: 0.013, turn: 0.9 }),
      row([71, 85, 100, 115, 129], 66, deep, { drop: 0.012, turn: 0.8 }),
    ],
  );
};
/** The whole back of the head, down to the nape. */
const capBack = (t: Tones) => {
  const [lit, mid, deep] = t.leaves;
  return tiled(
    t,
    [10, 11.4],
    [
      row([86, 100, 114], 56, lit, { drop: 0.012, turn: 0.7 }),
      row([78, 93, 107, 122], 67, lit, { drop: 0.008 }),
      row([70, 85, 100, 115, 130], 80, mid, { drop: 0.005, turn: 0.4 }),
      row([78, 93, 107, 122], 94, deep, { drop: 0.001, turn: 0.3 }),
    ],
  );
};
const MANTLE_LEAF = [11, 12.6] as const;
const thirdRow = (t: Tones) =>
  row([71, 86, 100, 114, 129], 143, t.leaves[1], { drop: 0.001, turn: 0.3 });
const mirroredRow = (leaves: readonly Scale[]) =>
  leaves.map(([x, y, turn, fill]): Scale => [200 - x, y, -turn, fill]);
/** The mantle over its back, with the leaf that turned gold. */
const mantle = (t: Tones) => {
  const [lit, mid, deep] = t.leaves;
  return tiled(t, MANTLE_LEAF, [
    row([84, 100, 116], 116, lit, { drop: 0.01, turn: 0.5 }),
    row([75, 92, 108, 125], 129, mid, { drop: 0.004, turn: 0.4 }).map(
      ([x, y, turn, fill]): Scale => [x, y, turn, x === 108 ? t.gold : fill],
    ),
    thirdRow(t),
    row([80, 93, 107, 120], 156, deep, { drop: -0.004, turn: 0.2 }),
  ]);
};
const mantleSide = (t: Tones) => {
  const [lit, mid, deep] = t.leaves;
  return tiled(
    t,
    [10, 12],
    [
      [
        [114, 114, -26, lit],
        [128, 121, -34, lit],
      ],
      [
        [118, 129, -16, mid],
        [134, 135, -26, t.gold],
      ],
      [
        [120, 144, -8, mid],
        [135, 151, -16, deep],
      ],
      [[122, 158, -6, deep]],
    ],
  );
};
/** The tips that show past its sides from the front. */
const mantleFront = (t: Tones) => {
  const [lit, mid, deep] = t.leaves;
  return [1, -1]
    .map((s) =>
      tiled(
        t,
        [10, 12.6],
        [
          [[100 + s * 34, 124, -s * 44, lit]],
          [[100 + s * 38, 140, -s * 26, mid]],
          [[100 + s * 34, 156, -s * 12, deep]],
        ],
      ),
    )
    .join("");
};
const TAIL: Spine = [
  [116, 152, 8],
  [136, 158, 10],
  [156, 150, 10.4],
  [167, 132, 9.8],
  [167, 112, 8.6],
  [158, 98, 7],
  [147, 98, 5],
];
/** From behind: out from under the last leaves of its mantle. */
const ROOT = {
  own: TAIL,
  from: 2,
  root: [
    [100, 150, 10],
    [103, 158.6, 10],
    [114, 163, 10],
    [128, 162, 10.2],
    [143, 157, 10.4],
  ],
} as const;
/** The middle of its tail from behind, root to tip. */
export const PANGROVE_TAIL_BEHIND = middleOf(ROOT);
const BEHIND: TailBehind = {
  stays: staysFrom(TAIL, 2),
  outer: [
    [89, 151],
    [90.4, 159],
    [95, 166],
    [103, 171],
    [115, 173.2],
    [130, 172],
    [146, 167.6],
  ],
  inner: [
    [139, 147.4],
    [128, 151.6],
    [116, 152.4],
    [110, 149],
  ],
};
/** Its leaves, from the tip's to the root's, which lie on top. */
const leaved = (t: Tones, places: readonly SpinePoint[]) =>
  places
    .map(({ x, y, half, dx, dy }, i) =>
      scale(
        t,
        [half * 1.02, half * 1.24],
        [
          x,
          y,
          (Math.atan2(-dx, dy) * 180) / Math.PI,
          t.leaves[i < 3 ? 0 : i < 6 ? 1 : 2],
        ],
      ),
    )
    .join("");
/** Where the mantle's third row shows, under the tips of its second. */
const UNDER_TIPS =
  "M72 146L75 142.6Q81 140.6 84 135.6Q86.4 139.6 92 142.2Q97.6 139.6 100 135.4Q102.4 139.6 108 142.2Q113.6 139.6 116 135.6Q119 140.6 125 142.6L128 146V160H72Z";
const tail = (k: Kit, t: Tones, back: boolean) => {
  const own = alongSpine(TAIL, 9, [0.12, 0.97]).reverse();
  if (!back) return tailOf(k, TAIL, t.under) + leaved(t, own);
  return (
    drawnBehind(
      k,
      BEHIND,
      { fur: t.under, ink: t.fur.ink, dark: t.p.dark },
      () => "",
      { fades: false },
    ) +
    leaved(t, [
      ...own.slice(0, 7),
      ...alongSpine(ROOT.root, 5, [0.06, 0.96]).reverse(),
    ]) +
    // The mantle's own leaves again, over its root.
    k.form(
      UNDER_TIPS,
      "none",
      `<g stroke="${t.fur.ink}">${tiled(t, MANTLE_LEAF, [mirroredRow(thirdRow(t).slice(1, 4))])}</g>`,
      { outline: "" },
    )
  );
};

// ----------------------------------------------------------------------- Head
const SNOUT =
  "M101 54Q123 54 133 70Q140 80 139 93Q138 108 125 116Q113 123 94 122.4Q76 121.6 64 115.4Q50 112.6 47 105Q45.4 99.6 53 95Q60 80 70 68Q81 54 101 54Z";
const ear = (t: Tones, x: number) =>
  path(
    `M${x - 10} 73Q${x - 10} 63 ${x} 63Q${x + 10} 63 ${x + 10} 73Q${x + 9} 82 ${x} 82Q${x - 9} 82 ${x - 10} 73Z`,
    t.fur.coat,
  ) + dot(x, 74, 5.4, 5.2, PINK);
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  if (dir === "up")
    return headFrom(k, t.fur, HEADS.front, [100, 90], capBack(t));
  const side = dir === "left";
  const nose = mixHex(t.gold, "#ff9a3c", 0.18);
  return (
    headFrom(
      k,
      t.fur,
      side ? SNOUT : HEADS.front,
      [side ? 96 : 100, 90],
      (side
        ? flat("M44 104Q66 102 84 124H44Z", t.belly, 0.85)
        : dot(100, 113, 25, 14, t.belly, 0.9)) +
        cap(t, dir) +
        blush(
          k,
          side
            ? [[96, 109]]
            : [
                [67, 109],
                [133, 109],
              ],
          BLUSH,
          [10, 6.2],
        ),
    ) +
    glossyNose(k, side ? [50, 100, 6, 5] : [100, 103, 7, 4.8], nose) +
    smiling(
      side
        ? line("M55 109.4Q61 113.6 68 110", t.p.dark, 2.2)
        : path(
            "M96.6 113.4Q100 120.4 103.4 113.4Z",
            "#ff7f9c",
            ' stroke-width="1.6"',
          ) +
            line(
              "M93 111.4Q96.6 115 100 112.4Q103.4 115 107 111.4",
              t.p.dark,
              2.2,
            ),
      [side ? 61 : 100, 112, 7],
      t.p.dark,
    )
  );
};
const sprout = (t: Tones, x: number) => {
  const tones = { blade: t.leaves[0], vein: t.under };
  return (
    line(`M${x} 52Q${x - 2} 41 ${x + 2} 31`, t.p.dark, 6) +
    line(`M${x} 53Q${x - 2} 41 ${x + 2} 31`, t.p.mid, 3.2) +
    leaf([x - 0.4, 43], [x - 24, 36], 5.6, tones) +
    leaf([x + 1.4, 35], [x + 27, 21], 6, tones)
  );
};

export const pangrovePolished: Redesign = {
  palette: {
    light: "#f4fad2",
    mid: "#84cf66",
    dark: "#21492a",
    glow: "#ffd05e",
    accent: "#3f9350",
  },
  ...ownArms(ARM_POSES.pangrove, HANGING, { tail: [116, 152] }),
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
  groundDrop: 5.1,
  draw({
    dir,
    eye,
    prefix,
    palette,
    replaced,
    arms,
    sleeve,
    sleeveless,
    across,
  }) {
    const k = definitions(prefix),
      t = tonesOf(palette),
      side = dir === "left",
      back = dir === "up";
    const look = (x: number) => eye(x, palette.glow, 9.4, 11.2);
    return {
      layers: {
        ...bodyOf(k, dir, {
          sleeve,
          sleeveless,
          fur: t.fur,
          belly: t.belly,
          rest: ARM_POSES.pangrove,
        }),
        ...(arms === "raised" &&
          raisedArms(k, dir, {
            fur: t.fur,
            pad: t.belly,
            sleeve,
            sleeveless,
            across,
            under: roundClaws(RAISED_NAILS, t.fur, "ivory"),
          })),
        tail: tail(k, t, back),
        wings: back ? mantle(t) : side ? mantleSide(t) : mantleFront(t),
        ears: side ? ear(t, 117) : ear(t, 61) + ear(t, 139),
        earFar: "",
        head: head(k, t, dir),
        eyes: back ? "" : side ? look(80) : look(79) + look(121),
        flame: replaced.includes("flame")
          ? ""
          : onItsSide(sprout(t, side ? 101 : 100), dir),
      },
      defs: k.take(),
    };
  },
};
