import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { put } from "../around";
import { all, circlet } from "../circlet";
import type { LookDraw, SkinLook } from "../look";
import {
  CROWN,
  domeOf,
  HAT_AT,
  HEADBAND,
  onRim,
  overDome,
  pastShell,
  byView,
  crest,
} from "./dome";

/** A light of the deep: its halo, its bulb, its white heart. */
const lamp = (p: BodyPaint, x: number, y: number, r: number) =>
  oval(x, y, r * 1.9, r * 1.9, p.c.trim, 0.28) +
  `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1.3"/>` +
  oval(x - r * 0.2, y - r * 0.24, r * 0.48, r * 0.44, "#f2fffd");
/** The sail down its spine: each ray's foot and tip, over the shell's top. */
const SAIL: Record<BodyView, readonly (readonly number[])[]> = {
  side: [
    [-27, 13, -23, -4],
    [-15, 4, -9, -17],
    [0, 1, 7, -21],
    [14, 4, 22, -15],
    [26, 13, 33, -2],
  ],
  front: [
    [-8, 3, -15, -11],
    [-3, 1, -5, -18],
    [3, 1, 5, -18],
    [8, 3, 15, -11],
  ],
  front3q: [
    [-13, 6, -15, -9],
    [-4, 1, -4, -18],
    [6, 2, 10, -17],
    [16, 6, 23, -8],
  ],
  back3q: [
    [-14, 6, -21, -8],
    [-5, 2, -8, -17],
    [4, 1, 5, -18],
    [13, 6, 16, -9],
  ],
  back: [
    [-8, 3, -15, -11],
    [-3, 1, -5, -18],
    [3, 1, 5, -18],
    [8, 3, 15, -11],
  ],
};
function sail(p: BodyPaint, view: BodyView) {
  const rays = SAIL[view];
  const teal = p.c.body2 ?? p.c.trim;
  const [first, last] = [rays[0]!, rays[rays.length - 1]!];
  let web = `M${first[0]} ${first[1]! + 5}L${first[2]} ${first[3]}`;
  rays.slice(1).forEach((ray, i) => {
    const was = rays[i]!;
    web += `Q${f((was[2]! + ray[2]!) / 2)} ${f((was[3]! + ray[3]!) / 2 + 7)} ${ray[2]} ${ray[3]}`;
  });
  web += `L${last[0]} ${last[1]! + 5}Z`;
  const spines = rays.map(([a, b, c, d]) => `M${a} ${b}L${c} ${d}`).join("");
  return (
    form(
      p,
      `sail-${view}`,
      web,
      mix(teal, p.c.body, 0.15),
      fill("M-60 -4H60V30H-60Z", p.c.body, 0.55) +
        stroke(web, lit(teal, 0.6), 4, 0.6),
    ) +
    stroke(spines, p.line, 4.4) +
    stroke(spines, lit(teal, 0.5), 2) +
    rays.map((ray) => lamp(p, ray[2]!, ray[3]!, 2.3)).join("")
  );
}
/** The crown: dark spires round its brow, three lures arching out of it. */
function crown(p: BodyPaint, view: BodyView) {
  const metal = mix(p.c.body2 ?? p.c.body, p.c.body, 0.35);
  const stalks =
    "M-7 -4C-12 -14 -19 -18 -23 -13M0 -8C-1 -20 1 -27 9 -27M7 -4C12 -15 20 -17 23 -11";
  const spire = (h: number) => {
    const d = `M-4.4 1L-0.4 ${-h}L4.4 1Z`;
    return (
      fill(d, metal) +
      fill(`M-0.4 ${-h}L4.4 1H0.4Z`, deep(p.c.body), 0.45) +
      stroke(d, p.line, 1.6)
    );
  };
  return (
    stroke(stalks, p.line, 4.6) +
    stroke(stalks, lit(metal, 0.4), 2.2) +
    circlet(p, view, { ...HEADBAND, color: metal }, [
      ...all([0, 60, 120, 180, 240, 300], spire(11.4)),
      {
        lon: 0,
        svg: `<path d="M0 -4.6L3.4 0L0 4.6L-3.4 0Z" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1.4" stroke-linejoin="round"/>`,
        flat: true,
      },
    ]) +
    lamp(p, -23.4, -11, 3.3) +
    lamp(p, 11, -26, 4) +
    lamp(p, 23.6, -9, 3.3)
  );
}
/** Rows of lights down its shell: across, down, how big. */
const LIGHTS = [
  [24, 58],
  [27.6, 48],
  [35, 39.6],
  [76, 58],
  [72.4, 48],
  [65, 39.6],
  [37, 65],
  [40, 54],
  [45, 44],
  [63, 65],
  [60, 54],
  [55, 44],
] as const;

/** Abyssal Emperor: a sail down its back, rows of lights, a crown of lures. */
const draw: LookDraw = (p, view) => {
  const { x, top } = domeOf(view);
  const at = CROWN[view];
  const teal = p.c.body2 ?? p.c.trim;
  const ribs =
    "M50 27V80M50 27C38 34 32 52 31 80M50 27C62 34 68 52 69 80M50 27C28 32 17 48 14 70M50 27C72 32 83 48 86 70";
  return {
    body: {
      shell: {
        dome: mix(p.c.body, teal, 0.24),
        smooth: true,
        on: overDome(
          view,
          fill("M10 64Q50 76 90 64V84H10Z", teal, 0.4) +
            oval(33, 42, 14, 8, lit(teal, 0.4), 0.5, -30) +
            stroke(ribs, p.c.accent, 4.4) +
            stroke(ribs, teal, 1.4, 0.9) +
            LIGHTS.map(
              ([a, b]) =>
                oval(a, b, 4, 4, p.c.trim, 0.3) +
                oval(a, b, 2.2, 2.2, p.c.trim) +
                oval(a - 0.4, b - 0.5, 1, 0.9, "#f2fffd"),
            ).join(""),
        ),
        rim: mix(teal, p.c.body, 0.3),
        onRim: [-0.86, -0.52, -0.18, 0.18, 0.52, 0.86]
          .map((t) => {
            const o = onRim(view, t);
            return (
              oval(o.x, o.y, 3.2, 2.6, p.c.trim, 0.35) +
              oval(o.x, o.y, 1.8, 1.6, "#d8fffa")
            );
          })
          .join(""),
      },
    },
    // From behind its head is the farthest: the sail stands before it.
    back: pastShell(view, crown(p, view)).body,
    top: put(sail(p, view), x, top),
    topUnder: "body",
    hat: at && put(crown(p, view), at.x, at.y, { sx: at.k * 0.94 }),
  };
};
export const abyssalEmperor: SkinLook = {
  draw,
  hatAt: HAT_AT,
  pivot: byView(crest),
};
