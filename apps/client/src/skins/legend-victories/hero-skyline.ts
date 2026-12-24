import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, mix, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  contactShadow,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";

/**
 * Nova Vanguard's victory: the city the hero watches over stands up behind
 * them, its windows come on floor by floor, and it lights their star.
 *
 * Seconds: the towers are up by 0.5, lit by 0.95, the star sign on at 1;
 * two searchlights sweep over it; it fades from 1.6.
 */
const LENGTH = 2;
const NIGHT = {
  ink: 0x0b1026,
  front: 0x2a3b78,
  side: 0x18234e,
  edge: 0x5f7fd0,
};
const LAMP = [0xffe08a, 0x8fe6ff, 0xffc26a];
interface Tower {
  x: number;
  w: number;
  tall: number;
  top: "flat" | "step" | "mast" | "slant" | "dome";
}
const TOWERS: Tower[] = [
  { x: -76, w: 20, tall: 52, top: "flat" },
  { x: 77, w: 20, tall: 46, top: "dome" },
  { x: -14, w: 24, tall: 78, top: "flat" },
  { x: 14, w: 22, tall: 70, top: "step" },
  { x: -58, w: 24, tall: 84, top: "mast" },
  { x: 60, w: 22, tall: 72, top: "slant" },
  { x: -36, w: 22, tall: 64, top: "step" },
  { x: 38, w: 26, tall: 90, top: "flat" },
];

function outline({ w, tall, top }: Tower): Pt[] {
  const h = w / 2;
  switch (top) {
    case "step":
      return [
        [-h, 0],
        [-h, -tall + 14],
        [-h * 0.62, -tall + 14],
        [-h * 0.62, -tall + 6],
        [-h * 0.28, -tall + 6],
        [-h * 0.28, -tall],
        [h * 0.28, -tall],
        [h * 0.28, -tall + 6],
        [h * 0.62, -tall + 6],
        [h * 0.62, -tall + 14],
        [h, -tall + 14],
        [h, 0],
      ].map(([x, y]) => ({ x, y }));
    case "slant":
      return [
        [-h, 0],
        [-h, -tall],
        [h, -tall + 15],
        [h, 0],
      ].map(([x, y]) => ({ x, y }));
    case "dome":
      return [
        { x: -h, y: 0 },
        ...Array.from({ length: 9 }, (_, i) => ({
          x: -Math.cos((i / 8) * Math.PI) * h,
          y: -tall + 9 - Math.sin((i / 8) * Math.PI) * 9,
        })),
        { x: h, y: 0 },
      ];
    case "mast":
      return [
        [-h, 0],
        [-h, -tall + 8],
        [-h * 0.5, -tall],
        [-1, -tall],
        [-0.6, -tall - 18],
        [0.6, -tall - 18],
        [1, -tall],
        [h * 0.5, -tall],
        [h, -tall + 8],
        [h, 0],
      ].map(([x, y]) => ({ x, y }));
    default:
      return [
        [-h, 0],
        [-h, -tall],
        [h, -tall],
        [h, 0],
      ].map(([x, y]) => ({ x, y }));
  }
}
function tower(g: G, s: Stage, b: Tower, i: number, t: number, plain: boolean) {
  const up = easeOut(span(t, i * 0.03, 0.3 + i * 0.03)),
    dy = (b.tall + 20) * (1 - up),
    at = (x: number, y: number) => s.at({ x: b.x + x, y: y + dy }),
    h = b.w / 2;
  solidShape(
    g,
    outline(b).map((p) => at(p.x, p.y)),
    NIGHT.front,
    NIGHT.ink,
    1.7 * s.u,
  );
  const roof =
    b.top === "step"
      ? b.tall - 14
      : b.top === "slant"
        ? b.tall - 13
        : b.top === "dome"
          ? b.tall - 9
          : b.tall - (b.top === "mast" ? 8 : 0);
  // Its side in shade, moonlight down its left edge.
  g.fillStyle(NIGHT.side).fillPoints(
    [at(h * 0.42, -roof), at(h, -roof), at(h, 0), at(h * 0.42, 0)],
    true,
  );
  g.lineStyle(1.3 * s.u, NIGHT.edge).strokePoints([
    at(-h + 1.1, 0),
    at(-h + 1.1, -roof + 1),
  ]);
  const cols = plain ? 2 : 3,
    step = plain ? 9 : 7;
  let n = 0;
  for (let y = 6; y < roof - 5; y += step)
    for (let c = 0; c < cols; c++) {
      n++;
      const on = smoothstep(
          0,
          0.12,
          t - 0.42 - (y / 90) * 0.45 - 0.1 * hash(i * 31 + n),
        ),
        lamp = hash(i * 17 + n * 3) > 0.22 ? on : 0,
        x = mix(-h + 4.4, h * 0.42 - 2.6, cols > 1 ? c / (cols - 1) : 0);
      g.fillStyle(
        lamp > 0 ? LAMP[(i + (n % 5 ? 0 : 1)) % 3] : 0x131b3e,
        lamp > 0 ? 0.25 + 0.75 * lamp : 1,
      ).fillPoints(
        [
          at(x - 1.5, -y),
          at(x + 1.5, -y),
          at(x + 1.5, -y - 3.6),
          at(x - 1.5, -y - 3.6),
        ],
        true,
      );
    }
  if (b.top === "mast") {
    const p = at(0, -b.tall - 18);
    g.fillStyle(0xff5a5a, 0.5 + 0.5 * Math.sin(t * 9)).fillEllipse(
      p.x,
      p.y,
      4 * s.u,
      4 * s.u,
      10,
    );
  }
}
/** The star sign on the tallest roof, its tubes lit from one end. */
function sign(g: G, s: Stage, t: number) {
  const up = easeOut(span(t, 0.3, 0.6));
  if (up <= 0) return;
  const c = { x: 38, y: -98 + (1 - up) * 120 },
    r = 15,
    star = (d: number) =>
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * TAU - Math.PI / 2,
          q = d * (i % 2 ? 0.46 : 1);
        return s.at({ x: c.x + Math.cos(a) * q, y: c.y + Math.sin(a) * q });
      }),
    on = smoothstep(0.9, 1.04, t);
  g.fillStyle(0xffd24a, 0.16 * on);
  const o = s.at(c);
  for (const d of [27, 21])
    g.fillEllipse(o.x, o.y, d * 2 * s.u, Math.min(17, d) * 2 * s.u, 24);
  solidShape(g, star(r), 0x27315e, NIGHT.ink, 1.6 * s.u);
  g.fillStyle(0xffb52e, on).fillPoints(star(r), true);
  g.fillStyle(0xfff3b0, on).fillPoints(star(r * 0.6), true);
  g.lineStyle(1.5 * s.u, 0xfff8dc, 0.3 + 0.7 * on).strokePoints(
    star(r * 0.86),
    true,
    true,
  );
}
/** A searchlight's beam from a roof, sweeping; soft at its edges and end. */
function beam(
  g: G,
  s: Stage,
  x: number,
  y: number,
  a: number,
  on: number,
  plain: boolean,
) {
  if (on <= 0) return;
  const layers = plain ? 2 : 5;
  for (let i = 1; i <= layers; i++) {
    const w = 0.13 * (i / layers),
      l = mix(0.75, 1, 1 - i / layers) * 78,
      p = (d: number, q: number) =>
        s.at({ x: x + Math.sin(a + d) * q, y: y - Math.cos(a + d) * q });
    g.fillStyle(0xcfeaff, (0.34 / layers) * on).fillPoints(
      [p(0, 0), p(-w, l), p(w, l)],
      true,
    );
  }
}
export const HERO_SKYLINE: DrawnVictory = {
  length: LENGTH,
  still: 1.25,
  reach: { w: 190, h: 116, feet: 6 },
  draw(under, x, y, sc, t, _flat, plain = false) {
    const s = stageAt(x, y, sc),
      all = faded(under, 1 - smoothstep(1.6, LENGTH, t)),
      g = aboveFloor(all, s.at({ x: 0, y: 1 }).y),
      on = smoothstep(0.55, 0.85, t);
    contactShadow(all, s, { x: 0, y: 0, w: 150 }, 0.8 * span(t, 0, 0.25));
    beam(g, s, -76, -52, -0.1 + 0.5 * Math.sin(t * 1.9 - 1.4), on, plain);
    beam(g, s, 77, -46, 0.05 + 0.45 * Math.sin(t * 1.7 + 1.9), on, plain);
    sign(g, s, t);
    for (const [i, b] of TOWERS.entries()) tower(g, s, b, i, t, plain);
  },
};
