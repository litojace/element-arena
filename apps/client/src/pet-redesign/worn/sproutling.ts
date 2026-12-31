import type { BodyPaint, BodyView } from "../../pets/pet-bodies";
import { mix } from "../../pets/pet-colour";
import {
  deep,
  f,
  fill,
  form,
  lit,
  oval,
  shade,
  sheen,
  stroke,
  url,
} from "../kit";
import { leaf } from "../leaf";
import { HEAD_X, TURN } from "../sproutling-place";
import { leafCloak } from "./sproutling-legend";
import { fireflyLight, SPROUTLING_EPIC } from "./sproutling-epic";
import { richer, type WornPieces } from "./worn";

/**
 * What Sproutling wears. Its hats sit round its sprout, their brims over its
 * brow (its eyes start at y 54.8), the same round hat from every side: only
 * what is pinned to one moves round with it. What is round its middle stays
 * under its smile (y 73.4) and over its feet (y 82).
 */

/** A row of points along an arc from -half to half, sagging `dip`. */
const arc = (x: number, y: number, half: number, dip: number) => (t: number) =>
  [f(x + half * t), f(y + dip * (1 - t * t))] as const;

/* ------------------------------------------------------------- straw hat */

/** Where the ribbon's bow is on the crown, if it shows. */
const BOW: Partial<Record<BodyView, number>> = {
  side: 14.6,
  back3q: 8,
  back: 0,
};
/** Where the sprig of tea in the ribbon is. */
const SPRIG: Partial<Record<BodyView, number>> = {
  front: 11,
  front3q: 5,
  side: -5,
};
function strawHat(p: BodyPaint, view: BodyView) {
  const x = HEAD_X[view];
  const straw = p.c.trim,
    dry = mix(straw, deep(straw), 0.85);
  const brim = `M${x - 27} 45.8C${x - 26} 41.4 ${x - 14} 39.4 ${x} 39.4C${x + 14} 39.4 ${x + 26} 41.4 ${x + 27} 45.8C${x + 26.4} 50.4 ${x + 13} 52.8 ${x} 52.8C${x - 13} 52.8 ${x - 26.4} 50.4 ${x - 27} 45.8Z`;
  const dome = `M${x - 17} 46C${x - 17.4} 36.4 ${x - 11} 30.8 ${x} 30.8C${x + 11} 30.8 ${x + 17.4} 36.4 ${x + 17} 46Q${x} 50.6 ${x - 17} 46Z`;
  const ribbon = `M${x - 17.4} 42Q${x} 46.6 ${x + 17.4} 42L${x + 17.2} 46.2Q${x} 50.8 ${x - 17.2} 46.2Z`;
  // The weave: rounds of plait, and the straws that cross them.
  const rounds = [0.72, 0.87]
    .map(
      (k) =>
        `M${f(x - 27 * k)} 46Q${f(x - 20 * k)} ${f(46 + 6.6 * k)} ${x} ${f(46 + 6.8 * k)}Q${f(x + 20 * k)} ${f(46 + 6.6 * k)} ${f(x + 27 * k)} 46`,
    )
    .join("");
  const straws = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI * (0.06 + (0.88 * i) / 12);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return `M${f(x + 20.4 * c)} ${f(46 + 4.4 * s)}L${f(x + 25.4 * c + 0.7)} ${f(46 + 5.9 * s)}`;
  }).join("");
  const plait = `M${x - 14.6} 38.6Q${x} 42 ${x + 14.6} 38.6M${x - 11.4} 34.6Q${x} 37 ${x + 11.4} 34.6M${x - 9} 31.6L${x - 12.6} 41M${x - 3.4} 31L${x - 5} 42.4M${x + 3.4} 31L${x + 5} 42.4M${x + 9} 31.6L${x + 12.6} 41`;
  const red = "#e63946";
  const bow = BOW[view],
    sprig = SPRIG[view];
  return {
    front:
      form(
        p,
        "brim",
        brim,
        url(p, "n-trim"),
        stroke(rounds, dry, 0.9, 0.6) +
          stroke(straws, dry, 0.8, 0.5) +
          // The crown's shade on the brim.
          oval(x + 1.6, 47.4, 19.6, 4.4, deep(dry), 0.3),
        { w: 1.8 },
      ) +
      form(
        p,
        "dome",
        dome,
        url(p, "n-trim"),
        stroke(plait, dry, 0.8, 0.55) +
          fill(ribbon, red) +
          stroke(
            `M${x - 17} 42.8Q${x} 47.4 ${x + 17} 42.8`,
            lit(red, 0.5),
            0.8,
            0.8,
          ) +
          shade([x - 3, 38, 17, 13], deep(straw), 0.35),
        { w: 1.8 },
      ) +
      (bow === undefined
        ? ""
        : fill(
            `M${f(x + bow)} 46.4L${f(x + bow - 4.6)} 55.4L${f(x + bow - 1.6)} 54.6L${f(x + bow)} 56.2L${f(x + bow + 1.8)} 54.4L${f(x + bow + 5)} 54.8Z`,
            mix(red, deep(red), 0.4),
          ) +
          stroke(
            `M${f(x + bow)} 46.4L${f(x + bow - 4.6)} 55.4L${f(x + bow - 1.6)} 54.6L${f(x + bow)} 56.2L${f(x + bow + 1.8)} 54.4L${f(x + bow + 5)} 54.8Z`,
            p.line,
            1.2,
          ) +
          `<circle cx="${f(x + bow)}" cy="46.2" r="2.4" fill="${red}" stroke="${p.line}" stroke-width="1.2"/>`) +
      (sprig === undefined
        ? ""
        : leaf(p, x + sprig, 46.4, {
            long: 11,
            half: 3.2,
            up: 62,
            dir: 1,
            veins: false,
            w: 1.2,
          }) +
          leaf(p, x + sprig, 46.4, {
            long: 9,
            half: 2.9,
            up: 48,
            dir: -1,
            veins: false,
            w: 1.2,
          })),
  };
}

/* ------------------------------------------------------------- acorn cap */

function acornCap(p: BodyPaint, view: BodyView) {
  const x = HEAD_X[view];
  const c = p.c.trim;
  const cap = `M${x - 23.4} 46C${x - 23.6} 35.6 ${x - 12} 31 ${x} 31C${x + 12} 31 ${x + 23.6} 35.6 ${x + 23.4} 46C${x + 23.4} 48.4 ${x + 21.6} 49.4 ${x + 19.6} 49.8Q${x} 53.8 ${x - 19.6} 49.8C${x - 21.6} 49.4 ${x - 23.4} 48.4 ${x - 23.4} 46Z`;
  // Its scales, row over row from the rim up, each lit on its rounded end.
  const scales = [
    [45.4, 24.5, 9, 4.6],
    [40.6, 21, 8, 4.3],
    [36, 15.4, 6, 3.9],
    [32.4, 8.4, 4, 3.2],
  ]
    .map(([y, half, n, tall], row) => {
      const w = (2 * half!) / n!;
      const at = arc(x, y!, half!, 2.6);
      return Array.from({ length: n! + (row % 2 ? 0 : 1) }, (_, i) => {
        const t = ((i + (row % 2 ? 0.5 : 0)) * w) / half! - 1;
        const [sx, sy] = at(t);
        const h = f((w / 2) * 1.06);
        const d = `M${f(sx - h)} ${f(sy - 3)}V${sy}Q${f(sx - h)} ${f(sy + tall! * 0.75)} ${sx} ${f(sy + tall!)}Q${f(sx + h)} ${f(sy + tall! * 0.75)} ${f(sx + h)} ${sy}V${f(sy - 3)}Z`;
        return (
          fill(d, mix(c, lit(c, 0.5), 0.5 - 0.4 * (t + 1) * 0.5)) +
          stroke(d, mix(p.line, c, 0.2), 0.9)
        );
      }).join("");
    })
    .join("");
  return {
    front:
      // The shade it casts on the brow.
      oval(x, 50, 19, 3.6, deep(p.c.body), 0.45) +
      form(
        p,
        "cap",
        cap,
        mix(c, deep(c), 0.6),
        scales +
          shade([x - 5, 39, 21, 14], deep(c), 0.4) +
          oval(x - 9, 35.4, 7, 2.4, "#fff", 0.22, -20),
        { w: 1.9 },
      ),
  };
}

/* ---------------------------------------------------------- mushroom cap */

/** The spots on the cap: where round it (degrees from its face), how high, size. */
const SPOTS = [
  [-62, 41.6, 3.2],
  [-24, 36.4, 4.4],
  [14, 42.6, 3.4],
  [46, 36.6, 4],
  [84, 42.4, 3.6],
  [130, 37.4, 4.2],
  [172, 42.2, 3.8],
  [214, 36.4, 4.2],
  [256, 42.4, 3.2],
] as const;
function mushroomCap(p: BodyPaint, view: BodyView) {
  const x = HEAD_X[view];
  const c = p.c.trim;
  const cap = `M${x - 30} 45.4C${x - 29.4} 35 ${x - 15} 30.4 ${x} 30.4C${x + 15} 30.4 ${x + 29.4} 35 ${x + 30} 45.4C${x + 30} 48.4 ${x + 26} 48.6 ${x + 22} 48.2Q${x} 51.4 ${x - 22} 48.2C${x - 26} 48.6 ${x - 30} 48.4 ${x - 30} 45.4Z`;
  const under = `M${x - 27} 47.4Q${x} 50 ${x + 27} 47.4Q${x + 20} 53.4 ${x} 53.6Q${x - 20} 53.4 ${x - 27} 47.4Z`;
  const cream = mix(p.c.belly, "#e9c9a0", 0.35);
  const gills = Array.from({ length: 11 }, (_, i) => {
    const t = (i - 5) / 5;
    return `M${f(x + 23 * t)} 48L${f(x + 18.6 * t)} ${f(53.6 - 1.6 * t * t)}`;
  }).join("");
  const spots = SPOTS.map(([a, y, r]) => {
    const at = ((a + TURN[view]) * Math.PI) / 180;
    const face = Math.cos(at);
    if (face < 0.12) return "";
    // Rounder in the middle, narrow at the edge, flatter near the top.
    const wide = 27.6 - Math.max(0, 41 - y) * 1.5;
    const sx = x + Math.sin(at) * wide;
    const rx = r * (0.35 + 0.65 * face),
      ry = r * (y < 38 ? 0.62 : 0.82);
    return (
      oval(sx + 0.3, y + 0.8, rx, ry, deep(c), 0.55) +
      oval(sx, y, rx, ry, "#fffaf0") +
      oval(sx + rx * 0.2, y + ry * 0.45, rx * 0.66, ry * 0.4, "#e8cfc0", 0.6)
    );
  }).join("");
  return {
    front:
      form(
        p,
        "gills",
        under,
        cream,
        stroke(gills, mix(cream, "#8a5a3a", 0.45), 0.8, 0.8) +
          fill(
            `M${x - 30} 46H${x + 30}V49.4Q${x} 52 ${x - 30} 49.4Z`,
            "#8a5a3a",
            0.3,
          ),
        { w: 1.5 },
      ) +
      form(
        p,
        "cap",
        cap,
        url(p, "n-trim"),
        shade([x - 5, 37, 27, 14], deep(c), 0.45) +
          spots +
          sheen(p, x - 13, 35, 9, 3, -22),
        { w: 1.9 },
      ),
  };
}

/* ---------------------------------------------------------- petal scarf */

/**
 * Where the scarf goes round it: its ends' heights and how low it hangs
 * between them, under its smile in every view; its rose (-1 to 1 along it).
 */
interface Loop {
  x: number;
  half: number;
  left: number;
  right: number;
  dip: number;
  rose?: number;
}
const SCARF: Record<BodyView, Loop> = {
  front: { x: 50, half: 25.6, left: 70, right: 70, dip: 8.4, rose: 0.46 },
  front3q: { x: 50, half: 25.4, left: 74, right: 70, dip: 6.4, rose: 0.06 },
  side: { x: 50.6, half: 25, left: 77.4, right: 69.4, dip: 4.4, rose: -0.42 },
  back3q: { x: 50, half: 24.4, left: 66, right: 68, dip: 2.6 },
  back: { x: 50, half: 24.8, left: 66.4, right: 66.4, dip: 3 },
};
/** A point along it, and how it slopes there (degrees). */
const along = ({ x, half, left, right, dip }: Loop, t: number) => ({
  x: x + half * t,
  y: (left + right) / 2 + ((right - left) / 2) * t + dip * (1 - t * t),
  turn: (Math.atan2((right - left) / 2 - 2 * dip * t, half) * 180) / Math.PI,
});
const petal = (
  p: BodyPaint,
  x: number,
  y: number,
  w: number,
  h: number,
  turn: number,
  tone: string,
) => {
  const d = `M${f(-w * 0.5)} -2.4C${f(-w * 0.78)} ${f(h * 0.4)} ${f(-w * 0.42)} ${f(h)} ${f(-w * 0.06)} ${f(h * 0.94)}Q0 ${f(h * 0.84)} ${f(w * 0.08)} ${f(h * 0.96)}C${f(w * 0.46)} ${f(h)} ${f(w * 0.78)} ${f(h * 0.4)} ${f(w * 0.5)} -2.4Z`;
  return (
    `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(turn)})">` +
    fill(d, tone) +
    fill(
      `M${f(-w * 0.5)} -2.4H${f(w * 0.5)}Q${f(w * 0.3)} ${f(h * 0.42)} 0 ${f(h * 0.4)}Q${f(-w * 0.3)} ${f(h * 0.42)} ${f(-w * 0.5)} -2.4Z`,
      deep(tone),
      0.45,
    ) +
    stroke(
      `M${f(-w * 0.44)} ${f(h * 0.62)}Q${f(-w * 0.3)} ${f(h * 0.84)} ${f(-w * 0.1)} ${f(h * 0.8)}`,
      lit(tone, 0.75),
      0.9,
      0.9,
    ) +
    stroke(d, p.line, 1.2) +
    `</g>`
  );
};
const rose = (p: BodyPaint, x: number, y: number, r: number) => {
  const c = p.c.trim;
  return (
    leaf(p, x + 2, y + 1.6, {
      long: 7.4,
      half: 2.4,
      up: -24,
      dir: 1,
      veins: false,
      w: 1.1,
    }) +
    leaf(p, x - 2, y + 1.6, {
      long: 7.4,
      half: 2.4,
      up: -24,
      dir: -1,
      veins: false,
      w: 1.1,
    }) +
    [0, 72, 144, 216, 288]
      .map(
        (a) =>
          `<ellipse cx="${x}" cy="${f(y - r * 0.52)}" rx="${f(r * 0.62)}" ry="${f(r * 0.56)}" fill="${lit(c, 0.42)}" stroke="${p.line}" stroke-width="1" transform="rotate(${a} ${x} ${y})"/>`,
      )
      .join("") +
    oval(x, y, r * 0.62, r * 0.6, lit(c, 0.18)) +
    stroke(
      `M${f(x - r * 0.4)} ${f(y - r * 0.1)}Q${x} ${f(y - r * 0.62)} ${f(x + r * 0.42)} ${f(y - r * 0.06)}Q${f(x + r * 0.2)} ${f(y + r * 0.5)} ${f(x - r * 0.18)} ${f(y + r * 0.2)}Q${f(x - r * 0.1)} ${f(y - r * 0.2)} ${f(x + r * 0.12)} ${f(y - r * 0.02)}`,
      deep(c),
      1,
    )
  );
};
function petalScarf(p: BodyPaint, view: BodyView) {
  const loop = SCARF[view];
  const c = p.c.trim;
  const ring = Array.from({ length: 9 }, (_, i) => i - 4)
    // From the ends in, so the middle petals lie on top.
    .sort((a, b) => Math.abs(b) - Math.abs(a))
    .map((i) => {
      const t = i / 4.35;
      const at = along(loop, t);
      const tone = i % 2 ? lit(c, 0.3) : c;
      return petal(
        p,
        at.x,
        at.y + 1,
        8.4 - 2.6 * t * t,
        6 - t * t,
        at.turn,
        tone,
      );
    })
    .join("");
  const { x, half, left, right, dip } = loop;
  const low = (left + right) / 2 + 2 * dip;
  const roll = `M${f(x - half)} ${left}Q${x} ${f(low)} ${f(x + half)} ${right}V${f(right + 2.6)}Q${x} ${f(low + 3)} ${f(x - half)} ${f(left + 2.6)}Z`;
  const knot = loop.rose === undefined ? undefined : along(loop, loop.rose);
  // Its tails end over the ground (y 89.5 here), however low the rose sits.
  const hang = knot ? Math.min(10.4, 85.4 - knot.y) : 0;
  return {
    under: view === "side" ? ("armL" as const) : undefined,
    front:
      (knot
        ? petal(
            p,
            knot.x - 2.4,
            knot.y + 3.4,
            5.6,
            hang - 1.4,
            16,
            mix(c, deep(c), 0.35),
          ) + petal(p, knot.x + 3, knot.y + 3.4, 5.6, hang, -14, c)
        : "") +
      ring +
      form(p, "roll", roll, url(p, "n-trim"), "", { w: 1.2 }) +
      (knot ? rose(p, f(knot.x), f(knot.y + 1), 4.6) : ""),
  };
}

/* -------------------------------------------------------------- dewdrop */

/** The tip of the leaf the drop hangs from, and where its small beads lie. */
const TIP: Record<
  BodyView,
  { drop: [number, number]; beads: [number, number, number][] }
> = {
  front: {
    drop: [71.8, 15.4],
    beads: [
      [33.4, 19.4, 1.7],
      [40.6, 24.4, 1.2],
      [60, 19.6, 1.3],
    ],
  },
  front3q: {
    drop: [69.6, 15.4],
    beads: [
      [36, 21.6, 1.5],
      [42, 25, 1.1],
      [58.6, 19.6, 1.3],
    ],
  },
  side: {
    drop: [74.2, 17],
    beads: [
      [41.6, 20.6, 1.5],
      [62.4, 21.2, 1.3],
    ],
  },
  back3q: {
    drop: [30.6, 15.6],
    beads: [
      [43, 20, 1.3],
      [64, 22.4, 1.5],
    ],
  },
  back: {
    drop: [28.2, 15.4],
    beads: [
      [40, 19.6, 1.3],
      [66.6, 19.4, 1.7],
    ],
  },
};
function dewdrop(p: BodyPaint, view: BodyView) {
  const { drop, beads } = TIP[view];
  const [x, y] = drop;
  const c = p.c.trim;
  const d = `M${x} ${f(y - 1)}C${f(x + 1)} ${f(y + 3.4)} ${f(x + 5.6)} ${f(y + 6)} ${f(x + 5.6)} ${f(y + 10.4)}C${f(x + 5.6)} ${f(y + 14)} ${f(x + 3)} ${f(y + 16)} ${x} ${f(y + 16)}C${f(x - 3)} ${f(y + 16)} ${f(x - 5.6)} ${f(y + 14)} ${f(x - 5.6)} ${f(y + 10.4)}C${f(x - 5.6)} ${f(y + 6)} ${f(x - 1)} ${f(y + 3.4)} ${x} ${f(y - 1)}Z`;
  const deepWater = mix(c, "#2f7fc4", 0.6);
  return {
    front:
      beads
        .map(
          ([bx, by, r]) =>
            oval(bx + 0.4, by + 0.6, r, r * 0.86, deep(p.c.accent), 0.5) +
            oval(bx, by, r, r * 0.86, lit(c, 0.4)) +
            oval(bx - r * 0.3, by - r * 0.3, r * 0.4, r * 0.3, "#fff"),
        )
        .join("") +
      form(
        p,
        "drop",
        d,
        lit(c, 0.3),
        // Water: dark where the light goes in, bright where it comes out.
        fill(
          `M${x - 7} ${y - 2}H${x + 7}V${f(y + 9)}Q${x} ${f(y + 12.6)} ${x - 7} ${f(y + 8)}Z`,
          deepWater,
          0.55,
        ) +
          oval(x + 1, y + 13, 3.6, 1.8, "#fff", 0.75) +
          oval(x - 2.2, y + 8.4, 1.3, 2.4, "#fff", 0.95, 16) +
          oval(x - 2.6, y + 12.2, 0.7, 0.7, "#fff", 0.9),
        { w: 1.5 },
      ),
  };
}

export const SPROUTLING_WORN: WornPieces = {
  "straw-hat": strawHat,
  "acorn-cap": acornCap,
  "mushroom-cap": mushroomCap,
  "petal-scarf": petalScarf,
  "dew-pendant": richer(dewdrop, fireflyLight),
  ...SPROUTLING_EPIC,
  "vine-cape": leafCloak,
};
