import type { BodyPaint } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, lit, oval, stroke } from "../../kit";
import type { LookDraw, SkinLook } from "../look";
import { domeOf, onDome } from "./dome";

const STONE = "#8f9487";
/** A fern: fronds curling out from (0, 0). */
function fern(p: BodyPaint) {
  const c = lit(p.c.body, 0.18);
  const frond = (dir: 1 | -1, long: number, up: number) => {
    const [tx, ty] = [dir * long, -up];
    const [mx, my] = [dir * long * 0.25, -up * 1.05];
    const d = `M0 0Q${f(mx)} ${f(my)} ${f(tx)} ${f(ty)}`;
    const at = (t: number) => [
      2 * (1 - t) * t * mx + t * t * tx,
      2 * (1 - t) * t * my + t * t * ty,
    ];
    let leaves = "";
    for (let i = 1; i <= 6; i++) {
      const [x, y] = at(i / 6.4);
      const l = 5.4 * Math.sin((i / 6.6) * Math.PI * 0.82 + 0.3);
      leaves += `M${f(x!)} ${f(y!)}q${f(dir * l * 0.2)} ${f(-l)} ${f(dir * l * 0.9)} ${f(-l * 0.9)}M${f(x!)} ${f(y!)}q${f(dir * l * 0.7)} ${f(l * 0.2)} ${f(dir * l * 0.8)} ${f(l * 0.8)}`;
    }
    return (
      stroke(leaves + d, p.line, 4.6) +
      stroke(leaves, c, 2.5) +
      stroke(d, lit(p.c.body, 0.6), 1.7)
    );
  };
  return frond(-1, 14, 13) + frond(1, 15, 11) + frond(1, 5, 18);
}
/** A mushroom, its foot at (0, 0). */
const mushroom = (p: BodyPaint, r: number) =>
  `<path d="M${f(-r * 0.32)} 0Q${f(-r * 0.2)} ${f(-r * 0.7)} ${f(-r * 0.3)} ${f(-r * 1.2)}H${f(r * 0.3)}Q${f(r * 0.24)} ${f(-r * 0.7)} ${f(r * 0.4)} 0Q0 ${f(r * 0.2)} ${f(-r * 0.32)} 0Z" fill="#fff3dc" stroke="${p.line}" stroke-width="1.5"/>` +
  `<path d="M${-r} ${f(-r)}C${-r} ${f(-r * 2.1)} ${r} ${f(-r * 2.1)} ${r} ${f(-r)}Q0 ${f(-r * 0.62)} ${-r} ${f(-r)}Z" fill="${mix(p.c.trim, "#c4532f", 0.62)}" stroke="${p.line}" stroke-width="1.7" stroke-linejoin="round"/>` +
  oval(-r * 0.36, -r * 1.38, r * 0.22, r * 0.17, "#fff3dc") +
  oval(r * 0.3, -r * 1.22, r * 0.18, r * 0.14, "#fff3dc") +
  oval(r * 0.02, -r * 1.62, r * 0.12, r * 0.08, "#fff3dc");

/** Moss Stone: a boulder that sat still so long a garden grew on it. */
const draw: LookDraw = (p, view) => {
  const { x, half, top } = domeOf(view);
  const at = (n: number) => f(x + n * half);
  const moss = lit(p.c.accent, 0.3);
  const shaggy = `M${at(-1.2)} 24H${at(1.2)}V${f(top + 20)}Q${at(1.02)} ${f(top + 27)} ${at(0.86)} ${f(top + 18)}Q${at(0.74)} ${f(top + 14)} ${at(0.62)} ${f(top + 19)}Q${at(0.5)} ${f(top + 25)} ${at(0.38)} ${f(top + 15)}Q${at(0.24)} ${f(top + 10)} ${at(0.12)} ${f(top + 15)}Q${at(-0.02)} ${f(top + 21)} ${at(-0.16)} ${f(top + 14)}Q${at(-0.3)} ${f(top + 10)} ${at(-0.42)} ${f(top + 17)}Q${at(-0.56)} ${f(top + 26)} ${at(-0.7)} ${f(top + 18)}Q${at(-0.86)} ${f(top + 14)} ${at(-1.2)} ${f(top + 28)}Z`;
  // The old plates, worn down to cracks.
  const crack = `M${at(-0.42)} ${f(top + 14)}L${at(-0.5)} ${f(top + 23)}L${at(-0.36)} ${f(top + 28)}L${at(-0.44)} 74M${at(-0.5)} ${f(top + 23)}L${at(-0.96)} ${f(top + 26)}M${at(0.38)} ${f(top + 12)}L${at(0.46)} ${f(top + 21)}L${at(0.34)} ${f(top + 27)}L${at(0.48)} 74M${at(0.46)} ${f(top + 21)}L${at(1)} ${f(top + 24)}M${at(-0.36)} ${f(top + 28)}Q${at(0)} ${f(top + 24)} ${at(0.34)} ${f(top + 27)}`;
  return {
    body: {
      shell: {
        dome: STONE,
        smooth: true,
        on:
          oval(
            x - half * 0.4,
            top + 18,
            half * 0.56,
            13,
            lit(STONE, 0.5),
            0.75,
          ) +
          [
            [-0.72, 31, 2],
            [0.14, 33, 1.7],
            [0.72, 30, 2.3],
            [-0.12, 25, 1.3],
            [0.3, 22, 1.2],
          ]
            .map(([n, y, r]) =>
              oval(x + n! * half, top + y!, r!, r! * 0.7, deep(STONE), 0.5),
            )
            .join("") +
          stroke(crack, mix(deep(STONE), p.line, 0.5), 1.7, 0.85) +
          fill(shaggy, moss) +
          stroke(shaggy, deep(p.c.accent), 1.5, 0.8) +
          [
            [-0.5, 8],
            [-0.14, 6],
            [0.26, 7],
            [0.6, 11],
          ]
            .map(([n, y]) =>
              stroke(
                `M${at(n!)} ${f(top + y!)}q1.6 2.4 3.2 0`,
                lit(moss, 0.7),
                1.4,
                0.8,
              ),
            )
            .join(""),
        rim: mix(STONE, p.c.belly, 0.45),
      },
    },
    behind: { body: onDome(view, fern(p), 60, 30, { size: 0.86 }) },
    on: {
      body:
        onDome(view, mushroom(p, 6.4), 35, 34.6, { turn: -12 }) +
        onDome(view, mushroom(p, 4.4), 45, 31.4, { turn: 4 }),
    },
  };
};
export const mossStone: SkinLook = { draw };
