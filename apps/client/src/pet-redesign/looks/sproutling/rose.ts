import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, lit, stroke } from "../../kit";
import { CROWN, leaf } from "../../leaf";
import { NEAR_ARM } from "../../sproutling-place";
import { ring, spotOn, put, type Ball } from "../around";
import type { LookDraw, SkinLook } from "../look";

/** A rose in bloom on its head, whorled, (0, 0) at its foot. */
function rose(p: BodyPaint) {
  const c = p.c.trim;
  const dark = mix(c, deep(c), 0.8),
    mid = lit(c, 0.18),
    pale = lit(c, 0.46);
  const one = (d: string, paint: string, lip: string) =>
    fill(d, paint) +
    stroke(lip, lit(c, 0.75), 1.5, 0.9) +
    stroke(d, p.line, 1.6);
  return (
    // The far petals, the heart rolled up in the middle, the near ones.
    one(
      "M-19 -6C-23 -16 -14 -24 -5 -21C0 -26 12 -26 15 -19C23 -18 23 -9 18 -5C10 2 -12 2 -19 -6Z",
      dark,
      "M-18.6 -11C-18 -18 -12 -21.4 -6 -19.6",
    ) +
    one(
      "M-10.4 -8C-12 -17 -6 -22 1 -21.6C9 -21.4 12.4 -15 10.6 -8C6 -2 -6 -2 -10.4 -8Z",
      mid,
      "M-8 -14C-6.4 -19 2 -20.4 6.4 -17",
    ) +
    stroke(
      "M7 -11.4C7 -16.4 -1 -18.6 -4.6 -14.6C-7 -11 -2.6 -7.6 .8 -9.4C3.4 -11 2 -14.2 -.8 -13.6",
      deep(c),
      1.5,
    ) +
    one(
      "M-19 -8C-14 -13 -6 -10 -2 -2C-4 3.6 -11 3.4 -15.4 1C-19 -1 -20.6 -4.6 -19 -8Z",
      mid,
      "M-17.6 -7.8C-13.4 -11 -7.6 -8.6 -4 -2.8",
    ) +
    one(
      "M19 -8C14 -13.4 5 -10 1 -2C3.4 3.6 11 3.4 15.4 1C19 -1 20.6 -4.6 19 -8Z",
      pale,
      "M17.6 -8C13.4 -11.2 7 -8.8 3.4 -2.8",
    ) +
    one(
      "M-11 -3.4C-6 -8.4 7 -8.4 11.4 -3.4C11 4 5 6 0 6C-5.4 6 -11 4 -11 -3.4Z",
      lit(c, 0.3),
      "M-9 -3.2C-4.6 -6.8 5.6 -6.8 9.4 -3.2",
    )
  );
}
const WAIST = { x: 50, y: 75, rx: 24.4, ry: 0, tip: 2.6 };
const HEM = { x: 50, y: 81.6, rx: 34, ry: 0, tip: 2.8 };
/** The bustle over it, behind only: a shorter tier, higher up. */
const BUSTLE = {
  waist: { x: 50, y: 65, rx: 25, ry: 0, tip: 2 },
  hem: { x: 50, y: 73, rx: 31, ry: 0, tip: 3.4 },
};
interface Tier {
  waist: Ball;
  last: Ball;
  n: number;
  first: number;
  /** Which of its petals are there, by their place round it. */
  shown?: (lon: number) => boolean;
}
const SKIRT: Tier = { waist: WAIST, last: HEM, n: 9, first: 20 };
const OVER: Tier = {
  waist: BUSTLE.waist,
  last: BUSTLE.hem,
  n: 9,
  first: 0,
  shown: (lon) => lon > 100 && lon < 260,
};
/** Its skirt: petals round its waist, the far ones behind it. */
function petals(
  p: BodyPaint,
  view: BodyView,
  near: boolean,
  { waist, last, n, first, shown }: Tier,
) {
  const c = p.c.trim;
  const root = spotOn(view, waist),
    hem = spotOn(view, last);
  return (
    ring(hem, n, first)
      // (One edge-on is only a sliver.)
      .filter(
        (s) => s.wide > 0.2 && s.z >= 0 === near && (!shown || shown(s.lon)),
      )
      .map((s) => {
        const [a, m, b] = [-22, 0, 22].map((d) => root(s.lon + d));
        const [l, r] = [hem(s.lon - 25), hem(s.lon + 25)];
        const d = `M${a!.x} ${a!.y}C${f(l.x)} ${f(l.y - 5)} ${f(l.x)} ${f(l.y)} ${f((l.x + s.x) / 2)} ${f(s.y + 1)}Q${s.x} ${f(s.y + 2.6)} ${f((r.x + s.x) / 2)} ${f(s.y + 1)}C${f(r.x)} ${f(r.y)} ${f(r.x)} ${f(r.y - 5)} ${b!.x} ${b!.y}Q${m!.x} ${f(m!.y + (near ? 1.4 : -1))} ${a!.x} ${a!.y}Z`;
        const tone = s.i % 2 ? lit(c, 0.42) : lit(c, 0.2);
        return (
          fill(d, near ? tone : deep(c)) +
          (near
            ? stroke(
                `M${m!.x} ${f(m!.y + 3)}L${f((m!.x + s.x * 2) / 3)} ${f(s.y - 1.4)}`,
                deep(c),
                1,
                0.45,
              ) +
              stroke(
                `M${f((l.x + s.x) / 2)} ${f(s.y - 0.6)}Q${s.x} ${f(s.y + 0.9)} ${f((r.x + s.x) / 2)} ${f(s.y - 0.6)}`,
                lit(c, 0.8),
                1.3,
                0.9,
              )
            : "") +
          stroke(d, p.line, 1.5)
        );
      })
      .join("")
  );
}

/** Rose Waltz: a rose in bloom, dressed in its own petals for the ball. */
const draw: LookDraw = (p, view) => {
  const { x, l, r } = CROWN[view];
  const low = ([long, half]: readonly number[], dir: 1 | -1) =>
    leaf(p, x + dir * 9, 41, {
      long: long! * 0.74,
      half: half! * 0.84,
      up: 4,
      dir,
      arch: 4,
      w: 1.7,
    });
  const skirt = petals(p, view, true, SKIRT) + petals(p, view, true, OVER);
  return {
    instead: {
      top: `<g class="pet-sprout">${low(l, -1)}${low(r, 1)}${put(rose(p), x, 38, { sx: view === "front" || view === "back" ? 1 : 0.95, sy: 1 })}</g>`,
    },
    body: { marks: " ", tail: "" },
    behind: { body: petals(p, view, false, SKIRT) },
    // Over its near foot where that is drawn over the body, under its arm.
    ...(NEAR_ARM[view]
      ? { front: skirt, under: NEAR_ARM[view] }
      : { on: { body: skirt } }),
  };
};
export const roseWaltz: SkinLook = { draw };
