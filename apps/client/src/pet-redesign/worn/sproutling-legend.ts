import type { BodyPaint, BodyView } from "../../pets/pet-bodies";
import { mix } from "../../pets/pet-colour";
import { deep, f, fill, lit, oval, shade, stroke } from "../kit";
import { leaf, rootCurl } from "../leaf";
import type { Refits } from "../registry";
import { HEAD_X, ROUND, SIDE } from "../sproutling-place";
import { added, placed, redrawn } from "./refit";
import type { WornDraw } from "./worn";

/**
 * What Sproutling's Legendaries wear beside their own piece
 * (pets/legend/), and how their pieces and the Mythicals' forms sit on the
 * new body.
 */

/* -------------------------------------------------------- ancient grove */

type Row = readonly [y: number, xs: readonly number[], long: number];
/** The cloak's rows of leaves, the lowest first. */
const CLOAK: Record<BodyView, readonly Row[]> = {
  front: [
    [66, [18, 25, 75, 82], 20],
    [60, [20, 80], 18],
  ],
  front3q: [
    [66, [20, 70, 77, 84], 21],
    [58, [76, 82], 19],
  ],
  side: [
    [68, [62, 69, 76], 20],
    [58, [60, 67, 74], 19],
    [48, [60, 67], 18],
  ],
  back3q: [
    [68, [30, 40, 50, 60, 70], 19],
    [57, [31, 41, 51, 61, 70], 19],
    [47, [39, 49, 59], 18],
  ],
  back: [
    [68, [28, 39, 50, 61, 72], 19],
    [57, [30, 40, 50, 60, 70], 19],
    [47, [41, 50, 59], 18],
  ],
};
const bloom = (p: BodyPaint, x: number, y: number, r: number) =>
  [0, 72, 144, 216, 288]
    .map(
      (a) =>
        `<ellipse cx="${x}" cy="${f(y - r * 0.62)}" rx="${f(r * 0.5)}" ry="${f(r * 0.56)}" fill="#fffdf2" stroke="${p.line}" stroke-width=".9" transform="rotate(${a} ${x} ${y})"/>`,
    )
    .join("") + oval(x, y, r * 0.4, r * 0.4, p.c.trim);
/** The vine under its smile, where its leaves hang, and its gold acorn. */
const VINE: Partial<
  Record<BodyView, { d: string; hang: readonly number[][]; at: number[] }>
> = {
  front: {
    d: "M20 71Q50 93 80 71",
    hang: [
      [27, 75.6],
      [38, 80.4],
      [62, 80.4],
      [73, 75.6],
    ],
    at: [50, 82.6],
  },
  front3q: {
    d: "M21 74Q42 91.4 79 67",
    hang: [
      [29, 78.6],
      [50, 80.4],
      [62, 76.4],
      [72, 71.2],
    ],
    at: [39, 81.8],
  },
  side: {
    d: "M24 77Q44 86.6 70 66",
    hang: [
      [30, 79],
      [52, 77.6],
      [62, 72.2],
    ],
    at: [41, 80.6],
  },
};
/** The forest it wears: a cloak of long leaves, held by a vine and an acorn. */
export const leafCloak: WornDraw = (p, view) => {
  const behind = view === "back" || view === "back3q";
  const tones = [p.c.accent, mix(p.c.accent, p.c.body2 ?? p.c.body, 0.55)];
  const cloak = CLOAK[view]
    .map(([y, xs, long], row) =>
      xs
        .map((x, i) => {
          const c = {
            ...p,
            c: { ...p.c, accent: lit(tones[(i + row) % 2]!, 0.08 * row) },
          };
          const lean = (x - 50) * (behind ? 0.5 : 0.7);
          return leaf(c, x, y, {
            long,
            half: 5.6,
            up: -90 + Math.abs(lean),
            dir: lean < 0 ? -1 : 1,
            w: 1.4,
          });
        })
        .join(""),
    )
    .join("");
  const vine = VINE[view];
  const [bx, by] = view === "back3q" ? [46, 49] : [45, 49];
  return {
    back:
      cloak +
      (behind
        ? bloom(p, bx!, by!, 4.2) +
          bloom(p, bx! + 19, by! + 13, 3.4) +
          bloom(p, bx! - 11, by! + 17, 3)
        : view === "side"
          ? bloom(p, 65, 50, 3.6)
          : ""),
    backOver: behind || view === "side" ? "body" : undefined,
    under: view === "side" ? "armL" : undefined,
    front:
      vine &&
      stroke(vine.d, p.line, 3.8) +
        stroke(vine.d, mix(p.c.accent, "#7a5230", 0.5), 2) +
        vine.hang
          .map(([x, y], i) =>
            leaf(p, x!, y!, {
              long: 7.4,
              half: 2.6,
              up: -64,
              dir: i % 2 ? 1 : -1,
              veins: false,
              w: 1.1,
            }),
          )
          .join("") +
        acorn(p, vine.at[0]!, vine.at[1]!),
  };
};
const acorn = (p: BodyPaint, x: number, y: number) => {
  const nut = `M${x - 3.6} ${y}C${x - 3.6} ${f(y + 3.4)} ${x - 1} ${f(y + 5)} ${x} ${f(y + 6.4)}C${x + 1} ${f(y + 5)} ${x + 3.6} ${f(y + 3.4)} ${x + 3.6} ${y}Z`;
  const cap = `M${f(x - 4.6)} ${f(y + 0.6)}C${f(x - 4.6)} ${f(y - 4.4)} ${f(x + 4.6)} ${f(y - 4.4)} ${f(x + 4.6)} ${f(y + 0.6)}Q${x} ${f(y + 2)} ${f(x - 4.6)} ${f(y + 0.6)}Z`;
  return (
    fill(nut, lit(p.c.trim, 0.2)) +
    oval(x - 1.2, y + 2.4, 0.8, 1.4, "#fff", 0.7) +
    stroke(nut, p.line, 1.3) +
    fill(cap, "#8a5a2e") +
    stroke(cap, p.line, 1.3)
  );
};

/* ------------------------------------------------------ spring festival */

/** Its sash: round it under its smile, tied in a bow at its back. */
const SASH: Record<BodyView, string> = {
  front: "M14 71Q50 89 86 71V78Q50 97 14 78Z",
  front3q: "M14 76Q44 89 86 67V74.6Q46 97 14 83Z",
  side: "M14 79Q44 87 86 63V71Q48 95 14 86Z",
  back3q: "M14 66Q50 81 86 70V78Q50 89 14 74Z",
  back: "M14 67Q50 82 86 67V75Q50 90 14 75Z",
};
const CORD: Record<BodyView, string> = {
  front: "M14 74.6Q50 93 86 74.6",
  front3q: "M14 79.6Q45 93 86 70.8",
  side: "M14 82.6Q46 91 86 67",
  back3q: "M14 70Q50 85 86 74",
  back: "M14 71Q50 86 86 71",
};
const bow = (p: BodyPaint, x: number, y: number, k: number) => {
  const c = p.c.accent;
  const loop = (dir: 1 | -1) => {
    const d =
      "M0 0C4 -8 12 -11.6 16.6 -9.4C20 -7.4 19 2 15.4 4.6C11 7 4 4 0 0Z";
    return (
      `<g transform="scale(${dir} 1)">` +
      fill(d, dir < 0 ? lit(c, 0.3) : c) +
      fill(
        "M0 0C5 -1 11 -1.6 17.8 -2C18 1 17 3.6 15.4 4.6C11 7 4 4 0 0Z",
        deep(c),
        0.4,
      ) +
      stroke(d, p.line, 1.6) +
      `</g>`
    );
  };
  const tail = (dir: 1 | -1) => {
    const d = "M0 1C2 5 4 9 7.6 13.4L9 10L12.6 10.4C9 7 6 4 3 0Z";
    return `<g transform="scale(${dir} 1)">${fill(d, mix(c, deep(c), 0.4))}${stroke(d, p.line, 1.4)}</g>`;
  };
  return (
    `<g transform="translate(${x} ${y}) scale(${k} 1)">` +
    tail(1) +
    tail(-1) +
    loop(1) +
    loop(-1) +
    `<rect x="-3.4" y="-4" width="6.8" height="7.4" rx="2.4" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1.4"/></g>`
  );
};
/** A paper lantern on a cord from its leaf's tip. */
const lantern = (p: BodyPaint, x: number, y: number) => {
  const d = `M${f(x - 5.6)} ${f(y + 8)}C${f(x - 5.6)} ${f(y + 4)} ${f(x - 3)} ${f(y + 3)} ${x} ${f(y + 3)}C${f(x + 3)} ${f(y + 3)} ${f(x + 5.6)} ${f(y + 4)} ${f(x + 5.6)} ${f(y + 8)}C${f(x + 5.6)} ${f(y + 12)} ${f(x + 3)} ${f(y + 13)} ${x} ${f(y + 13)}C${f(x - 3)} ${f(y + 13)} ${f(x - 5.6)} ${f(y + 12)} ${f(x - 5.6)} ${f(y + 8)}Z`;
  return (
    stroke(
      `M${x} ${y}V${f(y + 3)}M${x} ${f(y + 13)}V${f(y + 17)}`,
      p.line,
      1.4,
    ) +
    fill(d, mix(p.c.trim, "#ff8a5c", 0.25)) +
    oval(x, y + 8, 3.6, 4, "#fff3c4") +
    stroke(
      `M${f(x - 5)} ${f(y + 6.4)}H${f(x + 5)}M${f(x - 5)} ${f(y + 9.8)}H${f(x + 5)}`,
      deep(p.c.accent),
      0.8,
      0.6,
    ) +
    stroke(d, p.line, 1.5) +
    stroke(
      `M${f(x - 2.6)} ${f(y + 3)}H${f(x + 2.6)}M${f(x - 2.6)} ${f(y + 13)}H${f(x + 2.6)}`,
      p.c.accent,
      1.9,
    ) +
    stroke(`M${x} ${f(y + 14.6)}V${f(y + 17)}`, p.c.accent, 1.8)
  );
};
/** The leaf tip on the side away from its pin. */
const FREE_TIP: Record<BodyView, [number, number]> = {
  front: [28.2, 15.4],
  front3q: [30.8, 17.6],
  side: [35.6, 18.6],
  back3q: [69.4, 17.6],
  back: [71.8, 15.4],
};

/* ----------------------------------------------------------- sunflower */

/** Petals round its upper body, like the sun's rays: it is the flower. */
const rays = (p: BodyPaint, view: BodyView) => {
  const cx = view === "side" ? 53 : 50;
  const behind = view === "back" || view === "back3q";
  const petal = (deg: number, long: number, half: number, tone: string) => {
    const d = `M${f(-half * 0.6)} 0C${f(-half * 1.3)} ${f(-long * 0.5)} ${f(-half * 0.7)} ${f(-long * 0.86)} 0 ${-long}C${f(half * 0.7)} ${f(-long * 0.86)} ${f(half * 1.3)} ${f(-long * 0.5)} ${f(half * 0.6)} 0Z`;
    return (
      `<g transform="translate(${cx} 66) rotate(${deg}) translate(0 -19)">` +
      fill(d, tone) +
      stroke(`M0 ${f(-long * 0.5)}V${f(-long * 0.84)}`, "#c9780f", 0.8, 0.7) +
      stroke(d, p.line, 1.5) +
      `</g>`
    );
  };
  const ring = (from: number, long: number, half: number, tone: string) =>
    Array.from({ length: 11 }, (_, i) => from + i * 20 - 100)
      .filter((a) => Math.abs(a) <= 112)
      .map((a) => petal(a, long, half, tone))
      .join("");
  return (
    ring(10, 23, 5.4, behind ? "#e8960f" : "#f3a51c") +
    ring(0, 22, 5.8, behind ? "#ffbe2e" : "#ffd23f")
  );
};
/** Its green cup, from behind. */
const cup = (p: BodyPaint, x: number) =>
  [-64, -32, 0, 32, 64]
    .map(
      (a) =>
        `<g transform="rotate(${a} ${x} 50)">${leaf(p, x, 47, { long: 15, half: 4.2, up: -90, dir: 1, w: 1.3 })}</g>`,
    )
    .join("");

export const SPROUTLING_REFITS: Refits = {
  // On its head, not floating round the stem.
  "moss-crown": (_, view, own) => ({
    ...own,
    accTop: redrawn(own.accTop, placed([HEAD_X[view], 34.5], 1.16, 0, 8)),
  }),
  "blossom-pin": (p, view, own) => {
    const outline = view === "side" ? SIDE : ROUND;
    const clip = p.id("n-sash");
    const behind = view === "back" || view === "back3q";
    const c = p.c.accent;
    const sash =
      `<clipPath id="${clip}"><path d="${outline}"/></clipPath><g clip-path="url(#${clip})">` +
      fill(SASH[view], c) +
      shade([40, 60, 34, 30], deep(c), 0.35) +
      stroke(CORD[view], p.line, 3.4) +
      stroke(CORD[view], p.c.trim, 1.8) +
      `</g>` +
      stroke(outline, p.line, 2);
    const [tx, ty] = FREE_TIP[view];
    const tied =
      view === "back"
        ? bow(p, 50, 71, 1) + rootCurl(p, 50, 81)
        : view === "back3q"
          ? bow(p, 58, 71, 0.9) + rootCurl(p, 60, 81)
          : "";
    const at = added(own, "body", {
      over: sash + tied,
      under: !behind && view !== "front" ? bow(p, 73, 69, 0.7) : undefined,
    });
    return added(at, "top", { over: lantern(p, tx, ty) });
  },
  "sunflower-crown": (p, view, own) => {
    const behind = view === "back" || view === "back3q";
    const [x, y] = [HEAD_X[view], 37] as const;
    return added(
      { ...own, accTop: redrawn(own.accTop, placed([x, y], 1.14)) },
      "body",
      {
        under: rays(p, view),
        over: behind ? cup(p, view === "back" ? 50 : 52) : undefined,
      },
    );
  },
  // A little shorter: within its rarity's drawing cost (cost.ts).
  "aurora-veil": (_, view, own) => ({
    ...own,
    accBack: redrawn(own.accBack, placed([HEAD_X[view], 34], 0.95)),
    ...(own.accTop && {
      accTop: redrawn(own.accTop, placed([HEAD_X[view], 37], 0.96)),
    }),
  }),
};
