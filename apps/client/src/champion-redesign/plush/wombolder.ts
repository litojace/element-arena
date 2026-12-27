import { smiling } from "../../art/mouths";
import { backMark } from "../back-mark";
import { mark } from "../../art/marks";
import { mixHex } from "../../champion-markings";
import { commonMarks } from "../../skins/common-marks";
import {
  definitions,
  dot,
  flat,
  line,
  oval,
  path,
  stone,
  type Pt,
  onItsSide,
} from "../kit";
import { leaf } from "../plants";
import type { Redesign, RedesignView } from "../registry";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { belted, bodyOf, furOf, glossyNose, headOf, napeTicks } from "./base";
import { moss } from "./garden";
import { matte, metal, spiral } from "./materials";
import { blush, type Kit } from "./soft";
import { ownArms } from "./own-arms";
import { ARM_POSES } from "./arm-poses";
import { HANGING } from "./limb-motion";
import { RAISED_NAILS, raisedArms } from "./raised-arm";
import { roundClaws } from "./arm-rest";

/**
 * Wombolder, polished: the stubborn wombat with a boulder on its back. The
 * boulder is real stone now, and an old fossil sleeps in it.
 */
const BLUSH = "#ff8f7a";
const LEATHER = "#9a6234";
const ROCK = "#939099";
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = (p: Redesign["palette"], skin: string | null) => ({
  p,
  innerEar: commonMarks(skin).innerEar ?? mixHex(p.mid, "#ff9c94", 0.5),
  fur: furOf(p, 0.24),
  belly: mixHex(p.light, "#ffffff", 0.18),
  /** Stone stays stone: a skin only tints it. */
  rock: mixHex(ROCK, p.accent, 0.3),
  rockLit: mixHex(ROCK, "#fff3dc", 0.48),
  rockTop: mixHex(mixHex(ROCK, p.accent, 0.3), "#fff3dc", 0.22),
  rockDeep: mixHex(ROCK, "#3a2c2c", 0.55),
  moss: [p.glow, mixHex(p.glow, p.dark, 0.46)] as const,
  shell: mixHex(p.light, "#ffffff", 0.2),
  shellDeep: mixHex(p.light, p.mid, 0.75),
});

// -------------------------------------------------------------------- Boulder
interface Boulder {
  edge: readonly Pt[];
  /** Faces that catch the light, and the ones that turn away from it. */
  lit: string;
  top: string;
  deep: string;
  cracks: string;
  moss: string;
  mossLit: string;
}
const BOULDER: Record<RedesignView, Boulder> = {
  up: {
    edge: [
      [57, 115],
      [76, 100],
      [102, 96],
      [127, 101],
      [145, 117],
      [151, 140],
      [145, 160],
      [126, 171],
      [98, 173],
      [70, 171],
      [54, 159],
      [49, 137],
    ],
    lit: "M44 138L57 115L76 98L90 112L72 134L60 142Z",
    top: "M76 96L104 92L130 100L122 114L90 112Z",
    deep: "M44 158L60 142L70 160L98 166L132 158L142 136L156 138L150 176H44Z",
    cracks:
      "M90 112L82 121M72 134L62 142M122 114L133 124L131 133M70 160L74 168",
    moss: "M55 121Q50 111 62 107Q66 97 78 98Q90 90 102 94Q114 90 124 98Q138 98 142 110Q151 116 145 123Q137 126 132 118Q124 123 118 114Q108 120 100 112Q90 119 84 112Q78 122 70 116Q63 127 55 121Z",
    mossLit: "M62 112Q68 102 79 103Q90 95 101 99",
  },
  down: {
    edge: [
      [50, 118],
      [68, 98],
      [100, 90],
      [132, 98],
      [150, 118],
      [156, 142],
      [146, 162],
      [100, 170],
      [54, 162],
      [44, 142],
    ],
    lit: "M40 142L50 118L68 96L76 124L58 146Z",
    top: "M68 96H134L130 124H76Z",
    deep: "M40 144L58 146L62 172H40ZM144 146L160 142V172H138Z",
    cracks: "M58 146L64 136M150 118L142 128L145 140",
    moss: "M50 122Q43 113 53 108Q58 97 70 98H130Q142 97 147 108Q157 113 150 122Q142 127 137 119Q100 112 63 119Q58 127 50 122Z",
    mossLit: "M53 113Q58 104 68 103M136 103Q144 106 147 112",
  },
  left: {
    edge: [
      [106.3, 100.4],
      [127.2, 84.2],
      [152.7, 88.8],
      [170.1, 107.4],
      [177.1, 132.9],
      [167.8, 157.2],
      [145.8, 168.8],
      [120.2, 166.5],
      [106.3, 146.8],
    ],
    lit: "M101.7 102.7L127.2 81.8L138.8 100.4L124.9 123.6L104 130.6Z",
    top: "M127.2 81.8L155 84.2L173.6 105L157.4 112L138.8 100.4Z",
    deep: "M101.7 142.2L127.2 149.1L148.1 156.1L166.6 137.5L180.6 128.2V174H104Z",
    cracks:
      "M138.8 100.4L134.2 110.8M157.4 112L164.3 123.6M127.2 149.1L123.7 158.4",
    moss: "M105.2 110.8Q100.5 99.2 113.3 95.8Q122.6 81.8 136.5 85.3Q152.7 80.7 158.5 92.3Q171.3 95.8 170.1 107.4Q165.5 115.5 157.4 108.5Q150.4 115.5 142.3 106.2Q134.2 113.2 127.2 105Q115.6 116.6 105.2 110.8Z",
    mossLit: "M113.3 101.6Q122.6 90 135.3 91.1Q149.2 86.5 155 96.9",
  },
};
/**
 * An ammonite, half out of the stone: a groove round a ribbed coil. Set in the
 * stone (`data-inset`), so a vein in it runs under (skins/line-prints.ts).
 */
const fossil = (k: Kit, t: Tones, x: number, y: number, r: number) => {
  const ribs = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6,
      at = (out: number, turn = 0) =>
        `${(x + Math.cos(a + turn) * out).toFixed(1)} ${(y + Math.sin(a + turn) * out).toFixed(1)}`;
    return `M${at(r * 0.66)}L${at(r * 0.97, 0.16)}`;
  }).join("");
  const coil =
    dot(x + 1, y + 1.4, r + 3.4, r + 3.4, t.rockDeep) +
    oval(
      x,
      y,
      r,
      r,
      matte(
        k,
        "fossil",
        [x - r * 0.7, y - r, x + r * 0.7, y + r],
        t.shell,
        t.shellDeep,
      ),
      ' stroke-width="1.8"',
    ) +
    line(ribs, t.shellDeep, 1.9, 0.9) +
    line(spiral(x, y, r * 0.74, 1.8), t.p.dark, 1.9, 0.8) +
    line(
      `M${x - r * 0.8} ${y - r * 0.2}Q${x - r * 0.62} ${y - r * 0.74} ${x - r * 0.1} ${y - r * 0.82}`,
      "#ffffff",
      2,
      0.9,
    );
  return `<g data-inset="1">${coil}</g>`;
};
const sprig = (t: Tones, x: number, y: number) =>
  leaf([x, y], [x - 9, y - 12], 3.6, {
    blade: t.moss[0],
    vein: t.moss[1],
  }) +
  leaf([x, y], [x + 11, y - 9], 3.6, { blade: t.moss[0], vein: t.moss[1] });
/** The fossil where a view shows it: none from the front. */
const shellIn = (k: Kit, t: Tones, dir: RedesignView, skin: string | null) =>
  dir === "up"
    ? backMark("fossil", fossil(k, t, 101, 141, 16), skin)
    : dir === "left"
      ? fossil(k, t, 150, 135, 13.4)
      : "";
/** Skins that set a stone of their own in the boulder, where the fossil is. */
const SUN_STONE: ReadonlySet<string> = new Set(["wombolder-goldmend"]);
const boulder = (k: Kit, t: Tones, dir: RedesignView, skin: string | null) => {
  const b = BOULDER[dir];
  return (
    k.form(
      stone(b.edge, 7),
      t.rock,
      flat(b.top, t.rockTop) +
        flat(b.lit, t.rockLit) +
        flat(b.deep, t.rockDeep, 0.62) +
        (SUN_STONE.has(skin ?? "") ? "" : shellIn(k, t, dir, skin)),
      { kind: "lobe" },
    ) +
    mark(line(b.cracks, t.p.dark, 2.2, 0.5), "seam") +
    (dir === "up"
      ? onItsSide(sprig(t, 128, 101), dir)
      : dir === "left"
        ? sprig(t, 153, 90)
        : sprig(t, 141, 101)) +
    moss(k, "moss", t.moss, b.moss, b.mossLit, [86, 124])
  );
};

// ----------------------------------------------------------------------- Head
const ear = (k: Kit, t: Tones, [x, y]: Pt, name: string, inside = false) =>
  k.form(
    `M${x - 12} ${y}Q${x - 12} ${y - 12} ${x} ${y - 12}Q${x + 12} ${y - 12} ${x + 12} ${y}Q${x + 11} ${y + 12} ${x} ${y + 12}Q${x - 11} ${y + 12} ${x - 12} ${y}Z`,
    k.linear(
      name,
      [0, y - 12, 0, y + 12],
      [
        [0, t.fur.coat],
        [1, t.fur.deep],
      ],
    ),
    inside
      ? dot(x, y, 7, 7, t.innerEar) + dot(x, y + 4, 5, 4.4, t.p.dark, 0.3)
      : "",
  );
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  if (dir === "up") return headOf(k, t.fur, "front", napeTicks(t.fur.ink));
  const side = dir === "left",
    x = side ? 58 : 100;
  return (
    headOf(
      k,
      t.fur,
      side ? "muzzle" : "front",
      dot(side ? 64 : 100, 111, side ? 21 : 26, 14, t.belly, 0.72) +
        blush(
          k,
          side
            ? [[96, 108]]
            : [
                [67, 107],
                [133, 107],
              ],
          BLUSH,
          [10, 6.4],
        ),
    ) +
    glossyNose(
      k,
      side ? [57, 98, 8.6, 7] : [100, 98, 12, 8],
      mixHex(t.p.dark, "#3a2430", 0.5),
    ) +
    smiling(
      line(
        side
          ? "M59 112Q64 115.4 70 111.6"
          : `M${x - 7} 111.4Q${x} 115.6 ${x + 7} 111.4`,
        t.p.dark,
        2.3,
      ),
      [side ? 64.5 : x, 112.6, 7],
      t.p.dark,
    )
  );
};
/** The pebble it keeps on its head, with a leaf growing by it. */
const pebble = (k: Kit, t: Tones, x: number) =>
  leaf([x + 1, 53], [x + 15, 41], 4.6, {
    blade: t.moss[0],
    vein: t.moss[1],
  }) +
  k.form(
    `M${x - 11} 58Q${x - 11} 48 ${x} 47Q${x + 11} 48 ${x + 11} 58Q${x} 64 ${x - 11} 58Z`,
    matte(k, "pebble", [x - 5, 47, x + 5, 63], t.rock, t.p.dark),
    dot(x - 4, 51.4, 3.6, 2, "#ffffff", 0.6),
  );

// ----------------------------------------------------------------------- Belt
/** A leather belt with a brass buckle and a pouch of pebbles on the hip. */
const belt = (k: Kit, t: Tones, side: boolean) => {
  const [from, to, hip, buckle] = side
      ? [76, 127, 115, 78]
      : [71, 129, 114, 96],
    mid = (from + to) / 2;
  // Seen from the side, the buckle in front is narrow.
  const half = side ? 3 : 5;
  const stones = [
    [-4, -7, 4.6],
    [4.4, -7.6, 4],
  ]
    .map(([dx, dy, r]) =>
      oval(hip + dx, 158 + dy, r, r * 0.9, t.rockLit, ' stroke-width="1.6"'),
    )
    .join("");
  return (
    path(
      `M${from} 151.6Q${mid} 163 ${to} 151.6L${to - 1} 158Q${mid} 170 ${from + 1} 158Z`,
      matte(k, "belt", [0, 152, 0, 168], LEATHER, t.p.dark),
      ' stroke-width="1.9"',
    ) +
    path(
      `M${buckle - half} ${side ? 153 : 157}h${half * 2}v8.4h${-half * 2}Z`,
      metal(
        k,
        "buckle",
        [buckle - half, 154, buckle + half, 166],
        "#e7b553",
        t.p.dark,
      ),
      ' stroke-width="1.7" stroke-linejoin="round"',
    ) +
    line(`M${buckle} ${side ? 155.4 : 159.4}v3.8`, t.p.dark, 1.8, 0.8) +
    stones +
    path(
      `M${hip - 9} 156Q${hip - 11} 171 ${hip} 171.6Q${hip + 11} 171 ${hip + 9} 156Q${hip} 152.6 ${hip - 9} 156Z`,
      matte(k, "pouch", [hip - 6, 154, hip + 6, 172], LEATHER, t.p.dark),
      ' stroke-width="1.9"',
    ) +
    line(
      `M${hip - 8} 160.6Q${hip} 166 ${hip + 8} 160.6`,
      mixHex(LEATHER, "#fff6e2", 0.5),
      1.6,
      0.8,
    ) +
    dot(hip, 163.6, 1.9, 1.9, "#f3cf7c")
  );
};

export const wombolderPolished: Redesign = {
  palette: {
    light: "#f7e3c6",
    mid: "#b98656",
    dark: "#432a1a",
    glow: "#96cf62",
    accent: "#939099",
  },
  ...ownArms(ARM_POSES.wombolder, HANGING),
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
  groundDrop: 4.9,
  draw({
    dir,
    eye,
    prefix,
    palette,
    replaced,
    skin,
    arms,
    sleeve,
    sleeveless,
  }) {
    const k = definitions(prefix),
      t = tonesOf(palette, skin),
      side = dir === "left",
      back = dir === "up";
    const look = (x: number) => eye(x, palette.glow, 6.6, 9);
    return {
      layers: {
        ...belted(
          bodyOf(k, dir, {
            sleeve,
            sleeveless,
            fur: t.fur,
            belly: t.belly,
            rest: ARM_POSES.wombolder,
          }),
          back ? "" : belt(k, t, side),
          { dir, replaced, armsHang: true },
        ),
        ...(arms === "raised" &&
          raisedArms(k, dir, {
            fur: t.fur,
            pad: t.belly,
            sleeve,
            sleeveless,
            under: roundClaws(RAISED_NAILS, t.fur, "horn"),
          })),
        wings: boulder(k, t, dir, skin),
        earFar: side
          ? ear(k, t, [90, 59], "earN")
          : back
            ? ""
            : ear(k, t, [62, 62], "earL", true) +
              ear(k, t, [138, 62], "earR", true),
        ears: side
          ? ear(k, t, [118, 63], "earF")
          : back
            ? ear(k, t, [64, 63], "earL") + ear(k, t, [136, 63], "earR")
            : "",
        head: head(k, t, dir),
        eyes: back ? "" : side ? look(80) : look(77) + look(123),
        flame: replaced.includes("flame")
          ? ""
          : onItsSide(pebble(k, t, side ? 104 : 112), dir),
      },
      defs: k.take(),
    };
  },
};
