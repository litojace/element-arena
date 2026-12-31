import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, fabric } from "../../fabric";
import { fading } from "../../folds";
import type { Kit } from "../../types";
import { spark } from "../props/firecrackers";
import { GOLD, INK, SCARLET } from "./cloth";

/**
 * A round padded cap made like the end of a firecracker: straight red sides, a
 * gold band at each end, the paper folded in on top and a fuse alight.
 */
interface Fit {
  /** Its sides, foot first, and how far each end bows. */
  foot: readonly [left: Pt, right: Pt];
  top: readonly [left: Pt, right: Pt];
  bow: readonly [foot: number, top: number];
}
const FIT: Record<RedesignView, Fit> = {
  down: {
    foot: [
      [66, 70],
      [134, 70],
    ],
    top: [
      [72, 45],
      [128, 45],
    ],
    bow: [-8, 6],
  },
  left: {
    foot: [
      [69, 66],
      [131, 73],
    ],
    top: [
      [76, 42],
      [129, 46],
    ],
    bow: [-7, 6],
  },
  up: {
    foot: [
      [66, 70],
      [134, 70],
    ],
    top: [
      [72, 45],
      [128, 45],
    ],
    bow: [9, 6],
  },
};
const GILT = fabric("silk", GOLD.gold, { light: GOLD.lit, deep: "#9a5a14" });
export const cap = (dir: RedesignView) => (k: Kit) => {
  const {
    foot: [fl, fr],
    top: [tl, tr],
    bow: [footBow, topBow],
  } = FIT[dir];
  /** Across it, `t` of the way up from the foot. */
  const across = (t: number): Pt[] => {
    const mix = (a: Pt, b: Pt): Pt => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
    ];
    const l = mix(fl, tl),
      r = mix(fr, tr),
      bow = footBow + (topBow - footBow) * t;
    return [0, 0.25, 0.5, 0.75, 1].map((u): Pt => [
      +(l[0] + (r[0] - l[0]) * u).toFixed(1),
      +(l[1] + (r[1] - l[1]) * u + bow * 4 * u * (1 - u)).toFixed(1),
    ]);
  };
  const band = (from: number, to: number) =>
    `${smooth(across(from), false)}${smooth([...across(to)].reverse(), false).replace("M", "L")}Z`;
  const cx = (tl[0] + tr[0]) / 2,
    cy = (tl[1] + tr[1]) / 2,
    rx = (tr[0] - tl[0]) / 2;
  const lid = `M${tl.join(" ")}Q${cx - rx * 0.6} ${cy - 9} ${cx} ${cy - 9}Q${cx + rx * 0.6} ${cy - 9} ${tr.join(" ")}Q${cx} ${cy + topBow * 2} ${tl.join(" ")}Z`;
  // It leans to one side, so from behind to the other.
  const lean = dir === "up" ? -1 : 1,
    fuse = `M${cx} ${cy - 1}Q${cx - lean * 2} ${cy - 11} ${cx + lean * 5} ${cy - 14}`;
  const light: readonly [number, number, number, number] = [
    fl[0],
    60,
    fr[0],
    64,
  ];
  return (
    k.form(
      band(0, 1),
      clothFill(k, "cap", SCARLET, light),
      fading(
        k,
        "capfar",
        [
          [tr[0] + 2, tr[1]],
          [fr[0] + 1, (tr[1] + fr[1]) / 2],
          [fr[0] + 2, fr[1] + 2],
        ],
        -16,
        SCARLET.deep,
        0.6,
        true,
      ) +
        `<path d="${band(-0.05, 0.24)}" fill="${clothFill(k, "gilt", GILT, light)}"/>` +
        `<path d="${band(0.82, 1.05)}" fill="${clothFill(k, "gilt", GILT, light)}"/>` +
        line(
          smooth(across(0.24), false) + smooth(across(0.82), false),
          SCARLET.deep,
          1.2,
          0.7,
        ),
    ) +
    k.form(
      lid,
      "#ef5a48",
      // The paper's folds, drawn in to the fuse.
      line(
        [-0.62, 0, 0.62]
          .map(
            (u) =>
              `M${cx} ${cy - 1}L${cx + rx * u} ${cy - 8}M${cx} ${cy - 1}L${cx + rx * u} ${cy + 8}`,
          )
          .join(""),
        SCARLET.deep,
        1.2,
        0.45,
      ),
    ) +
    line(fuse, INK, 4.4) +
    line(fuse, "#f1dcae", 2.2) +
    spark(cx + lean * 6, cy - 16, 4.6)
  );
};
