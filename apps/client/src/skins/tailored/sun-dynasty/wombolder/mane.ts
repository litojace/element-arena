import {
  flat,
  line,
  mirrored,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit, TailoredLayers } from "../../types";
import { browRun } from "../circlet";
import { headGrown } from "../head-cloth";
import { GOLD, LAPIS } from "../metal";
import { HIDE, INK, MANE } from "./cloth";

/**
 * A lion's mane worn as a hood: thick locks all round the face, a second ring
 * over the first, two round ears on top and a striped band along the brow.
 */
interface Ring {
  at: Pt;
  rx: number;
  ry: number;
  /** How far a lock stands out past the ring. */
  out: number;
  locks: number;
  /** In degrees from the top, clockwise. */
  from: number;
  to: number;
}
const n = (v: number) => +v.toFixed(1);
/** Each lock a soft point that leans down with its own weight. */
const locks = ({ at: [cx, cy], rx, ry, out, locks: count, from, to }: Ring) => {
  const spot = (deg: number, by: number): Pt => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [n(cx + Math.cos(a) * (rx + by)), n(cy + Math.sin(a) * (ry + by))];
  };
  const step = (to - from) / count,
    start = spot(from, 0);
  let d = `M${start.join(" ")}`;
  for (let i = 0; i < count; i++) {
    const a = from + i * step,
      sag = Math.sin((((a + step / 2) % 360) * Math.PI) / 180) * step * 0.22;
    d += `Q${spot(a + step * 0.16, out * 0.9).join(" ")} ${spot(a + step * 0.5 + sag, out).join(" ")}Q${spot(a + step * 0.9, out * 0.6).join(" ")} ${spot(a + step, 0).join(" ")}`;
  }
  return d;
};
const strands = (ring: Ring) =>
  locks({ ...ring, rx: ring.rx - 6, ry: ring.ry - 6, out: ring.out * 0.8 });
/** One ring of locks; its ends run out under the ring that lies on it. */
const tuft = (k: Kit, name: string, ring: Ring) => {
  const d = locks(ring);
  return k.form(
    `${d}Z`,
    clothFill(k, name, MANE, [66, 50, 142, 126]),
    line(strands(ring), MANE.deep, 1.6, 0.7) +
      `<g transform="translate(-1 -1.2)">${line(strands(ring), MANE.light, 1.1, 0.65)}</g>`,
    { outline: d },
  );
};
const rings = (k: Kit, made: readonly Ring[]) =>
  made.map((ring, i) => tuft(k, `mane${i}`, ring)).join("");
const ear = (k: Kit) =>
  k.form(
    "M116 48Q117 33 129 31.6Q141.4 32.4 141 46Q139.6 56 130 58Q120 57 116 48Z",
    clothFill(k, "lionear", MANE, [118, 34, 140, 54]),
    flat(
      "M121.4 48Q122.4 39 129.4 38Q136.6 39 136 46.6Q134.6 52.4 129 53.4Q123.4 52.6 121.4 48Z",
      "#f7c6a0",
    ) + line("M122.4 46Q123.4 40 129.4 39", MANE.deep, 1.3, 0.7),
  );
/**
 * The rings in each view, the lowest first. From the front they stand behind
 * the face and leave the chin free for the collar; from behind they hang in
 * rows from the crown.
 */
const RINGS: Record<RedesignView, readonly Ring[]> = {
  down: [
    { at: [100, 86], rx: 46, ry: 40, out: 17, locks: 13, from: -138, to: 138 },
    { at: [100, 86], rx: 42, ry: 36, out: 11, locks: 12, from: -128, to: 128 },
  ],
  left: [
    { at: [127, 86], rx: 20, ry: 36, out: 10.6, locks: 13, from: 0, to: 360 },
    { at: [126, 80], rx: 14, ry: 30, out: 13, locks: 6, from: 30, to: 214 },
    { at: [124, 70], rx: 11, ry: 24, out: 12, locks: 5, from: 40, to: 214 },
  ],
  up: [
    { at: [100, 86], rx: 45, ry: 38, out: 16, locks: 15, from: 0, to: 360 },
    { at: [100, 76], rx: 40, ry: 34, out: 14, locks: 8, from: 62, to: 298 },
    { at: [100, 64], rx: 34, ry: 28, out: 13, locks: 7, from: 66, to: 294 },
    { at: [100, 54], rx: 24, ry: 20, out: 12, locks: 5, from: 72, to: 288 },
  ],
};
/** The brow's band: gold and lapis by turns. */
const band = (k: Kit, dir: RedesignView) => {
  const d = smooth(browRun(dir, 3), false),
    at = (wide: number, color: string, extra = "") =>
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="butt"${extra}/>`;
  return k.cut(
    at(12, INK) +
      at(8.4, GOLD.base) +
      at(8.4, LAPIS, ' stroke-dasharray="5 5"') +
      `<g transform="translate(0 -3.2)">${at(1.2, GOLD.lit)}</g>` +
      `<g transform="translate(0 3.4)">${at(1.6, GOLD.deep)}</g>`,
    headGrown(dir, 3.4),
  );
};
const crown = (k: Kit, dir: RedesignView) => {
  const run = browRun(dir, 3),
    above = `${smooth(run, false)}V10H20V${run[0][1]}Z`,
    shape = headGrown(dir, 3.4);
  return k.cut(
    k.form(
      shape,
      clothFill(k, "lioncrown", HIDE, [62, 48, 138, 74]),
      line(
        "M100 40V70M86 42Q83 54 84 72M114 42Q117 54 116 72M72 48Q66 60 67 76M128 48Q134 60 133 76",
        MANE.deep,
        1.5,
        0.55,
      ),
    ),
    above,
  );
};
export const mane = (dir: RedesignView): TailoredLayers => {
  const pair = (k: Kit) => {
    const right = ear(k);
    return right + mirrored(right);
  };
  const front = (k: Kit) => crown(k, dir) + band(k, dir);
  if (dir === "left")
    return {
      head: {
        over: (k) =>
          front(k) +
          rings(k, RINGS.left) +
          `<g transform="translate(-18 3)">${ear(k)}</g>`,
      },
    };
  return {
    head:
      dir === "up"
        ? { over: (k) => pair(k) + rings(k, RINGS.up) }
        : { under: (k) => rings(k, RINGS.down) + pair(k), over: front },
  };
};
