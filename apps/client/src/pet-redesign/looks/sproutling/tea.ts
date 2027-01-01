import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { f, form, lit, oval, shade, stroke } from "../../kit";
import { CROWN, leaf } from "../../leaf";
import { HEAD_X, TURN } from "../../sproutling-place";
import type { LookDraw, SkinLook } from "../look";
import { below, onBody } from "./wrap";

const CUP = "#fffaf0";
const GLAZE = "#3f7f73";
/** The cup's handle: where round it, as the leaves' own left. */
const HANDLE = 90;

function handle(p: BodyPaint, view: BodyView) {
  const a = ((HANDLE + TURN[view]) * Math.PI) / 180;
  const [s, z] = [Math.sin(a), Math.cos(a)];
  // From its root on the cup's wall, out and back in.
  const at = (out: number) => f(s * (15.6 + out));
  const d =
    Math.abs(s) < 0.2
      ? "M0 -11V1"
      : `M${at(0)} -11.4C${at(8)} -13.6 ${at(9.4)} -2.4 ${at(-2.4)} -1.4`;
  return {
    svg: stroke(d, p.line, 6) + stroke(d, CUP, 3) + stroke(d, GLAZE, 1, 0.6),
    near: z > 0.1,
  };
}
/** A tea cup standing on its foot at (0, 0), its leaves growing in the tea. */
function cup(p: BodyPaint, view: BodyView, leaves: string) {
  const grip = handle(p, view);
  const bowl =
    "M-18 -16C-18 -5 -13 1 -8 2.6Q0 4.6 8 2.6C13 1 18 -5 18 -16Q0 -10.4 -18 -16Z";
  return (
    (grip.near ? "" : grip.svg) +
    // Its foot.
    `<path d="M-9 1Q0 4 9 1L9.6 4.4Q0 8 -9.6 4.4Z" fill="${mix(CUP, p.line, 0.12)}" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<ellipse cy="-16" rx="18" ry="4.8" fill="${CUP}" stroke="${p.line}" stroke-width="1.7"/>` +
    oval(0, -15.4, 15.6, 3.6, "#8db83a") +
    oval(-3, -15.6, 8, 1.7, "#c5de72", 0.9) +
    leaves +
    form(
      p,
      "cup",
      bowl,
      CUP,
      stroke("M-19 -8.4Q0 -1.6 19 -8.4", GLAZE, 3.4) +
        stroke("M-19 -4.4Q0 2.2 19 -4.4", GLAZE, 1.1, 0.8) +
        shade([-5, -8, 19, 13], mix(CUP, p.line, 0.5), 0.3) +
        stroke("M-13.6 -10.4Q-13 -6 -11 -3.4", "#ffffff", 2, 0.95),
      { w: 1.7 },
    ) +
    stroke("M-17 -14.6Q0 -9 17 -14.6", "#ffffff", 1.2, 0.9) +
    (grip.near ? grip.svg : "")
  );
}
/** The tea's rows on the hill of its body: rounded hedges, one over another. */
function rows(p: BodyPaint, view: BodyView) {
  const at = onBody(view);
  const c = p.c.accent;
  return [-20, -44]
    .map((lat, row) => {
      const n = 14;
      const bushes = Array.from({ length: n }, (_, i) =>
        at((360 * (i + row / 2)) / n, lat),
      ).filter((s) => s.z > -0.1);
      return (
        below(view, lat, mix(c, p.c.body, row ? 0.1 : 0.34)) +
        bushes
          .map((s) => {
            const y = f(s.y + s.z * 4),
              x = f(50 + (s.x - 50) * 1.08);
            return (
              oval(
                x,
                y,
                1.6 + 4.6 * s.wide,
                4.4,
                mix(c, p.c.body, row ? 0.1 : 0.34),
              ) +
              oval(x - 0.8, y - 1.6, 0.6 + 2.6 * s.wide, 1.5, lit(c, 0.5), 0.85)
            );
          })
          .join("")
      );
    })
    .join("");
}

/** Tea Garden: a cup of matcha for a hat, its leaves growing in the tea. */
const draw: LookDraw = (p, view) => {
  const { l, r } = CROWN[view];
  const sprig = ([long, half]: readonly number[], dir: 1 | -1) =>
    leaf(p, 0, -15, {
      long: long! * 0.72,
      half: half! * 0.8,
      up: 48,
      dir,
      arch: 4.4,
      w: 1.6,
    });
  const steam = "M11 -19C7 -23 15 -26 11.4 -31C9.4 -34 12 -36.6 14 -37.4";
  return {
    body: { marks: rows(p, view) },
    instead: {
      top: `<g class="pet-sprout" transform="translate(${HEAD_X[view]} 39.4)">${
        stroke(steam, "#ffffff", 3.4, 0.85) + stroke(steam, "#e3f0d8", 1.2, 0.9)
      }${cup(p, view, sprig(l, -1) + sprig(r, 1) + leaf(p, 0, -14, { long: 13, half: 4, up: 90, dir: 1, veins: false, w: 1.5 }))}</g>`,
    },
  };
};
export const teaGarden: SkinLook = { draw };
