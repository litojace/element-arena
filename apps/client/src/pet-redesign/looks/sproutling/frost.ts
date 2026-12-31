import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { sprig } from "../../leaf";
import type { LookDraw, SkinLook } from "../look";
import { scatter } from "./wrap";

/** A leaf of clear ice, cut in facets round a white core, along x. */
function iceLeaf(p: BodyPaint, l: number, h: number) {
  const c = p.c.accent;
  const at = (x: number, y: number) => `${f(l * x)} ${f(h * y)}`;
  const d = `M0 0L${at(0.24, -0.9)}L${at(0.6, -1.04)}L${at(1.08, -0.1)}L${at(0.6, 0.86)}L${at(0.24, 0.72)}Z`;
  return (
    fill(d, lit(c, 0.62)) +
    fill(
      `M0 0L${at(0.24, -0.9)}L${at(0.6, -1.04)}L${at(0.56, -0.36)}L${at(0.26, -0.24)}Z`,
      "#e9f8ff",
    ) +
    fill(
      `M0 0L${at(0.26, 0.3)}L${at(0.56, 0.3)}L${at(1.08, -0.1)}L${at(0.6, 0.86)}L${at(0.24, 0.72)}Z`,
      lit(c, 0.2),
    ) +
    fill(
      `M0 0L${at(0.26, -0.24)}L${at(0.56, -0.36)}L${at(1.08, -0.1)}L${at(0.56, 0.3)}L${at(0.26, 0.3)}Z`,
      "#ffffff",
      0.96,
    ) +
    stroke(
      `M${at(0.24, -0.9)}L${at(0.26, -0.24)}M${at(0.6, -1.04)}L${at(0.56, -0.36)}M${at(0.6, 0.86)}L${at(0.56, 0.3)}M${at(0.24, 0.72)}L${at(0.26, 0.3)}`,
      lit(c, 0.35),
      0.9,
    ) +
    stroke(d, p.line, 1.7)
  );
}
/** The snow that has settled on its head, melting down in drips. */
const SNOW: Record<BodyView, string> = {
  front:
    "M29.6 50C29 43 36 35.4 50 35C64 35.4 71 43 70.4 50C70 54 66.6 54 65.8 50.6C65 47.6 61.6 47.4 60.4 49.6C59 52.4 55.6 51.8 54.8 49C54 46.8 50.4 46.8 49.4 49C48 52.6 43.6 52.6 42.4 49.6C41.4 47.2 38 47.4 36.6 50.4C34.6 55.4 30 54.6 29.6 50Z",
  front3q:
    "M29.6 49C30 42 37 35.4 50 35C64 35.4 71.4 43 71.8 53C71.6 58.4 67 58.6 66 54C65 50.4 61.4 50 60 52C58.4 54 55.4 52.6 54.6 49.6C53.6 47 49.8 46.8 48.4 49C46.8 51.8 43 51 42 48.6C41 46.4 37.6 46.6 36.4 49C34.6 52.6 30 52.6 29.6 49Z",
  side: "M31.6 50C33 42 41 35 53 35C66 35.4 74 44 74.8 57C74.6 62.4 69.6 62.4 68.8 57.6C68 54 64 53.6 62.8 56C61 59 57.4 57.6 56.8 53.6C56 50 51.6 49.4 50 52C48 54.6 44.4 53 44 49.8C43.4 47 39.6 47 38 49.6C36 52.6 31.6 53 31.6 50Z",
  back3q:
    "M27.6 56C27.6 45 36 35.4 50 35C64 35.4 72 43 72.4 52C72 57.6 67.6 57.6 66.6 53.4C65.6 50.4 61.4 50.2 60.2 53C58.6 58.4 54 58 53 53.6C52 50.2 48 50.2 46.8 53.6C45 60.4 40 60 39 54.6C38 51.6 34.8 52 34 56.4C32.6 61 27.8 60.6 27.6 56Z",
  back: "M27.4 54C28 44 36 35.4 50 35C64 35.4 72 44 72.6 54C72.4 60 67.6 60 66.4 55C65.4 51.6 61.6 51.6 60.6 54.6C59 60.6 54.6 60.6 53.4 55C52.4 51.4 48.4 51.4 47 55C45.4 59.6 41 59 40 54.4C39 51.2 35 51.4 33.8 55.6C32 60.4 27.4 59.6 27.4 54Z",
};
/** Frost ferns on its flanks and its back. */
const FERNS = [
  [92, -10, -8],
  [-92, -10, 8],
  [164, -22, -26],
  [-164, -22, 26],
] as const;

/** Frost Sprout: leaves of clear ice, snow on its head, frost on its coat. */
const draw: LookDraw = (p, view) => ({
  body: {
    marks: scatter(view, FERNS, () =>
      stroke(
        "M0 12Q1 0 0 -12M0 8L-5.6 3M0 8L5.6 3M0 3L-6 -2.6M0 3L6 -2.6M0 -2.4L-4.8 -7M0 -2.4L4.8 -7M0 -7L-2.8 -9.8M0 -7L2.8 -9.8",
        "#ffffff",
        1.7,
        0.95,
      ),
    ),
  },
  on: {
    body: form(
      p,
      "snow",
      SNOW[view],
      "#ffffff",
      // Its thick lower edge is in its own shade.
      `<rect x="20" y="30" width="60" height="34" fill="${lit(p.c.accent, 0.66)}"/><path d="${SNOW[view]}M26 30H76V44H26Z" transform="translate(0 -4.4)" fill="#ffffff"/>` +
        oval(42, 39.6, 6, 1.6, lit(p.c.accent, 0.82), 0.9, -18),
      { w: 1.7 },
    ),
  },
  instead: {
    top: sprig(p, view, {
      y: 34,
      leaf: (x, y, [long, half, up], dir) =>
        `<g transform="translate(${x} ${y}) scale(${dir} 1) rotate(${-up - 4})">${iceLeaf(p, long * 1.02, half * 1.1)}</g>`,
      middle: (x, y) => {
        const d = `M${x} ${y + 2}L${x - 4} ${y - 3}L${x} ${y - 12}L${x + 4} ${y - 3}Z`;
        return (
          fill(d, "#ffffff") +
          fill(
            `M${x} ${y + 2}L${x + 4} ${y - 3}L${x} ${y - 12}Z`,
            lit(p.c.accent, 0.45),
          ) +
          stroke(d, p.line, 1.5) +
          stroke(`M${x} ${y + 3}v3`, deep(p.c.accent), 1, 0.4)
        );
      },
    }),
  },
});
export const frost: SkinLook = { draw };
