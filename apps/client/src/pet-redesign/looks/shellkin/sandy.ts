import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, f, fill, lit, oval, stroke } from "../../kit";
import type { LookDraw, SkinLook } from "../look";
import { domeOf, onDome, overDome } from "./dome";

const STAR = "#ff9a62";
/** A starfish, five soft arms, (0, 0) its middle. */
function starfish(p: BodyPaint, r: number) {
  const pt = (a: number, d: number) => {
    const t = ((a - 90) * Math.PI) / 180;
    return `${f(Math.cos(t) * d)} ${f(Math.sin(t) * d)}`;
  };
  let d = "",
    veins = "";
  for (let i = 0; i < 5; i++) {
    const a = i * 72;
    d += `${i ? "L" : "M"}${pt(a - 12, r * 0.9)}Q${pt(a, r * 1.18)} ${pt(a + 12, r * 0.9)}Q${pt(a + 22, r * 0.46)} ${pt(a + 36, r * 0.46)}Q${pt(a + 50, r * 0.46)} ${pt(a + 60, r * 0.9)}`;
    veins += `M${pt(a, r * 0.2)}L${pt(a, r * 0.8)}`;
  }
  return (
    oval(1, 1.6, r * 0.9, r * 0.86, deep("#b0894a"), 0.45) +
    `<path d="${d}Z" fill="${STAR}" stroke="${p.line}" stroke-width="1.7" stroke-linejoin="round"/>` +
    stroke(veins, lit(STAR, 0.8), 1.7) +
    oval(0, 0, r * 0.17, r * 0.17, lit(STAR, 0.8))
  );
}
/** Where it holds on, and how big: high on the shell's back. */
const HELD: Record<BodyView, readonly [number, number, number, number]> = {
  front: [70.6, 42, 7, 20],
  front3q: [68, 44, 8.4, 14],
  side: [51, 48, 9.6, 6],
  back3q: [46, 48, 10.4, -8],
  back: [50, 48, 11, 0],
};

/** Sandy: a scallop's ribs for a shell, the tide's marks on its rim. */
const draw: LookDraw = (p, view) => {
  const { x, half } = domeOf(view);
  const sand = lit(p.c.accent, 0.42);
  let ribs = "",
    lights = "";
  for (let i = -5.5; i <= 5.5; i++)
    ribs += `M${f(50 + i * 1.1)} 27Q${f(50 + i * 7)} 40 ${f(50 + i * 6.7)} 78`;
  for (let i = -5; i <= 5; i++)
    lights += `M${f(50 + i * 1.6 - 0.6)} 33Q${f(50 + i * 6.4 - 0.8)} 43 ${f(50 + i * 6.6 - 1)} 62`;
  const waves = (y: number) =>
    Array.from({ length: 9 }, (_, i) => {
      const n = -1.05 + i * 0.26;
      return `M${f(x + n * half)} ${f(y - 6 * n * n)}q${f(half * 0.07)} -2.4 ${f(half * 0.14)} -0.2`;
    }).join("");
  const [sx, sy, r, turn] = HELD[view];
  return {
    body: {
      shell: {
        dome: sand,
        smooth: true,
        on: overDome(
          view,
          fill("M0 60Q50 70 100 60V80H0Z", p.c.accent, 0.35) +
            stroke(ribs, p.c.accent, 2.6) +
            stroke(lights, lit(sand, 0.9), 2.3, 0.75),
        ),
        rim: lit(p.c.belly, 0.2),
        onRim: stroke(waves(78) + waves(82), p.c.accent, 1.4, 0.7),
      },
    },
    on: { body: onDome(view, starfish(p, r), sx, sy, { turn }) },
  };
};
export const sandy: SkinLook = { draw };
