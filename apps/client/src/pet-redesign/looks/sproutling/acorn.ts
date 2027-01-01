import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, shade, stroke } from "../../kit";
import { HEAD_X } from "../../sproutling-place";
import { ring, spotOn, type Ball } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { scatter } from "./wrap";

/** The cap: a dome pulled low over its head, its rim on the brow. */
const DOME: Ball = { x: 50, y: 48, rx: 25.4, ry: 21, tip: 2.4 };
const ROWS = [
  { lat: 6, n: 14 },
  { lat: 25, n: 13 },
  { lat: 44, n: 10 },
  { lat: 62, n: 7 },
  { lat: 78, n: 4 },
];
/** Its scales, laid like shingles: the lowest row first. */
function scales(p: BodyPaint, view: BodyView) {
  const c = p.c.trim;
  const at = spotOn(view, { ...DOME, x: HEAD_X[view] });
  return ROWS.flatMap(({ lat, n }, row) => {
    const half = 180 / n + 2;
    return ring((lon) => at(lon, lat), n, row % 2 ? half : 0)
      .filter((s) => s.z > -0.1)
      .map((s) => {
        const [l, r] = [at(s.lon - half, lat + 7), at(s.lon + half, lat + 7)];
        const d = `M${l.x} ${f(l.y - 2)}Q${f(l.x + (s.x - l.x) * 0.1)} ${f(s.y + 3.4)} ${s.x} ${f(s.y + 5.4)}Q${f(r.x + (s.x - r.x) * 0.1)} ${f(s.y + 3.4)} ${r.x} ${f(r.y - 2)}`;
        const tone = (s.i + row) % 3;
        return (
          fill(`${d}Z`, tone ? lit(c, 0.1 + tone * 0.08) : c) +
          stroke(d, mix(deep(c), p.line, 0.5), 1.2) +
          stroke(
            `M${f(s.x - 2.2 * s.wide)} ${f(s.y + 1.2)}Q${s.x} ${f(s.y + 3.4)} ${f(s.x + 2.2 * s.wide)} ${f(s.y + 1.2)}`,
            lit(c, 0.55),
            0.9,
            0.7,
          )
        );
      });
  }).join("");
}
function cap(p: BodyPaint, view: BodyView) {
  const c = p.c.trim;
  const x = HEAD_X[view];
  const d = `M${x - 26} 47C${x - 27} 36 ${x - 14} 29.6 ${x} 29.4C${x + 14} 29.6 ${x + 27} 36 ${x + 26} 47C${x + 26} 51 ${x + 14} 53 ${x} 53C${x - 14} 53 ${x - 26} 51 ${x - 26} 47Z`;
  return form(
    p,
    "cap",
    d,
    deep(c),
    scales(p, view) +
      // Its rolled rim.
      stroke(
        `M${x - 28} 46.6Q${x - 14} 51.8 ${x} 51.8Q${x + 14} 51.8 ${x + 28} 46.6`,
        mix(deep(c), p.line, 0.5),
        5,
      ) +
      stroke(
        `M${x - 28} 46.4Q${x - 14} 51.6 ${x} 51.6Q${x + 14} 51.6 ${x + 28} 46.4`,
        lit(c, 0.34),
        2.9,
      ) +
      shade([x - 7, 42, 29, 19], deep(c), 0.34) +
      oval(x - 11, 35.6, 6, 2.2, "#ffffff", 0.35, -24),
    { w: 1.9 },
  );
}
/** An oak leaf on end, (0, 0) its foot: round lobes, up along -y. */
function oakLeaf(p: BodyPaint) {
  const c = p.c.accent;
  const d =
    "M0 0C-3 -2 -6.4 -3 -6 -6C-5.8 -8 -4 -8 -4.4 -9.4C-8.6 -10 -9.4 -15 -5.4 -15.8C-9 -17.6 -7.6 -22.4 -4 -22C-3.6 -26 3.6 -26 4 -22C7.6 -22.4 9 -17.6 5.4 -15.8C9.4 -15 8.6 -10 4.4 -9.4C4 -8 5.8 -8 6 -6C6.4 -3 3 -2 0 0Z";
  return (
    fill(d, lit(c, 0.3)) +
    fill(
      "M0 0V-25C2.4 -25 3.8 -24 4 -22C7.6 -22.4 9 -17.6 5.4 -15.8C9.4 -15 8.6 -10 4.4 -9.4C4 -8 5.8 -8 6 -6C6.4 -3 3 -2 0 0Z",
      deep(c),
      0.4,
    ) +
    stroke(
      "M0 1V-21M0 -6L-3.4 -8M0 -6L3.4 -8M0 -12L-4.6 -14M0 -12L4.6 -14M0 -17.6L-3 -20M0 -17.6L3 -20",
      lit(c, 0.72),
      1.1,
    ) +
    stroke(d, p.line, 1.7)
  );
}
/** The wood's grain on its coat: a nut's fine lines. */
const GRAIN = [70, -70, 105, -105, 140, -140, 180].map(
  (lon, i) => [lon, i % 2 ? -4 : -9, 0] as const,
);

/** Acorn Scout: an acorn's scaled cap pulled low, an oak leaf for a feather. */
const draw: LookDraw = (p, view) => {
  const x = HEAD_X[view];
  const stalk = `M${x} 31C${x} 26 ${x - 1} 23 ${x - 5} 20.6`;
  return {
    body: {
      marks: scatter(view, GRAIN, () =>
        stroke("M0 -12Q1.6 0 0 13M4 -7Q5 0 4 7", deep(p.c.body), 1.3, 0.5),
      ),
    },
    on: { body: cap(p, view) },
    instead: {
      top:
        `<g class="pet-sprout"><g transform="translate(${x + 5} 33) rotate(${view === "side" ? 24 : 30})">${oakLeaf(p)}</g>` +
        stroke(stalk, p.line, 6) +
        stroke(stalk, lit(p.c.trim, 0.1), 3.6) +
        oval(x - 5.2, 20.8, 2.2, 1.7, lit(p.c.trim, 0.55), 1, 30) +
        `</g>`,
    },
  };
};
export const acorn: SkinLook = { draw };
