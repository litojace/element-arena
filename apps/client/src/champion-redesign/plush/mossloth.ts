import { backMark, markShift } from "../back-mark";
import { markGroup } from "../../art/marks";
import { CHAMPION_OUTLINE } from "../../art-outline";
import { mixHex } from "../../champion-markings";
import {
  definitions,
  dot,
  flat,
  line,
  mirroredPath,
  mirroredStrokes,
  oval,
  path,
  onItsSide,
  swelling,
  type Pt,
} from "../kit";
import { mosslothSleeves } from "../mossloth-dress";
import { flower, leaf } from "../plants";
import type { Redesign, RedesignView } from "../registry";
import { armLight } from "./arm-rest";
import { bodyOf, claws, furOf, glossyNose, headOf } from "./base";
import { moss } from "./garden";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { matte, spiral } from "./materials";
import { blush, bodyCoat, underHead, type Kit } from "./soft";
import { jointsOf } from "./joints";
import { PAWS } from "./limb-motion";

/**
 * Mossloth, polished: the sloth that sits so still a garden grew on it, and
 * a snail moved in.
 */
const BLUSH = "#ff9d92";
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = (p: Redesign["palette"]) => ({
  p,
  fur: furOf(p, 0.26),
  face: mixHex(p.light, "#ffffff", 0.3),
  belly: mixHex(p.light, "#ffffff", 0.12),
  /** The sleepy stripes round its eyes. */
  stripe: mixHex(p.mid, p.dark, 0.62),
  moss: [p.glow, mixHex(p.glow, p.dark, 0.42)] as const,
  petal: p.accent,
  leaf: {
    blade: mixHex(p.glow, p.dark, 0.06),
    vein: mixHex(p.glow, p.dark, 0.5),
  },
});

// --------------------------------------------------------------------- Garden
interface Garden {
  moss: string;
  lit: string;
  span: readonly [number, number];
  /** Little curls of moss inside it. */
  curls: string;
  flowers: readonly (readonly [number, number, number, "petal" | "white"])[];
}
const GARDEN: Record<RedesignView, Garden> = {
  up: {
    moss: "M61 140Q50 132 58 122Q56 109 71 109Q78 99 90 103Q100 97 110 103Q122 99 129 109Q144 109 142 122Q150 132 139 140Q142 152 130 152Q128 163 117 159Q108 168 100 160Q90 168 83 159Q71 163 70 152Q58 152 61 140Z",
    lit: "M63 121Q63 114 73 114Q80 105 90 108Q100 102 109 108",
    span: [100, 164],
    curls:
      "M71 128q4-5 8 0M118 120q4-5 8 0M108 146q4-5 8 0M84 147q3.4-4.4 7 0M129 137q3-4 6 0",
    flowers: [
      [73, 139, 3.6, "petal"],
      [89, 117, 3.2, "white"],
      [126, 130, 3.6, "petal"],
      [100, 152, 3, "white"],
    ],
  },
  down: {
    moss: "M55 121Q48 112 58 106Q62 96 76 99H124Q138 96 142 106Q152 112 145 121Q154 130 147 138Q152 148 142 154Q134 162 124 158H76Q66 162 58 154Q48 148 53 138Q46 130 55 121Z",
    lit: "M58 112Q62 103 72 104M128 104Q138 103 142 112",
    span: [98, 160],
    curls: "M53 131q3.4-4 6 0M141 131q3-4 6 0M56 147q3-4 6 0",
    flowers: [
      [56, 118, 3.6, "petal"],
      [145, 122, 3.6, "petal"],
      [142, 146, 3, "white"],
    ],
  },
  left: {
    moss: "M108.5 109.5Q106.3 95.9 121 97.1Q131.1 86.9 142.4 95.9Q157.1 95.9 157.1 110.6Q167.3 121.9 158.2 133.2Q163.9 146.8 150.3 151.3Q145.8 162.6 133.4 158.1Q118.7 164.9 110.8 154.7Q101.7 132.1 108.5 109.5Z",
    lit: "M119.8 102.7Q131.1 93.7 141.3 101.6Q151.5 101.6 152.6 110.6",
    span: [97.2, 163.7],
    curls: "M123.2 120.8q4-5 8 0M137.9 146.8q3.4-4.4 7 0M118.7 145.7q3-4 6 0",
    flowers: [
      [121, 109.5, 3.4, "petal"],
      [150.3, 137.8, 3.4, "petal"],
      [128.9, 138.9, 3, "white"],
    ],
  },
};
/** The snail that lives there, looking to the viewer's left. */
const snail = (k: Kit, t: Tones, x: number, y: number) =>
  line(`M${x - 11} ${y - 4}l-2.4-6.4M${x - 8} ${y - 5}l.6-6.4`, t.p.dark, 1.9) +
  path(
    `M${x + 14} ${y + 4}Q${x} ${y + 6} ${x - 12} ${y + 3.4}Q${x - 16} ${y} ${x - 12} ${y - 4.4}Q${x - 7} ${y - 6} ${x - 5} ${y - 1}Q${x + 6} ${y + 1} ${x + 14} ${y + 4}Z`,
    "#ffe6c2",
    ' stroke-width="1.8"',
  ) +
  oval(
    x + 2.4,
    y - 5.4,
    8.4,
    8,
    matte(k, "snail", [x - 3, y - 13, x + 8, y + 3], "#ff9f6a", t.p.dark),
    ' stroke-width="1.8"',
  ) +
  line(spiral(x + 2.6, y - 5, 6, 1.6), t.p.dark, 1.7, 0.75) +
  dot(x - 1.6, y - 9.4, 2, 1.4, "#ffffff", 0.8) +
  dot(x - 11.4, y - 0.8, 1, 1, t.p.dark);
const blooms = (t: Tones, flowers: Garden["flowers"]) =>
  flowers
    .map(([x, y, r, color]) =>
      markGroup(
        flower(x, y, color === "petal" ? t.petal : "#ffffff", r),
        "bloom",
        [x, y, r],
      ),
    )
    .join("");
/** The snail's box on the moss, for flowers to give way to it. */
const SNAIL = { x: 107, y: 132, left: 19, right: 17, up: 17, down: 9 };
/** The flowers clear of the snail, where it sits under the skin worn. */
const besideSnail = (flowers: Garden["flowers"], skin: string | null) => {
  const shift = markShift("snail", skin);
  if (!shift) return flowers;
  const at = [SNAIL.x + shift[0], SNAIL.y + shift[1]];
  return flowers.filter(([x, y]) => {
    const dx = x - at[0],
      dy = y - at[1];
    return (
      dx < -SNAIL.left || dx > SNAIL.right || dy < -SNAIL.up || dy > SNAIL.down
    );
  });
};
const garden = (k: Kit, t: Tones, dir: RedesignView, skin: string | null) => {
  const g = GARDEN[dir];
  return (
    moss(
      k,
      "garden",
      t.moss,
      g.moss,
      g.lit,
      g.span,
      line(g.curls, t.moss[1], 2, 0.7),
    ) +
    blooms(t, dir === "up" ? besideSnail(g.flowers, skin) : g.flowers) +
    (dir === "up"
      ? backMark("snail", snail(k, t, SNAIL.x, SNAIL.y), skin)
      : dir === "left"
        ? snail(k, t, 143, 123)
        : "")
  );
};
/** The patch on its crown: moss, a sprout and two flowers. */
const crown = (k: Kit, t: Tones, x: number) =>
  line(`M${x} 50Q${x - 2} 40 ${x + 3} 31`, t.p.dark, 6) +
  line(`M${x} 51Q${x - 2} 40 ${x + 3} 31`, t.leaf.blade, 3.2) +
  leaf([x + 2, 35], [x + 23, 24], 5.6, t.leaf) +
  leaf([x, 42], [x - 17, 35], 4.4, t.leaf) +
  moss(
    k,
    "crown",
    t.moss,
    `M${x - 25} 62Q${x - 27} 53 ${x - 17} 52Q${x - 11} 44 ${x} 47Q${x + 11} 44 ${x + 17} 52Q${x + 27} 53 ${x + 25} 62Q${x + 19} 67 ${x + 14} 61Q${x + 7} 67 ${x} 61Q${x - 7} 67 ${x - 14} 61Q${x - 19} 67 ${x - 25} 62Z`,
    `M${x - 20} 57Q${x - 12} 49 ${x - 1} 51.6`,
    [45, 66],
  ) +
  flower(x - 14, 54, t.petal, 3.8) +
  flower(x + 13, 53.6, "#ffffff", 3.2);

// ----------------------------------------------------------------------- Head
const STRIPE = {
  front: "M95 87Q80 77 67 86Q54 95 58 107Q66 113 77 109Q93 107 95 87Z",
  side: "M69 86Q82 77 95 86Q110 90 121 103Q111 109 99 105Q88 113 76 108Q67 101 69 86Z",
};
/** Shaggy bangs that part over the face. */
const BANGS = {
  front:
    "M56 88Q58 60 100 50Q142 60 144 88Q136 76 128 76Q126 82 119 74Q112 80 108 71Q103 76 100 69Q97 76 92 71Q88 80 81 74Q74 82 72 76Q64 76 56 88Z",
  side: "M56 82Q62 56 100 50Q140 58 143 92Q136 94 133 86Q126 90 122 82Q115 85 112 77Q105 80 101 73Q95 78 90 72Q84 78 78 73Q70 80 66 75Q60 76 56 82Z",
};
const shag = (t: Tones, d: string) => line(d, t.fur.ink, 2, 0.34);
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  if (dir === "up")
    return headOf(
      k,
      t.fur,
      "front",
      shag(
        t,
        "M80 76q-1 5-3.4 8M92 72q0 5-1 8.6M108 72q0 5 1 8.6M120 76q1 5 3.4 8M72 92q-1 5-3.4 8M86 92q-.6 5-2 8.6M100 88v9.6M114 92q.6 5 2 8.6M128 92q1 5 3.4 8",
      ),
    );
  const side = dir === "left";
  return (
    headOf(
      k,
      t.fur,
      side ? "muzzle" : "front",
      (side ? dot(74, 101, 27, 24, t.face) : dot(100, 101, 36, 25, t.face)) +
        (side
          ? flat(STRIPE.side, t.stripe, 0.9)
          : flat(STRIPE.front, t.stripe, 0.9) +
            flat(mirroredPath(STRIPE.front), t.stripe, 0.9)) +
        flat(side ? BANGS.side : BANGS.front, t.fur.coat) +
        line(side ? BANGS.side : BANGS.front, t.fur.deep, 2, 0.75) +
        shag(
          t,
          side
            ? "M88 60q-2 4-2 7M104 58q0 5 1 8M120 64q2 4 5 7M131 100q-1 4-4 7"
            : "M84 60q-2 4-3 7M100 57v7M116 60q2 4 3 7",
        ) +
        blush(
          k,
          side
            ? [[93, 114]]
            : [
                [70, 114],
                [130, 114],
              ],
          BLUSH,
          [9.6, 5.6],
        ),
    ) +
    glossyNose(
      k,
      side ? [57, 101, 6.6, 5.2] : [100, 104, 7.6, 5.2],
      mixHex(t.p.dark, "#3a2430", 0.4),
    ) +
    line(
      side ? "M59 111.6Q65 116.6 72 111" : "M91 112Q100 119 109 112",
      t.p.dark,
      2.4,
    )
  );
};
const ear = (t: Tones, x: number) =>
  oval(x, 86, 7.6, 7, t.fur.coat) + dot(x, 87, 3.8, 3.4, t.fur.deep, 0.8);

// ----------------------------------------------------------------------- Arms
/** Long arms that hang to the floor, on the viewer's right and in profile. */
const ARM = {
  front:
    "M112 113Q132 118 138 138Q143 152 141 163Q135 171 125 166Q122.4 151 119.6 141",
  side: "M88.6 133.4Q83 149 82 162Q88 171 99 166Q103.4 152.4 108.8 142",
};
/** In profile the shoulder is open: its colour, and where its lines swell. */
const SIDE = {
  fill: "M103 121Q92 121 88 135Q83 149 82 162Q88 171 99 166Q104 152 110 139Q113 124 103 121Z",
  swells: [
    [
      [87.6, 137],
      [88.6, 133.4],
      [89.9, 130],
      [91.4, 127.2],
      [93.2, 124.9],
    ],
    [
      [107.4, 145],
      [108.8, 142],
      [110, 139],
      [110.9, 135.8],
      [111.2, 132.6],
    ],
  ] satisfies Pt[][],
};
/** From the front the arm grows out of the shoulder: no line up its inside. */
const SHOULDER = "L121 128L110 113Z";
const arm = (
  k: Kit,
  t: Tones,
  dir: RedesignView,
  name: string,
  edge: string,
  strokes: string,
) =>
  k.form(
    dir === "left"
      ? SIDE.fill
      : `${edge}${name === "armL" ? mirroredPath(SHOULDER) : SHOULDER}`,
    dir === "left" ? "none" : bodyCoat(k, t.fur, dir),
    (dir === "left" ? "" : underHead(k, t.fur.deep)) +
      armLight(
        k,
        name,
        t.fur,
        [
          [0, dir === "left" ? 133 : 128],
          [0, 170],
        ],
        t.fur.mid,
        dir === "left" ? 0.3 : 0.5,
      ) +
      shag(t, strokes),
    { outline: edge },
  ) +
  (dir === "left"
    ? SIDE.swells
        .map((run) => flat(swelling(run, CHAMPION_OUTLINE), t.p.dark))
        .join("")
    : "");
const HOOKS = {
  front:
    "M127.6 167.6q-.8 5 2.6 7.4M133.4 168.4q0 5 3.4 7.2M139 165.6q1 5 4.4 6.8",
  side: "M84.4 165.6q-3 4.6-6.8 5M89.6 168.6q-1.8 5-5.6 6.4M95.6 167.8q-.8 5-4 7.4",
};

export const mosslothPolished: Redesign = {
  palette: {
    light: "#fbf1d6",
    mid: "#c0a47a",
    dark: "#46351f",
    glow: "#9dd563",
    accent: "#ff9cc2",
  },
  ...PAWS,
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
  // A sloth's arms are long already.
  armReach: { slide: 4, length: 1.1 },
  pivots: jointsOf({ arm: [118, 128] }),
  castHand: {
    down: { part: "armR", at: [135, 168] },
    left: { part: "armR", at: [94, 168] },
    up: { part: "armR", at: [135, 168], out: 19 },
  },
  groundDrop: 5.6,
  draw({ dir, eye, prefix, palette, replaced, skin, sleeve }) {
    const k = definitions(prefix),
      t = tonesOf(palette),
      side = dir === "left",
      back = dir === "up";
    const look = (x: number) => eye(x, palette.glow, 8, 9.8);
    const strokes = "M126 134q3 4 3 7M130 149q2 4 2 7";
    const hooks = (d: string) => claws(d, palette.dark, 2.6);
    const { body, legL, legR } = bodyOf(k, dir, {
      fur: t.fur,
      belly: t.belly,
    });
    const dressed = sleeve && mosslothSleeves(k, dir, sleeve);
    return {
      layers: {
        body,
        legL,
        legR,
        armL: side
          ? ""
          : hooks(mirroredStrokes(HOOKS.front)) +
            arm(
              k,
              t,
              dir,
              "armL",
              mirroredPath(ARM.front),
              mirroredStrokes(strokes),
            ) +
            (dressed?.armL ?? ""),
        armR:
          (side
            ? hooks(HOOKS.side) +
              arm(
                k,
                t,
                dir,
                "armR",
                ARM.side,
                "M97 133q-3 4-3 8M91 149q-2 4-2 7",
              )
            : hooks(HOOKS.front) + arm(k, t, dir, "armR", ARM.front, strokes)) +
          (dressed?.armR ?? ""),
        wings: garden(k, t, dir, skin),
        ears: side ? ear(t, 124) : ear(t, 57) + ear(t, 143),
        earFar: "",
        head: head(k, t, dir),
        eyes: back ? "" : side ? look(82) : look(78) + look(122),
        flame: replaced.includes("flame")
          ? ""
          : onItsSide(crown(k, t, side ? 102 : 100), dir),
      },
      defs: k.take(),
    };
  },
};
