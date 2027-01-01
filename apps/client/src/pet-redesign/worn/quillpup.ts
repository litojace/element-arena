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
import { cometCrown, fireMane, paladin, skyPlume } from "./quillpup-legend";
import {
  guitar,
  iceCrest,
  iceOnHelm,
  QUILLPUP_EPIC,
  rocketPack,
} from "./quillpup-epic";
import { isRich, richer, type WornPaint, type WornPieces } from "./worn";

/**
 * What Quillpup wears. On its brow, under the quiff and over its brows and
 * eyes (from y 48.5); a helm takes the quiff's place. From behind its quills
 * are its back: what it wears lies under them, and only what sticks out past
 * them is drawn.
 */
const isBack = (view: BodyView) => view === "back" || view === "back3q";

/** From the side its near ear stands out through what goes round its head. */
const roundEar = (view: BodyView) =>
  view === "side" ? ("earL" as const) : undefined;

/* -------------------------------------------------------------- bandana */

/** The band across its brow, its white dots, and its knot. */
const BANDANA = {
  front: {
    band: "M27.2 47.4C33 42.4 41 40.6 50 40.6C59 40.6 67 42.4 72.8 47.4L74 53.2C68 48.4 59.4 46.8 50 46.8C40.6 46.8 32 48.4 26 53.2Z",
    dots: [
      [30.6, 48.2],
      [36, 45.2],
      [42.6, 43.8],
      [50, 43.6],
      [57.4, 43.8],
      [64, 45.2],
      [69.4, 48.2],
    ],
    knot: [73.8, 49.6],
  },
  front3q: {
    band: "M26.2 48.6C30 43 36 41 43 41C54 41 65 43.4 72.4 48.6L73.8 54.6C65.4 49.6 54 47.2 43 47.2C36 47.2 30 48.8 25.2 53.6Z",
    dots: [
      [28.8, 48.8],
      [33.4, 45.6],
      [39.4, 44],
      [46.4, 43.8],
      [53.6, 44.6],
      [60.8, 46.2],
      [67.4, 48.6],
    ],
    knot: [73.6, 51.2],
  },
  side: {
    band: "M29.4 50.2C31.6 45 35.4 42 41 41.8C50 41.6 59 43.8 66.4 48.8L67.6 54.6C59 49.8 50 47.8 41 48C35.8 48.2 32 50.2 28 55.2Z",
    dots: [
      [32, 48.8],
      [37, 45.6],
      [43.4, 44.8],
      [50.4, 45.6],
      [57.4, 47.4],
      [63.4, 50],
    ],
    knot: [67.4, 51.6],
  },
} as const;
const tail = (
  p: BodyPaint,
  x: number,
  y: number,
  turn: number,
  long: number,
) => {
  const d = `M-1.8 0C-3 ${f(long * 0.4)} -4.4 ${f(long * 0.7)} -4 ${long}L-0.6 ${f(long * 0.86)}L3 ${f(long * 1.04)}C3.4 ${f(long * 0.6)} 2.4 ${f(long * 0.3)} 1.8 0Z`;
  return (
    `<g transform="translate(${x} ${y}) rotate(${turn})">` +
    fill(d, mix(p.c.trim, deep(p.c.trim), 0.35)) +
    stroke(
      `M0.2 1.6C-0.4 ${f(long * 0.4)} -0.6 ${f(long * 0.6)} -0.6 ${f(long * 0.74)}`,
      deep(p.c.trim),
      1,
      0.8,
    ) +
    stroke(d, p.line, 1.4) +
    `</g>`
  );
};
function bandana(p: BodyPaint, view: BodyView) {
  if (isBack(view)) {
    // The knot's tails, out past its quills on its left.
    const x = view === "back" ? 23.6 : 25;
    return { back: tail(p, x, 48, 74, 12) + tail(p, x + 0.4, 50, 42, 12.6) };
  }
  const { band, dots, knot } = BANDANA[view as keyof typeof BANDANA];
  const [x, y] = knot;
  const c = p.c.trim;
  return {
    under: roundEar(view),
    front:
      tail(p, x, y, -78, 11.6) +
      tail(p, x, y + 1, -38, 12.4) +
      form(
        p,
        "bandana",
        band,
        url(p, "n-trim"),
        shade([44, 43, 27, 8], deep(c), 0.45) +
          dots.map(([dx, dy]) => oval(dx, dy, 1.25, 1.05, "#fff")).join("") +
          // Folds gathered toward the knot.
          stroke(
            `M${f(x - 8)} ${f(y - 2.6)}L${f(x - 1)} ${f(y - 0.4)}M${f(x - 7)} ${f(y - 0.2)}L${f(x - 1)} ${f(y + 1)}`,
            deep(c),
            1,
            0.7,
          ),
        { w: 1.7 },
      ) +
      `<ellipse cx="${x}" cy="${y}" rx="3" ry="3.5" fill="${lit(c, 0.2)}" stroke="${p.line}" stroke-width="1.5" transform="rotate(12 ${x} ${y})"/>` +
      stroke(`M${f(x - 1)} ${f(y - 1.6)}q1.4 .9 1.2 2.9`, deep(c), 0.9, 0.8),
  };
}

/* -------------------------------------------------------------- goggles */

/** A round glass in its leather and brass rim; `k` narrows it as it turns. */
const lens = (p: BodyPaint, x: number, y: number, k: number, turn = 0) => {
  const brass = mix(p.c.trim, "#ffd27a", 0.62);
  return (
    `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k} 1)">` +
    oval(0, 0, 7.7, 7.7, p.line) +
    oval(0, 0, 6.7, 6.7, brass) +
    oval(-0.6, -0.9, 6, 5.8, lit(brass, 0.6), 0.55) +
    oval(0, 0, 5.2, 5.2, p.line) +
    oval(0, 0, 4.5, 4.5, "#6fb4e0") +
    fill("M-4.5 0A4.5 4.5 0 0 0 4.5 0Q0 -2.6 -4.5 0Z", "#c9ecff", 0.95) +
    oval(-1.6, -1.9, 1.5, 1.1, "#fff", 0.95, -30) +
    stroke("M1.4 3L3.4 0.6", "#fff", 0.9, 0.9) +
    `</g>`
  );
};
function goggles(p: BodyPaint, view: BodyView) {
  if (isBack(view)) return {};
  const leather = mix(p.c.trim, p.c.accent, 0.45);
  const strap = (d: string) =>
    stroke(d, p.line, 6) +
    stroke(d, leather, 3.8) +
    stroke(d, lit(leather, 0.55), 0.8, 0.7);
  const buckle = (x: number, y: number, turn: number) =>
    `<rect x="${f(x - 1.8)}" y="${f(y - 2.6)}" width="3.6" height="5.2" rx="1" fill="${mix(p.c.trim, "#ffd27a", 0.62)}" stroke="${p.line}" stroke-width="1.1" transform="rotate(${turn} ${x} ${y})"/>`;
  if (view === "side")
    return {
      under: roundEar(view),
      front:
        strap("M40 41.4C48 40.6 58 43.6 66.6 49.4") +
        buckle(55, 43, 16) +
        lens(p, 31.6, 44.4, 0.42, 14) +
        lens(p, 37.4, 42.2, 0.72, 14),
    };
  if (view === "front3q")
    return {
      front:
        strap("M27.4 45.8Q32 42 37 41.6Q58 40.6 72 48.4") +
        buckle(62.6, 43.6, 16) +
        lens(p, 32.4, 42, 0.8, -4) +
        lens(p, 47.2, 41, 0.97),
    };
  return {
    front:
      strap("M27.8 48Q50 35.4 72.2 48") +
      // The bridge between the glasses.
      stroke("M48 41.4Q50 39.8 52 41.4", p.line, 3.4) +
      lens(p, 41.4, 41.4, 1) +
      lens(p, 58.6, 41.4, 1),
  };
}

/* ----------------------------------------------------------- knight's helm */

const HELM = {
  front: {
    dome: "M25 53.4C23.4 37.4 34 27.8 50 27.8C66 27.8 76.6 37.4 75 53.4C71.6 52.4 69.6 49.6 66 47.6C61 45 55.4 45.4 52.6 48.6L50 54L47.4 48.6C44.6 45.4 39 45 34 47.6C30.4 49.6 28.4 52.4 25 53.4Z",
    rim: "M25 53.4C28.4 52.4 30.4 49.6 34 47.6C39 45 44.6 45.4 47.4 48.6L50 54L52.6 48.6C55.4 45.4 61 45 66 47.6C69.6 49.6 71.6 52.4 75 53.4",
    ridge: "M50 28.6V49",
    plume: [50, 29],
    lit: [39.4, 34.6],
    rivets: [
      [29.6, 47.4],
      [70.4, 47.4],
    ],
  },
  front3q: {
    dome: "M25 54C23 38.4 33 27.8 49 27.8C65 27.8 76 37.4 75 54C70.4 53.4 65 49.4 59 47.4C53.6 45.6 46 45.4 41.6 48.6L38.8 54L36.8 49C34.4 46.4 30.6 47.2 28.6 49.4C27 51.2 26.4 53 25 54Z",
    rim: "M25 54C26.4 53 27 51.2 28.6 49.4C30.6 47.2 34.4 46.4 36.8 49L38.8 54L41.6 48.6C46 45.4 53.6 45.6 59 47.4C65 49.4 70.4 53.4 75 54",
    ridge: "M47 28C40 32 37.4 40 38.2 49",
    plume: [47.6, 29],
    lit: [35, 36],
    rivets: [[66.4, 47.2]],
  },
  side: {
    dome: "M25.8 55C25.4 39 34 28 49.4 28C63.4 28 71 38 70 55C64 55 58 51.6 52 49C46 46.6 39 46 34.2 48.2C31 49.8 28.4 52.4 25.8 55Z",
    rim: "M25.8 55C28.4 52.4 31 49.8 34.2 48.2C39 46 46 46.6 52 49C58 51.6 64 55 70 55",
    ridge: "M27.4 47.4C31 36.4 39 30.6 50 30.8C59 31 65 36.4 67.6 44",
    plume: [52, 29],
    lit: [40, 36.6],
    rivets: [[59, 47.8]],
  },
} as const;
/** A feather that stands up from its socket and curls over, its barbs parted. */
const plume = (p: BodyPaint, x: number, y: number) => {
  const c = mix(p.c.accent, p.c.belly, 0.66);
  const d =
    "M-1.4 0.6C-4.6 -1.6 -6.4 -5.4 -5.6 -8.6L-4 -8C-4 -11.4 -1.6 -14 1.4 -15L2 -13.4C5.4 -15.6 10.6 -15.2 14 -12.4C16.6 -10.2 17.6 -6.6 16 -3.6C14.8 -1.6 11.8 -1.4 10.8 -3.2L12.2 -5.4L9.2 -4.2L9.4 -7L6.8 -4.4L6 -6.8L4.4 -3.4C3.4 -2.4 2.2 -1 1.6 0.8Z";
  const quill = "M0 0C-1.8 -5.6 1.4 -10.6 7 -11.4C10.8 -11.8 14 -9.6 14.4 -6";
  return (
    `<g transform="translate(${x} ${y}) scale(0.84)">` +
    fill(d, c) +
    fill(
      `${quill}C14 -3 11.8 -1.4 10.8 -3.2L12.2 -5.4L9.2 -4.2L9.4 -7L6.8 -4.4L6 -6.8L4.4 -3.4C3.4 -2.4 2.2 -1 1.6 0.8Z`,
      p.c.accent,
      0.36,
    ) +
    stroke(quill, p.c.accent, 1.1, 0.9) +
    stroke(
      "M-2.6 -5.4L-0.8 -4M-1.4 -10L0.8 -7.8M5 -13.4L5.4 -11.4M10.4 -13L10 -11",
      p.c.accent,
      0.8,
      0.7,
    ) +
    stroke(d, p.line, 1.5) +
    `</g>`
  );
};
const knightHelm = (p: WornPaint, view: BodyView) =>
  helm(p, view, isRich(p) ? iceCrest : plume);
function helm(
  p: BodyPaint,
  view: BodyView,
  crest: (p: BodyPaint, x: number, y: number) => string,
) {
  // From behind, only the plume stands up over its quills.
  if (view === "back") return { back: crest(p, 50, 25.6) };
  if (view === "back3q") return { back: crest(p, 50.4, 25.6) };
  const {
    dome,
    rim,
    ridge,
    plume: at,
    lit: shine,
    rivets,
  } = HELM[view as keyof typeof HELM];
  const c = p.c.trim;
  const brass = mix(p.c.accent, "#ffcf70", 0.7);
  return {
    under: roundEar(view),
    front:
      crest(p, at[0], at[1]) +
      form(
        p,
        "helm",
        dome,
        url(p, "n-trim"),
        shade([43, 40, 25, 19], deep(c), 0.62) +
          sheen(p, shine[0], shine[1], 8.6, 4.6, -34) +
          stroke(ridge, deep(c), 3.4, 0.75) +
          stroke(ridge, lit(c, 0.8), 1.3) +
          stroke(rim, p.line, 6.4) +
          stroke(rim, brass, 4.2) +
          stroke(rim, lit(brass, 0.8), 0.9, 0.9) +
          rivets
            .map(([x, y]) => oval(x, y - 4.4, 1.1, 1.1, p.line, 0.75))
            .join(""),
        { w: 1.9 },
      ) +
      `<ellipse cx="${at[0]}" cy="${at[1]}" rx="3.4" ry="2" fill="${brass}" stroke="${p.line}" stroke-width="1.2"/>`,
  };
}

/* -------------------------------------------------------------- bow tie */

/** One loop of the bow, from its knot out to the right, dotted. */
const loop = (p: BodyPaint, k: number) => {
  const c = p.c.trim;
  const d =
    "M0.6 -1.6C3.4 -5.4 8.4 -7 11.4 -6.4C13 -6 13.2 -3.4 12.8 0C13.2 3.4 13 6 11.4 6.4C8.4 7 3.4 5.4 0.6 1.6Z";
  return (
    `<g transform="scale(${k} 1)">` +
    fill(d, Math.abs(k) < 0.7 ? mix(c, deep(c), 0.4) : lit(c, 0.16)) +
    fill(
      "M0.6 1.6V-0.4C5 1.6 9 2.4 12.8 2.2C13 5 12.6 6.2 11.4 6.4C8.4 7 3.4 5.4 0.6 1.6Z",
      deep(c),
      0.45,
    ) +
    [
      [5.4, -2.6],
      [9.8, -3.6],
      [8, 0.6],
      [11, 3.2],
      [5.8, 2.8],
    ]
      .map(([x, y]) => oval(x!, y!, 0.95, 0.95, "#fff", 0.92))
      .join("") +
    stroke(
      "M1.6 -0.6Q3.6 -1.8 4.6 -1.4M1.6 0.8Q3.6 1.6 4.4 1.4",
      deep(c),
      0.9,
      0.9,
    ) +
    stroke(d, p.line, 1.6) +
    `</g>`
  );
};
/** Where the bow sits at its throat, how wide each loop shows. */
const BOW = {
  front: { x: 50, y: 79.2, near: 1, far: 1 },
  front3q: { x: 42, y: 79, near: 0.94, far: 0.68 },
  side: { x: 32.6, y: 79, near: 0.74, far: 0.4 },
} as const;
function bowTie(p: BodyPaint, view: BodyView) {
  if (isBack(view)) return {};
  const { x, y, near, far } = BOW[view as keyof typeof BOW];
  const c = p.c.trim;
  return {
    front:
      `<g transform="translate(${x} ${y})">` +
      loop(p, -far) +
      loop(p, near) +
      `<rect x="-2.7" y="-3.3" width="5.4" height="6.6" rx="2.2" fill="${lit(c, 0.36)}" stroke="${p.line}" stroke-width="1.5"/>` +
      stroke("M-0.8 -1.8V1.8M1 -1.6V1.6", deep(c), 0.8, 0.7) +
      `</g>`,
  };
}

/* ----------------------------------------------------------- headphones */

/** A cup over its ear: a soft pad and a lit ring; `k` narrows it. */
const cup = (p: BodyPaint, x: number, y: number, k: number) => {
  const c = p.c.trim,
    shell = mix(p.c.accent, p.c.body, 0.35);
  return (
    `<g transform="translate(${x} ${y}) scale(${k} 1)">` +
    `<rect x="-6.4" y="-8" width="12.8" height="16" rx="6.2" fill="${shell}" stroke="${p.line}" stroke-width="1.7"/>` +
    `<ellipse rx="4.4" ry="5.6" fill="${mix(c, deep(c), 0.5)}"/>` +
    `<ellipse rx="3.6" ry="4.7" fill="${c}"/>` +
    `<ellipse rx="1.7" ry="2.4" fill="${lit(c, 0.9)}"/>` +
    stroke("M-4.6 -4.6Q-2.6 -7 0.6 -6.8", "#fff", 1, 0.6) +
    `</g>`
  );
};
const headband = (p: BodyPaint, d: string) =>
  stroke(d, p.line, 5.6) +
  stroke(d, mix(p.c.accent, p.c.body, 0.35), 3.6) +
  stroke(d, p.c.trim, 1.3);
/** A cup's edge from behind, past its quills. */
const padEdge = (p: BodyPaint, x: number) =>
  `<rect x="${f(x - 4.4)}" y="45" width="8.8" height="10.4" rx="4.2" fill="${mix(p.c.accent, p.c.body, 0.35)}" stroke="${p.line}" stroke-width="1.6"/>` +
  stroke(`M${f(x + (x < 50 ? -2 : 2))} 48V52.4`, p.c.trim, 1.6);
function headphones(p: BodyPaint, view: BodyView) {
  // From behind, the cups stand out past its quills on both sides.
  if (view === "back")
    return {
      back: padEdge(p, 21.6) + padEdge(p, 78.4),
    };
  if (view === "back3q") return { back: padEdge(p, 23) };
  if (view === "side")
    return {
      front:
        headband(p, "M57 44C56.4 36 54 31.4 50.4 29") + cup(p, 57.4, 50.6, 1),
    };
  if (view === "front3q")
    return {
      front:
        headband(
          p,
          "M26.4 43.4C28.6 33.4 37 30.6 47.6 30.6C59 30.6 68.4 34.4 70.6 44",
        ) + cup(p, 71.6, 51, 0.86),
    };
  return {
    front:
      headband(
        p,
        "M26.6 45C27.6 34 37.4 30.4 50 30.4C62.6 30.4 72.4 34 73.4 45",
      ) +
      cup(p, 25.8, 51.4, 0.74) +
      cup(p, 74.2, 51.4, 0.74),
  };
}

export const QUILLPUP_WORN: WornPieces = {
  bandana,
  goggles: richer(goggles, rocketPack),
  "knight-helm": richer(knightHelm, iceOnHelm),
  "bow-tie": bowTie,
  headphones: richer(headphones, guitar),
  ...QUILLPUP_EPIC,
  "paladin-helm": (p, view) => paladin(p, view, helm(p, view, skyPlume)),
  "flame-mane": fireMane,
  "comet-crown": cometCrown,
};
