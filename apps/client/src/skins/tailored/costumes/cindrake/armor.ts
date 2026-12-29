import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bodice } from "../../bodice";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fading, fold, headShade, hem } from "../../folds";
import { BRONZE, drumStar, IRON, scaleRow } from "../../props/iron";
import type { Kit, Piece } from "../../types";

/**
 * Thánh Gióng's iron armor (giáp sắt): a coat of iron scales laced in rows
 * under a plain yoke, a drum's bronze star on the chest, three hanging plates
 * below the waist, and a red gown under it all.
 */
/** Cindrake's outline in this skin. */
export const INK = "#2b2118";
/** The iron as a cloth, for what a garment's kit draws with one. */
export const PLATE = fabric("hemp", IRON.half, {
  light: IRON.lit,
  deep: IRON.deep,
});
export const RED = fabric("cotton", "#d0353a", {
  light: "#ff8a6b",
  deep: "#6d1526",
});
const LACE = "#e0473f";

/** The coat down to the waist, and the gown and plates that flare below it. */
interface ArmorCut {
  coat: string;
  on: Drape;
  gown: string;
  skirt: Drape;
  /** The hanging plates, by how far round the skirt each reaches. */
  plates: readonly (readonly [from: number, to: number])[];
  /** Where the star sits, and the sash's knot. */
  star?: number;
  knot?: number;
}
const FRONT: ArmorCut = {
  coat: "M86 107Q78 111 74.4 120.6Q71 131 70.8 142L71.6 151Q86 156.4 100 156.4Q114 156.4 128.4 151L129.2 142Q129 131 125.6 120.6Q122 111 114 107Z",
  on: drape([
    [108, 81, 119, 5],
    [120, 74.6, 125.4, 6],
    [142, 70.8, 129.2, 6.6],
    [152, 71.6, 128.4, 6],
  ]),
  gown: "M73 146Q69.6 158 67.4 168.6Q83 173.4 100 173.4Q117 173.4 132.6 168.6Q130.4 158 127 146Z",
  skirt: drape([
    [146, 72, 128, 6],
    [158, 69, 131, 5.6],
    [170, 67, 133, 5],
  ]),
  plates: [
    [-0.98, -0.42],
    [0.42, 0.98],
    [-0.36, 0.36],
  ],
};
const SIDE: ArmorCut = {
  coat: "M88 107Q80.6 111 77 121Q73.6 132 73.4 142L73.8 151Q87 156.4 101 156.4Q115 156.4 127.6 151L128.4 142Q128 130 122.4 120.6Q118.6 111 111 107Z",
  on: drape([
    [108, 83, 116, 5],
    [120, 77.4, 122, 6],
    [142, 73.4, 128.4, 6.6],
    [152, 73.8, 127.6, 6],
  ]),
  gown: "M75 146Q72 158 70 168.6Q85 173.4 101 173.4Q117 173.4 131.6 168.6Q130 158 126.6 146Z",
  skirt: drape([
    [146, 74, 127.4, 6],
    [158, 71.6, 130, 5.6],
    [170, 69.6, 132, 5],
  ]),
  plates: [
    [0.5, 0.98],
    [-0.98, -0.5],
    [-0.42, 0.42],
  ],
};
const CUT: Record<RedesignView, ArmorCut> = {
  down: { ...FRONT, star: 0, knot: 0.5 },
  left: { ...SIDE, star: -0.62, knot: -0.12 },
  up: FRONT,
};

/** How far down the head's shade reaches: short, so the iron stays light. */
const SHADE = [110, 128] as const;

const metal = (k: Kit, name: string, x1: number, x2: number) =>
  k.linear(
    name,
    [x1, 118, x2, 130],
    [
      [0, IRON.half],
      [0.22, IRON.lit],
      [0.44, IRON.half],
      [0.74, IRON.base],
      [0.94, IRON.deep],
      [1, IRON.base],
    ],
  );
/** A cast edge: bronze with its shade under it and a lit lip. */
export const bronzeEdge = (d: string, width: number) =>
  line(d, BRONZE.deep, width + 1.6) +
  line(d, BRONZE.base, width) +
  line(d, BRONZE.lit, width * 0.34, 0.9);

/** Rows of scales, the upper over the lower, each tied up with a red lace. */
function lacedScales(on: Drape, top: number, tall: number, rows: number) {
  const count = 8;
  return Array.from({ length: rows }, (_, i) => rows - 1 - i)
    .map((row) => {
      const v = top + row * tall,
        odd = row % 2 > 0,
        d = scaleRow(on, v - 1, tall + 1.6, count, odd);
      const laces = Array.from({ length: count + 1 }, (_, i) => {
        const { x, y } = on.spot(
          Math.max(
            -0.97,
            Math.min(0.97, -1 + ((i + (odd ? 0.5 : 0)) * 2) / count),
          ),
          v + tall * 0.42,
        );
        return `M${x.toFixed(1)} ${(y - 1.3).toFixed(1)}v2.6`;
      }).join("");
      return (
        line(d, IRON.deep, 2.1) +
        `<path d="${d}" transform="translate(-.9 -1.3)" fill="none" stroke="${IRON.lit}" stroke-width=".9" opacity=".75"/>` +
        line(laces, LACE, 1.7)
      );
    })
    .join("");
}

const coat = (k: Kit, dir: RedesignView, { coat, on, star }: ArmorCut) => {
  const side = dir === "left",
    fill = metal(k, "iron", side ? 74 : 71, side ? 128 : 129),
    [l, r] = side ? [87, 112] : [85, 115];
  const sewnOn =
    lacedScales(on, 124, 8.4, 3) +
    line(on.level(123), IRON.deep, 3.6, 0.6) +
    bronzeEdge(on.level(122.2), 2) +
    fading(
      k,
      "far",
      on.down(0.98, 112, 154),
      side ? 11 : 12,
      IRON.deep,
      0.6,
      true,
    );
  // Over the head's shade: the first thing seen on it.
  const badge =
    star === undefined
      ? ""
      : sewn(drumStar(k, 8.8), on.spot(star, side ? 126 : 125.4));
  const collar = bronzeEdge(`M${l} 112Q${(l + r) / 2} 122.4 ${r} 112`, 3.4);
  return (
    (side
      ? k.form(coat, fill, sewnOn + headShade(k, PLATE, SHADE))
      : bodice(k, coat, fill, "", {
          fabric: PLATE,
          ink: INK,
          sewnOn,
          shade: SHADE,
        })) +
    collar +
    badge
  );
};
/** One hanging plate: a row of broad scales in a bright bronze binding. */
const tasset = (
  k: Kit,
  name: string,
  { skirt }: ArmorCut,
  [from, to]: readonly [number, number],
) => {
  const [top, foot] = [148, 164.6],
    edge = `${smooth(skirt.along(top, from, to, 5), false)}${smooth([...skirt.along(foot, from, to, 5)].reverse(), false).replace("M", "L")}Z`,
    mid = (from + to) / 2,
    half = (to - from) / 2;
  /** The scales of this plate alone, counted across it. */
  const own = drape(
    [top, foot].map((v) => {
      const a = skirt.spot(from, v),
        b = skirt.spot(to, v),
        c = skirt.spot(mid, v);
      return [v, a.x, b.x, c.y - (a.y + b.y) / 2] as const;
    }),
  );
  const tilt = (v: number, u: number) => skirt.spot(mid + half * u, v).y;
  const row = (v: number, tall: number, count: number) => {
    const at = (u: number, w: number) => {
      const { x } = own.spot(u, w);
      return `${x.toFixed(1)} ${tilt(w, u).toFixed(1)}`;
    };
    return Array.from({ length: count }, (_, i) => {
      const a = -1 + (2 * i) / count,
        b = a + 2 / count,
        m = (a + b) / 2;
      return `M${at(a, v)}L${at(a, v + tall * 0.6)}Q${at(a, v + tall)} ${at(m, v + tall)}Q${at(b, v + tall)} ${at(b, v + tall * 0.6)}L${at(b, v)}`;
    }).join("");
  };
  const scales = row(150.4, 9.4, 2);
  const { x: x1 } = own.spot(-1, 156),
    { x: x2 } = own.spot(1, 156);
  return k.form(
    edge,
    metal(k, name, x1, x2),
    line(scales, IRON.deep, 1.8) +
      `<path d="${scales}" transform="translate(-.8 -1.3)" fill="none" stroke="${IRON.lit}" stroke-width="1.1" opacity=".85"/>` +
      bronzeEdge(edge, 3.2) +
      // The one line of it that reads from afar.
      line(skirt.level(foot - 1.4, from, to), BRONZE.lit, 1.7),
  );
};
/**
 * Behind, one broad plate hangs from the coat over the root of the tail, on
 * the layer over the tail: it stays with the body, and the tail comes out from under it.
 */
const OVER_TAIL = drape([
  [138, 82, 120, 2.6],
  [166, 79, 123, 3.4],
]);
export const plateOverTail = (k: Kit) => {
  const [top, foot] = [138.6, 164.6],
    edge = OVER_TAIL.band(top, foot);
  return (
    k.form(
      edge,
      metal(k, "overTail", 80, 122),
      lacedScales(OVER_TAIL, top + 1.6, 8, 3) +
        bronzeEdge(edge, 3.2) +
        line(OVER_TAIL.level(foot - 1.4), BRONZE.lit, 1.7),
    ) +
    sewn(drumStar(k, 6.6), OVER_TAIL.spot(0, 151)) +
    [-0.5, 0.5]
      .map((u) => {
        const { x, y } = OVER_TAIL.spot(u, top);
        return (
          line(`M${x} ${y - 3}V${y + 3}`, INK, 4.6) +
          line(`M${x} ${y - 3}V${y + 3}`, LACE, 2.8)
        );
      })
      .join("")
  );
};
const gown = (k: Kit, dir: RedesignView, { gown, skirt }: ArmorCut) =>
  k.form(
    gown,
    clothFill(k, "gown", RED, [68, 156, 132, 166]),
    [-0.7, -0.39, 0.39, 0.7]
      .map((u, i) =>
        fold(k, `g${i}`, skirt.down(u, 146, 174, 3), i % 2 ? 5 : -5, RED, {
          depth: 0.6,
        }),
      )
      .join("") + hem(skirt.level(168.4), RED, BRONZE.base, BRONZE.lit, 1.5),
  );
/** The sash that holds the coat in, and the knot whose ends hang over a hip. */
const SASH = [146.6, 152.4] as const;
const sash = (k: Kit, { on, knot }: ArmorCut) => {
  const [v0, v1] = SASH,
    band = on.band(v0, v1, -1, 1),
    round =
      path(
        band,
        clothFill(k, "sash", RED, [70, 146, 130, 152]),
        ' stroke-width="1.7"',
      ) +
      line(on.level(v0 + 2.2, -0.9, 0.9), RED.deep, 1, 0.6) +
      line(on.level(v0 + 1.2, -0.8, 0.2), RED.light, 0.9, 0.8);
  if (knot === undefined) return round;
  const { x, y } = on.spot(knot, (v0 + v1) / 2);
  const end = (points: readonly Pt[], name: string) =>
    k.form(
      smooth(points),
      clothFill(k, name, RED, [x - 6, y, x + 8, y + 14]),
      line(`M${x} ${y + 2}L${x + 1} ${y + 14}`, RED.deep, 1.4, 0.45),
    );
  return (
    round +
    end(
      [
        [x - 1, y],
        [x - 6, y + 9],
        [x - 6.6, y + 16.6],
        [x - 0.4, y + 15],
        [x + 1.6, y + 7],
      ],
      "end1",
    ) +
    end(
      [
        [x, y],
        [x + 4.6, y + 7],
        [x + 5, y + 13.4],
        [x + 10.6, y + 11.4],
        [x + 8, y + 3.6],
      ],
      "end2",
    ) +
    path(
      `M${x - 4.6} ${y - 3}Q${x} ${y - 5} ${x + 4.6} ${y - 3}Q${x + 5.8} ${y} ${x + 4.4} ${y + 3.2}Q${x} ${y + 4.8} ${x - 4.4} ${y + 3.2}Q${x - 5.8} ${y} ${x - 4.6} ${y - 3}Z`,
      clothFill(k, "knot", RED, [x - 5, y - 3, x + 5, y + 3]),
      ' stroke-width="1.7"',
    ) +
    flat(`M${x - 2} ${y - 3}q-1 3 0 6q-2 -3 0 -6Z`, RED.deep, 0.6)
  );
};

export const armor =
  (dir: RedesignView): Piece =>
  (k) => {
    const cut = CUT[dir];
    return (
      gown(k, dir, cut) +
      cut.plates.map((plate, i) => tasset(k, `t${i}`, cut, plate)).join("") +
      coat(k, dir, cut) +
      sash(k, cut)
    );
  };
