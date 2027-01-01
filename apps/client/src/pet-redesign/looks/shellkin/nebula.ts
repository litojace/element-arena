import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { nebulaRings } from "../../../pets/mythic/nebula-rings";
import { mix } from "../../../pets/pet-colour";
import { f, lit, oval, stroke } from "../../kit";
import { put } from "../around";
import { all, circlet } from "../circlet";
import { star } from "../gems";
import type { LookDraw, SkinLook } from "../look";
import {
  byView,
  crownAt,
  CROWN,
  HAT_AT,
  HEADBAND,
  overDome,
  pastShell,
} from "./dome";

const GOLD = "#ffd76a";
/** An arm of the spiral, from its heart out: `from` degrees, `by` how far round. */
const arm = (from: number, by = 300) => {
  const pts = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14;
    const a = ((from + by * t) * Math.PI) / 180,
      r = 3 + 25 * t ** 1.1;
    return `${f(Math.cos(a) * r)} ${f(Math.sin(a) * r * 0.66)}`;
  });
  return `M${pts.join("L")}`;
};
/** The galaxy: two bright arms, two faint ones, its white heart. */
function galaxy(p: BodyPaint) {
  const pink = p.c.body2 ?? p.c.trim;
  return (
    stroke(arm(60) + arm(240), pink, 7.4, 0.5) +
    stroke(arm(150) + arm(330), p.c.accent, 5, 0.42) +
    stroke(arm(60) + arm(240), lit(pink, 0.5), 2.8, 0.9) +
    stroke(arm(150, 250) + arm(330, 250), lit(p.c.accent, 0.6), 1.7, 0.9) +
    oval(0, 0, 9, 6.2, pink, 0.75) +
    oval(0, 0, 6, 4.2, "#ffd9f0") +
    oval(0, 0, 3.4, 2.4, "#ffffff")
  );
}
/** Where the spiral's heart is: turned from the front, it goes round with the shell. */
const HEART: Record<BodyView, readonly [number, number, number]> = {
  front: [50, 40, 1.05],
  front3q: [54, 45, 1],
  side: [50, 50, 1.08],
  back3q: [49, 50, 1.1],
  back: [50, 51, 1.14],
};
/** Stars on the glass, and the lines that join some of them. */
const SKY = [
  [22, 60, 1.5],
  [28, 47, 2],
  [38, 34, 1.5],
  [74, 38, 2],
  [80, 52, 1.5],
  [72, 65, 1.8],
  [33, 67, 1.4],
  [60, 31, 1.3],
] as const;
/** A crown of stars round a thin gold band, a drop of light on its brow. */
function crown(p: BodyPaint, view: BodyView) {
  const small = (r: number) =>
    stroke(`M0 1V${f(-r)}`, p.line, 3.2) +
    stroke(`M0 1V${f(-r)}`, GOLD, 1.5) +
    put(star(r + 0.9, p.line) + star(r, p.c.trim), 0, -r - 1.6);
  return circlet(p, view, { ...HEADBAND, color: GOLD, thick: 4 }, [
    ...all([36, 108, 180, 252, 324], small(3.8)),
    {
      lon: 0,
      svg: `<ellipse rx="2.6" ry="2.2" fill="${p.c.accent}" stroke="${p.line}" stroke-width="1"/>`,
      flat: true,
    },
  ]);
}

/** The biggest star, over the middle of the crown: it flares and turns. */
const TOP_STAR = -17;
const topStar = (p: BodyPaint) =>
  stroke("M0 4V10.4", p.line, 4) +
  stroke("M0 4V10.4", GOLD, 2) +
  star(7.4, p.line) +
  star(6.4, p.c.trim) +
  oval(-1.4, -2, 1.2, 0.9, "#fff");
/** Where that star is: over its crown's middle. */
const starAt = (view: BodyView) => {
  const { x, y, k } = crownAt(view);
  return [x, y + TOP_STAR * k] as const;
};

/** Nebula Shell: a glass dome with a galaxy turning in it, a crown of stars. */
const draw: LookDraw = (p, view) => {
  const at = CROWN[view];
  const ring = nebulaRings(p, view).body ?? {};
  const deepSpace = mix(p.c.body, "#12022f", 0.5);
  const [gx, gy, size] = HEART[view];
  return {
    body: {
      shell: {
        dome: deepSpace,
        smooth: true,
        on: overDome(
          view,
          oval(30, 62, 22, 14, p.c.accent, 0.24, 20) +
            oval(74, 44, 20, 13, p.c.body2 ?? p.c.body, 0.26, 30) +
            put(galaxy(p), gx, gy, { turn: -14, sx: size }) +
            stroke(
              "M22 60L28 47L38 34M74 38L80 52L72 65",
              lit(p.c.accent, 0.8),
              1,
              0.8,
            ) +
            SKY.map(([x, y, r]) => put(star(r, "#ffffff"), x, y)).join("") +
            // The glass over it.
            stroke("M24 54C25 43 32 35 41 31.4", "#fff", 3, 0.75) +
            stroke("M78 66Q80.6 60 79.6 55", "#fff", 1.8, 0.6),
        ),
        rim: mix(p.c.body, p.c.body2 ?? p.c.body, 0.45),
        onRim: "",
      },
    },
    behind: {
      body: (ring.under ?? "") + (pastShell(view, crown(p, view)).body ?? ""),
    },
    on: { body: ring.over ?? "" },
    top: put(topStar(p), ...starAt(view), { sx: crownAt(view).k }),
    ...(!at && { topUnder: "body" }),
    hat: at && put(crown(p, view), at.x, at.y, { sx: at.k }),
  };
};
export const nebula: SkinLook = {
  draw,
  hatAt: HAT_AT,
  rides: { top: "head" },
  pivot: byView(starAt),
};
