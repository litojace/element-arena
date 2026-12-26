import { flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import { beads, goldLine, goldwork, tile } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { veil } from "../../vestment/veil";
import { INK, IVORY, WARE } from "./ware";

/**
 * Its hat is the pavilion on the mountain: a roof of glazed tiles with its
 * corners turned up and a gold bell on each. It has one roof more at every
 * stage. A silk veil hangs behind.
 */
interface Roof {
  /** Its eaves: how wide, and how high the middle of them hangs. */
  half: number;
  y: number;
  /** The ridge it runs up to. */
  top: number;
  neck: number;
}
const ROOFS: Record<1 | 2 | 3, readonly Roof[]> = {
  1: [{ half: 57, y: 76, top: 45, neck: 17 }],
  2: [
    { half: 58, y: 79, top: 60, neck: 26 },
    { half: 37, y: 57, top: 43, neck: 11 },
  ],
  3: [
    { half: 60, y: 81, top: 67, neck: 30 },
    { half: 44, y: 65, top: 55, neck: 20 },
    { half: 31, y: 52.4, top: 43, neck: 8 },
  ],
};
/** How far its corners turn up. */
const LIFT = 9;
const roof = (k: Kit, name: string, { half, y, top, neck }: Roof) => {
  const tip = y - LIFT,
    // Full at the shoulder, so the skull stays under it.
    bulge = (neck + half) / 2 + half * 0.1;
  const slope = `L${-half} ${tip}Q${-bulge} ${y - LIFT + 1} ${-neck} ${top}H${neck}Q${bulge} ${y - LIFT + 1} ${half} ${tip}`;
  const d = `M${-half} ${tip}${slope.slice(slope.indexOf("Q"))}Q${half * 0.72} ${y} 0 ${y}Q${-half * 0.72} ${y} ${-half} ${tip}Z`;
  const rows = [-0.8, -0.54, -0.28, 0, 0.28, 0.54, 0.8]
    .map(
      (t) =>
        `M${(neck * t).toFixed(1)} ${top}Q${(neck * t * 1.5).toFixed(1)} ${(top + y) / 2} ${(half * t).toFixed(1)} ${y + 2}`,
    )
    .join("");
  return (
    tile(k, name, d, WARE, {
      span: [-half * 0.6, top, half * 0.6, y],
      rim: 1.6,
      colored: true,
      inner:
        line(rows, WARE.pool, 3.4, 0.85) +
        line(rows, WARE.light, 1.1, 0.75) +
        flat(
          `M${-half} ${y + 2}Q0 ${y - 9} ${half} ${y + 2}Z`,
          WARE.pool,
          0.35,
        ),
    }) +
    goldLine(`M${-neck - 1} ${top}H${neck + 1}`, 3.4) +
    [-1, 1]
      .map(
        (way) =>
          line(
            `M${way * half} ${tip}q${way * 3.4} -1 ${way * 4} -5`,
            INK,
            4.6,
          ) +
          goldLine(`M${way * half} ${tip}q${way * 3.4} -1 ${way * 4} -5`, 1.8) +
          line(`M${way * half} ${tip}v5`, INK, 1.8) +
          beads([[way * half, tip + 6]], 2.4),
      )
      .join("")
  );
};
/** The story between two roofs, its lit windows. */
const story = (k: Kit, name: string, low: Roof, high: Roof) => {
  const half = Math.min(low.neck, high.half * 0.62);
  return tile(
    k,
    name,
    `M${-half} ${low.top + 1}V${high.y - 8}H${half}V${low.top + 1}Z`,
    WARE,
    {
      span: [-half, high.y - 8, half, low.top],
      rim: 1,
      inner: line(
        `M${-half * 0.5} ${low.top}V${high.y}M0 ${low.top}V${high.y}M${half * 0.5} ${low.top}V${high.y}`,
        "#ffd66b",
        3.4,
      ),
    },
  );
};
const pavilion = (k: Kit, stage: 1 | 2 | 3) => {
  const roofs = ROOFS[stage],
    { top } = roofs[roofs.length - 1]!;
  return (
    goldwork(
      k,
      "spire",
      `M-5 ${top}Q-5 ${top - 4} -2 ${top - 5}Q-6 ${top - 10} 0 ${top - 15}Q6 ${top - 10} 2 ${top - 5}Q5 ${top - 4} 5 ${top}Z`,
      [-5, top - 14, 5, top],
    ) +
    roofs
      .map((one, i) => {
        const above = roofs[i + 1];
        return (
          roof(k, `roof${i}`, one) +
          (above ? story(k, `story${i}`, one, above) : "")
        );
      })
      .join("")
  );
};
/** A band under the eaves, on the brow. */
const BAND = {
  down: "M56 84Q59 75 70 73H130Q141 75 144 84Q124 76.4 100 76.4Q76 76.4 56 84Z",
  left: "M55 84Q58 75 68 73H132Q142 76 145.6 86Q124 77 100 76.6Q76 76.4 55 84Z",
  up: "M54 88Q58 75 70 72H130Q142 75 146 88Q124 80 100 80Q76 80 54 88Z",
};
/** Its halo, from Stage II, over the spire. */
const HALO: Record<2 | 3, Halo> = {
  2: { x: 100, y: 16.4, rx: 22, ry: 4, light: WARE.light, ink: INK },
  3: { x: 100, y: 16.6, rx: 29, ry: 4.3, light: WARE.light, ink: INK },
};
const glory = (k: Kit, stage: 2 | 3) => {
  const h = HALO[stage];
  return (
    halo(h, 3.4) +
    (stage < 3 ? [0] : [-0.76, 0, 0.76])
      .map((t, i) => stone(k, `hs${i}`, WARE, onHalo(h, t), 2.4))
      .join("")
  );
};
/** A pair of peaks and the sun between them, worked down the veil. */
const SCROLL =
  goldLine("M74 116L88 94L98 108L110 88L127 116", 2) +
  goldLine("M97 86a6 6 0 1 1 0.1 0Z", 1.4) +
  line("M70 121Q77 117 84 121T98 121T112 121T126 121", WARE.glaze, 2);

/** Below the eaves: what is over them is inside the hat. */
const FACE = "M0 72H200V220H0Z";
export const headgear = ({ dir, stage }: TailorView): TailoredLayers => ({
  head: {
    keep: dir === "up" ? "" : FACE,
    over: (k) =>
      (dir === "down"
        ? ""
        : veil(k, dir, {
            silk: IVORY,
            edge: WARE.glaze,
            light: WARE.light,
            worked: SCROLL,
          })) +
      goldwork(k, "band", BAND[dir], [62, 72, 138, 84]) +
      group(pavilion(k, stage as 1 | 2 | 3), "translate(100 0)"),
  },
  // Its sprout is planted in the staff.
  flame: {
    keep: "",
    ...(stage > 1 && { over: (k) => glory(k, stage as 2 | 3) }),
  },
});
