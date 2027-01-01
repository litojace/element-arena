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
import type { WornDraw, WornPieces } from "./worn";

/**
 * What Quillpup's Epics wear, and what they add to a Rare's piece
 * (quillpup.ts): something on their backs, so they are known from behind.
 */
const GOLD = "#ffcc4d";
/** A soft five-pointed star. */
export const star = (
  x: number,
  y: number,
  r: number,
  line: string,
  color = GOLD,
) => {
  const d =
    Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5 - Math.PI / 2,
        k = i % 2 ? r * 0.52 : r;
      return `${i ? "L" : "M"}${f(x + Math.cos(a) * k)} ${f(y + Math.sin(a) * k)}`;
    }).join("") + "Z";
  return (
    fill(d, color) +
    oval(x - r * 0.2, y - r * 0.24, r * 0.3, r * 0.22, "#fff", 0.75, -30) +
    stroke(d, line, 1.3)
  );
};

/* ------------------------------------------------------------ hero cape */

/** The cape, its folds, and its gold hem, in each view. */
const CAPE: Record<BodyView, { d: string; hem: string; folds: string }> = {
  front: {
    d: "M36 70C27 74 19 82 14.6 90.4Q19 92.6 23.4 90.6Q28 93.6 33 91.4H67Q72 93.6 76.6 90.6Q81 92.6 85.4 90.4C81 82 73 74 64 70Z",
    hem: "M14.6 90.4Q19 92.6 23.4 90.6Q28 93.6 33 91.4M67 91.4Q72 93.6 76.6 90.6Q81 92.6 85.4 90.4",
    folds: "M31 77Q25 83 23.4 90M69 77Q75 83 76.6 90",
  },
  front3q: {
    d: "M38 70C30 75 25 82 23 90Q27 92.6 31 90.8H66Q72 94 77.6 91Q84 92.8 90 88.6C85 80 76 72.6 64 69Z",
    hem: "M23 90Q27 92.6 31 90.8M66 90.8Q72 94 77.6 91Q84 92.8 90 88.6",
    folds: "M68 76Q75 82 77.6 90.4M64 78Q67 84 67 90",
  },
  side: {
    d: "M47 72C58 67 68 66 76 70C84 75 91 81 96 87.4Q91 91 86 89Q80 93.4 74 90.6Q68 93.6 62 90.8C58 84 52 78 47 76Z",
    hem: "M96 87.4Q91 91 86 89Q80 93.4 74 90.6Q68 93.6 62 90.8",
    folds: "M62 73Q72 80 74 90M72 73Q82 80 86 88.4",
  },
  back3q: {
    d: "M41 47C47 51 58 51 64 46.6C71 58 79 74 83.6 87Q77 91.4 70 88.8Q61 92.8 52 89.8Q43 92.4 35 88.6Q29 90 24 86C27 73 34 58 41 47Z",
    hem: "M83.6 87Q77 91.4 70 88.8Q61 92.8 52 89.8Q43 92.4 35 88.6Q29 90 24 86",
    folds: "M43 58Q37 74 35 88M60 57Q68 73 70 88M52.6 80V89",
  },
  back: {
    d: "M38 47C44 51 56 51 62 47C69 58 78 74 82.6 87Q75 91.4 67 88.8Q58.6 92.8 50 89.8Q41.4 92.8 33 88.8Q25 91.4 17.4 87C22 74 31 58 38 47Z",
    hem: "M82.6 87Q75 91.4 67 88.8Q58.6 92.8 50 89.8Q41.4 92.8 33 88.8Q25 91.4 17.4 87",
    folds: "M40 58Q34 74 33 88M60 58Q66 74 67 88M50 81V89",
  },
};
/** The collar and its star at its throat. */
const CLASP: Partial<Record<BodyView, { band: string; at: [number, number] }>> =
  {
    front: { band: "M34.4 74.6Q50 84.6 65.6 74.6", at: [50, 80.6] },
    front3q: { band: "M34.6 76Q44 83.6 66 74", at: [42, 80.4] },
    side: { band: "M35 77.4Q44 81.6 60 72.6", at: [37.4, 79.6] },
  };
export interface CapeMake {
  color: string;
  paint: string;
  badge: (x: number, y: number, r: number) => string;
  /** Cut narrower than Superpup's: its share of the width. */
  wide?: number;
}
export const cape = (p: BodyPaint, view: BodyView, make: CapeMake) => {
  const { d, hem, folds } = CAPE[view];
  const { color: c, paint, badge, wide = 1 } = make;
  const behind = view === "back" || view === "back3q";
  const clasp = CLASP[view];
  const x = view === "back" ? 50 : 52.6;
  const cut = (svg: string) =>
    wide === 1
      ? svg
      : `<g transform="translate(${x} 0) scale(${wide} 1) translate(${-x} 0)">${svg}</g>`;
  return {
    back: cut(
      form(
        p,
        "cape",
        d,
        paint,
        shade([44, 68, 34, 24], deep(c), 0.4) +
          stroke(folds, deep(c), 2.4, 0.6) +
          `<g transform="translate(-1.6 -.4)">${stroke(folds, lit(c, 0.6), 1.1, 0.7)}</g>` +
          stroke(hem, GOLD, 5) +
          stroke(hem, lit(GOLD, 0.7), 1, 0.9),
        { w: 1.9 },
      ) +
        (behind
          ? // Its collar stands up round its neck; its star is on its back.
            form(
              p,
              "collar",
              view === "back"
                ? "M35.6 42.6Q42 48 50 48.4Q58 48 64.4 42.6L63.4 50.6Q50 57 36.6 50.6Z"
                : "M38.6 42.8Q45 48.2 52.8 48.4Q60 48 66 42.4L65.2 50.4Q53 57 39.8 50.6Z",
              lit(c, 0.2),
              "",
              { w: 1.6 },
            ) + badge(x, 69, 9.4)
          : ""),
    ),
    backOver: behind
      ? ("tail" as const)
      : view === "side"
        ? ("quills" as const)
        : undefined,
    on: clasp && {
      body:
        stroke(clasp.band, p.line, 6.4) +
        stroke(clasp.band, c, 4.2) +
        `<g transform="translate(0 -1)">${stroke(clasp.band, lit(c, 0.6), 0.9, 0.8)}</g>` +
        badge(...clasp.at, 5.2),
    },
  };
};

const heroCape: WornDraw = (p, view) =>
  cape(p, view, {
    color: p.c.trim,
    paint: url(p, "n-trim"),
    badge: (x, y, r) => star(x, y, r, p.line),
  });

/* ---------------------------------------------------------- rocket pack */

/** One rocket, standing on its nozzle at 0 0, its flame below it. */
const rocket = (p: BodyPaint, x: number, y: number, k = 1, turn = 0) => {
  const hull = "M-5 0V-17C-5 -22 -2.6 -26 0 -28C2.6 -26 5 -22 5 -17V0Z";
  const c = p.c.accent;
  return (
    `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k} 1)">` +
    fill("M-3.6 2C-4.6 6 -2 9 0 12.4C2 9 4.6 6 3.6 2Z", "#ff9b2e") +
    fill("M-2 2C-2.4 5 -1 6.6 0 8.6C1 6.6 2.4 5 2 2Z", "#fff0a0") +
    fill("M-3.4 -1H3.4L4.4 3H-4.4Z", p.c.trim) +
    stroke("M-3.4 -1H3.4L4.4 3H-4.4Z", p.line, 1.3) +
    fill(hull, "#f7f4ee") +
    fill("M1.6 0V-26.6C3.6 -24.6 5 -21 5 -17V0Z", "#c3c0cc") +
    fill(
      "M-5 -17C-5 -22 -2.6 -26 0 -28C2.6 -26 5 -22 5 -17Q0 -15.4 -5 -17Z",
      c,
    ) +
    fill("M1.4 -16.4C2 -20 1.6 -24 0 -28C2.6 -26 5 -22 5 -17Z", deep(c), 0.7) +
    fill("M-5 -5.6Q0 -4 5 -5.6V-2.6Q0 -1 -5 -2.6Z", c) +
    stroke("M-3 -14V-7.6", "#fff", 1.3) +
    stroke(hull, p.line, 1.6) +
    `</g>`
  );
};
/** A fin out to one side, past its quills. */
const fin = (p: BodyPaint, x: number, y: number, dir: 1 | -1) => {
  const d = "M0 -9C10 -7 20 -1 27 8.6C27.6 10.6 25 11 23 10.2C15 7 7 6 0 6Z";
  return (
    `<g transform="translate(${x} ${y}) scale(${dir} 1)">` +
    fill(d, p.c.accent) +
    fill(
      "M0 1C10 1 18 4 26 10C25 11 23 10.2 22 9.8C15 7 7 6 0 6Z",
      deep(p.c.accent),
      0.7,
    ) +
    stroke("M4 -5.6Q13 -3 20 3.4", lit(p.c.accent, 0.6), 1.2, 0.9) +
    stroke(d, p.line, 1.6) +
    `</g>`
  );
};
const harness = (p: BodyPaint, d: string) =>
  stroke(d, p.line, 5) +
  stroke(d, lit(p.c.trim, 0.3), 3) +
  stroke(d, lit(p.c.trim, 0.8), 0.7, 0.7);
/** Rocket Pup's pack: two rockets and two fins, over its quills. */
export const rocketPack: WornDraw = (p, view) => {
  if (view === "front")
    return {
      behind: { quills: fin(p, 64, 68, 1) + fin(p, 36, 68, -1) },
      on: {
        body:
          harness(p, "M38.6 74Q36.4 80 38.6 86M61.4 74Q63.6 80 61.4 86") +
          harness(p, "M37.4 81.6Q50 86 62.6 81.6") +
          star(50, 83.6, 3.6, p.line),
      },
    };
  if (view === "front3q")
    return {
      behind: { quills: fin(p, 66, 67, 1) + fin(p, 32, 69, -1) },
      on: {
        body:
          harness(p, "M58 73Q62 80 59.4 87") +
          harness(p, "M36 82Q46 86.6 61 81.6") +
          star(43, 84, 3.6, p.line),
      },
    };
  if (view === "side")
    return {
      on: {
        quills: rocket(p, 80, 77, 1, 12),
        body: harness(p, "M44 74C52 77 60 80 69 79"),
      },
    };
  const turned = view === "back3q";
  const x = turned ? 53 : 50;
  return {
    behind: {
      quills: turned
        ? fin(p, x + 12, 66, 1) + fin(p, x - 14, 65, -1)
        : fin(p, 64, 66, 1) + fin(p, 36, 66, -1),
    },
    on: {
      tail:
        harness(p, `M${x - 12} 58H${x + 12}M${x - 12} 70H${x + 12}`) +
        rocket(p, x - 7, 75, turned ? 0.92 : 1) +
        rocket(p, x + 7, 75, turned ? 0.92 : 1),
    },
  };
};

/* ------------------------------------------------------------- frost helm */

/** A shard of ice from its foot, lit on its left face. */
const shard = (
  p: BodyPaint,
  x: number,
  y: number,
  h: number,
  w: number,
  turn: number,
) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${turn})">` +
  fill(
    `M${-w} 0L${f(-w * 0.8)} ${f(-h * 0.7)}L0 ${-h}L${f(w * 0.8)} ${f(-h * 0.7)}L${w} 0Z`,
    "#8fd0f7",
  ) +
  fill(
    `M${-w} 0L${f(-w * 0.8)} ${f(-h * 0.7)}L0 ${-h}L${f(-w * 0.1)} 0Z`,
    "#e4f7ff",
  ) +
  fill(
    `M${f(w * 0.3)} 0L${f(w * 0.3)} ${f(-h * 0.76)}L${f(w * 0.8)} ${f(-h * 0.7)}L${w} 0Z`,
    p.c.accent,
    0.4,
  ) +
  stroke(
    `M${-w} 0L${f(-w * 0.8)} ${f(-h * 0.7)}L0 ${-h}L${f(w * 0.8)} ${f(-h * 0.7)}L${w} 0Z`,
    p.line,
    1.4,
  ) +
  `</g>`;
/** Its crest: ice in place of a feather. */
export const iceCrest = (p: BodyPaint, x: number, y: number) =>
  shard(p, x - 5, y + 1, 11, 2.6, -34) +
  shard(p, x + 5, y + 1, 11, 2.6, 34) +
  shard(p, x - 2.6, y + 1, 15, 3, -13) +
  shard(p, x + 3, y + 1, 14, 2.8, 15) +
  shard(p, x, y + 1, 18, 3.4, 0);
/** Snow on the helm and icicles off its rim, clear of its eyes. */
const RIME: Partial<
  Record<BodyView, { snow: string; ice: readonly (readonly number[])[] }>
> = {
  front: {
    snow: "M30.4 37C33 31 41 27.4 50 27.4C59 27.4 67 31 69.6 37Q67.4 41 64.4 38.4Q61.4 42.4 57.6 38.6Q53.6 42 50 38.4Q46 43 42.4 38.4Q38.6 41.6 35.6 38.4Q32.6 41 30.4 37Z",
    ice: [
      [26.6, 53.6, 6.6],
      [30.6, 51.6, 4.6],
      [69.4, 51.6, 4.6],
      [73.4, 53.6, 6.6],
    ],
  },
  front3q: {
    snow: "M29.4 37C32 31 40 27.4 49 27.4C58 27.4 66 31 69.6 37.4Q67 41 64 38.4Q60.6 42.4 57 38.6Q53 42 49 38.4Q45 43 41.4 38.4Q37.6 41.6 34.6 38.4Q31.6 41 29.4 37Z",
    ice: [
      [63.4, 51.4, 4.8],
      [68, 53.2, 6.8],
      [72.6, 55, 5],
    ],
  },
  side: {
    snow: "M31.4 38C34 31.4 41.6 27.6 49.4 27.6C57 27.6 63 31 66.4 37.4Q63.8 41 61 38.4Q57.4 42.4 54 38.6Q50 42 46.6 38.4Q42.6 42.6 39.4 38.6Q35 41.6 31.4 38Z",
    ice: [
      [63.4, 55.4, 6.6],
      [67.8, 56.4, 4.8],
    ],
  },
};
export const iceOnHelm: WornDraw = (p, view) => {
  const rime = RIME[view];
  if (!rime) return {};
  return {
    front:
      fill(rime.snow, "#ffffff") +
      stroke(rime.snow, mix(p.c.accent, p.c.body, 0.45), 1.3) +
      sheen(p, 44, 32, 9, 2.6, -8) +
      rime.ice
        .map(([x, y, h]) => {
          const d = `M${f(x! - 1.9)} ${y}L${x} ${f(y! + h!)}L${f(x! + 1.9)} ${y}Z`;
          return (
            fill(d, "#bfe8ff") +
            stroke(d, p.line, 1.1) +
            stroke(
              `M${f(x! - 0.6)} ${f(y! + 0.8)}V${f(y! + h! * 0.5)}`,
              "#fff",
              0.8,
            )
          );
        })
        .join(""),
  };
};

/* --------------------------------------------------------------- guitar */

/** Its guitar, neck up, the middle of its body at 0 0. */
const guitarArt = (p: BodyPaint) => {
  const body =
    "M-5.6 -8.6C-10 -13 -13.6 -9 -12.4 -4.6C-11.8 -2 -11.6 0 -13 3C-15.6 9.4 -10.6 15.6 0 15.6C10.6 15.6 15.6 9.4 13 3C11.6 0 11.8 -2 12.4 -4.6C13.6 -9 10 -13 5.6 -8.6C3.6 -6.6 -3.6 -6.6 -5.6 -8.6Z";
  const wood = "#8a4f2c";
  return (
    `<rect x="-2.5" y="-39" width="5" height="36" fill="${wood}" stroke="${p.line}" stroke-width="1.5"/>` +
    stroke(
      "M-1.6 -34H1.6M-1.6 -29.6H1.6M-1.6 -25.2H1.6M-1.6 -20.8H1.6M-1.6 -16.4H1.6",
      "#f6dfae",
      0.9,
    ) +
    `<path d="M-3.4 -38L-5.4 -47Q0 -50 5.4 -47L3.4 -38Z" fill="${p.c.accent}" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>` +
    [-45, -41.6]
      .map(
        (y) =>
          oval(-6, y, 1.4, 1.1, "#e8e4f0") + oval(6, y, 1.4, 1.1, "#e8e4f0"),
      )
      .join("") +
    form(
      p,
      "guitar",
      body,
      url(p, "n-trim"),
      shade([-3, -1, 14, 15], deep(p.c.trim), 0.55) +
        fill("M4 -6C10 -2 7 6 9 12C5 14 1 11 2 5C2.4 1 1 -3 4 -6Z", "#fff7dc"),
      { w: 1.8 },
    ) +
    `<rect x="-4.6" y="-2.6" width="9.2" height="3" rx="1" fill="${p.line}"/><rect x="-4.6" y="2.6" width="9.2" height="3" rx="1" fill="${p.line}"/>` +
    `<rect x="-5" y="8.6" width="10" height="2.8" rx="1" fill="#e8e4f0" stroke="${p.line}" stroke-width=".9"/>` +
    stroke("M-1 -36V9M1 -36V9", "#fff", 0.5, 0.8)
  );
};
const held = (p: BodyPaint, x: number, y: number, turn: number, k = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k} 1)">${guitarArt(p)}</g>`;
/** Rockstar's guitar slung on its back, its studded strap across its chest. */
export const guitar: WornDraw = (p, view) => {
  const strap = (d: string) =>
    stroke(d, p.line, 5.4) +
    stroke(d, p.c.accent, 3.4) +
    `<path d="${d}" fill="none" stroke="${GOLD}" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="0 4"/>`;
  if (view === "back" || view === "back3q")
    return {
      on: {
        tail: held(
          p,
          view === "back" ? 43 : 46,
          66,
          34,
          view === "back" ? 1 : 0.92,
        ),
      },
    };
  if (view === "side")
    return {
      on: {
        quills: held(p, 76.6, 68, 13, 0.55),
        body: strap("M40 74Q52 78 66 87"),
      },
    };
  return view === "front"
    ? {
        behind: { quills: held(p, 66, 70, -44) },
        on: { body: strap("M36.4 73.6Q48 80 64 87") },
      }
    : {
        behind: { quills: held(p, 70, 69, -36, 0.9) },
        on: { body: strap("M35.4 75Q46 80 60 88") },
      };
};

export const QUILLPUP_EPIC: WornPieces = { "hero-cape": heroCape };
