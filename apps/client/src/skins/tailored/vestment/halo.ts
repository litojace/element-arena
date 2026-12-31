import { line } from "../../../champion-redesign/kit";
import { goldLine } from "./porcelain";

/**
 * An angel's halo: a gold ring floating over the head, its light under it.
 * Nothing on the head may reach it (the owner, 14 Dec): its place is over the
 * tallest thing there. The near arc lies over the far one. `data-halo` marks
 * it for the test that holds it there.
 */
export interface Halo {
  x: number;
  y: number;
  rx: number;
  ry: number;
  light: string;
  ink: string;
}
const ring = ({ x, y, rx, ry }: Halo) =>
  `M${x - rx} ${y}A${rx} ${ry} 0 1 1 ${x + rx} ${y}A${rx} ${ry} 0 1 1 ${x - rx} ${y}Z`;
export const halo = (h: Halo, width = 3.6) => {
  const d = ring(h);
  const art =
    line(d, h.light, width + 7, 0.4) +
    line(d, h.ink, width + 3.2) +
    goldLine(d, width - 0.6) +
    line(
      `M${h.x - h.rx * 0.7} ${h.y + h.ry * 0.72}Q${h.x - h.rx * 0.3} ${h.y + h.ry * 1.02} ${h.x} ${h.y + h.ry}`,
      "#ffffff",
      1.4,
      0.95,
    );
  return `<g data-halo="1">${art}</g>`;
};
/** Points on its near arc, `t` from -1 (left end) to 1. */
export const onHalo = (h: Halo, t: number, near = true) =>
  [
    +(h.x + h.rx * t).toFixed(1),
    +(h.y + (near ? 1 : -1) * h.ry * Math.sqrt(1 - t * t)).toFixed(1),
  ] as const;
