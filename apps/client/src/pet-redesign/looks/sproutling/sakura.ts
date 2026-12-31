import { deep, fill, lit, stroke } from "../../kit";
import { sprig } from "../../leaf";
import { put } from "../around";
import { blossom, petal } from "../flower";
import type { LookDraw, SkinLook } from "../look";
import { onBody } from "./wrap";

/** Fallen petals on its coat: where round it, how high, how they lie. */
const FALLEN = [
  [-60, 34, 30],
  [66, 30, 60],
  [108, -16, 24],
  [-108, 2, 70],
  [150, 32, 50],
  [-156, 14, 16],
  [168, -20, 78],
  [-128, -34, 40],
] as const;

/** Sakura Bud: its two leaves are cherry petals round an open blossom. */
const draw: LookDraw = (p, view) => {
  const { accent, body } = p.c;
  const pale = "#fff1f5";
  const at = onBody(view);
  return {
    body: {
      marks: FALLEN.map(([lon, lat, turn]) => {
        const s = at(lon, lat);
        return s.z < 0.12
          ? ""
          : put(fill(petal(9.6, 4.4), pale, 0.92), s.x - 4.4 * s.wide, s.y, {
              turn,
              sx: Math.max(0.5, s.wide),
              sy: 1,
            });
      }).join(""),
    },
    instead: {
      top: sprig(p, view, {
        y: 33,
        leaf: (x, y, [long, half, up], dir) => {
          const l = long * 0.98,
            h = half * 1.12;
          const d = petal(l, h);
          return `<g transform="translate(${x} ${y}) scale(${dir} 1) rotate(${-up - 2})">${
            fill(d, pale) +
            // Its foot blushes, and fades out along its veins.
            fill(
              `M0 0C${l * 0.12} ${-h * 1.05} ${l * 0.34} ${-h * 1.1} ${l * 0.44} ${-h * 0.5}Q${l * 0.62} 0 ${l * 0.44} ${h * 0.5}C${l * 0.34} ${h * 1.1} ${l * 0.12} ${h * 1.05} 0 0Z`,
              body,
            ) +
            fill(
              `M0 0Q${l * 0.4} ${h * 0.5} ${l * 0.97} ${h * 0.5}C${l * 0.6} ${h * 1.4} ${l * 0.12} ${h * 1.05} 0 0Z`,
              lit(body, 0.1),
              0.75,
            ) +
            stroke(
              `M${l * 0.12} 0H${l * 0.7}M${l * 0.2} ${-h * 0.2}Q${l * 0.4} ${-h * 0.6} ${l * 0.62} ${-h * 0.62}M${l * 0.2} ${h * 0.2}Q${l * 0.4} ${h * 0.6} ${l * 0.62} ${h * 0.62}`,
              accent,
              1,
              0.6,
            ) +
            stroke(d, p.line, 1.8)
          }</g>`;
        },
        middle: (x, y) =>
          blossom(p, x, y - 3, 10.4, {
            color: lit(accent, 0.42),
            heart: deep(accent),
            flat: 0.9,
            w: 1.4,
          }),
      }),
    },
  };
};
export const sakura: SkinLook = { draw };
