import type { BodyPaint, BodyView } from "../../pets/pet-bodies";
import { mix } from "../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, shade, stroke, url } from "../kit";
import { seated, type Seen } from "../shellkin-place";
import type { WornDraw, WornPieces } from "./worn";

/**
 * What Shellkin wears. What sits on its head is drawn on the head as
 * shellkin.ts draws it, then put in its place with it (`seated`); a hat about
 * the middle of its brow, 16 to each side. From behind its shell hides its
 * head and neck: only a tall hat stands out past it.
 */
const SEEN: Partial<Record<BodyView, Seen>> = {
  front: "front",
  front3q: "turned",
  side: "side",
};

/* ---------------------------------------------------------------- hats */

/** The middle of its brow, the hat's size there, and its tilt. */
const BROW: Record<Seen, { x: number; y: number; k: number; turn: number }> = {
  front: { x: 50, y: 53.2, k: 1, turn: 0 },
  turned: { x: 36, y: 53.8, k: 1, turn: 0 },
  side: { x: 21.4, y: 45, k: 0.9, turn: 5 },
};
/** How far what is pinned on a hat's front has moved round, of its half width. */
const FACE: Record<Seen, number> = { front: 0, turned: -0.42, side: -0.82 };
const onBrow = (seen: Seen, svg: string) => {
  const { x, y, k, turn } = BROW[seen];
  return seated(
    seen,
    `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${svg}</g>`,
  );
};

/** A gold anchor, `k` narrowing it as it turns. */
const anchor = (p: BodyPaint, x: number, y: number, k: number) => {
  const d = "M0 -2.2V2.6M-1.5 -1H1.5M-2.8 0.8Q-2.4 2.9 0 2.9Q2.4 2.9 2.8 0.8";
  const eye = `<circle cy="-2.9" r="0.8" fill="none" stroke="#ffd166" stroke-width=".9"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${k} 1)">${stroke(d, p.line, 2.6)}${stroke(d, "#ffd166", 1.2)}${eye}</g>`;
};
function sailorCap(p: BodyPaint, seen: Seen) {
  const navy = p.c.accent,
    white = p.c.trim;
  const shadow = mix(white, navy, 0.34);
  const crown =
    "M-15 -5.6C-21.4 -8 -21 -15 -13 -17.6C-5 -20.2 9 -20 15.4 -16.6C21.4 -13.4 20.6 -7.6 15 -5.6Q0 -0.6 -15 -5.6Z";
  const band = "M-16 -0.8Q0 4.6 16 -0.8L15.2 -7Q0 -2 -15.2 -7Z";
  // Its two ribbons hang behind, from where the band is tied.
  const tie = seen === "side" ? 13.6 : seen === "turned" ? 14.6 : 15;
  const ribbon = (dx: number, dy: number, tone: string) => {
    const d = `M${tie - 1.6} -4C${f(tie + dx * 0.4)} ${f(dy * 0.4)} ${f(tie + dx * 0.6)} ${f(dy * 0.7)} ${f(tie + dx - 1.8)} ${dy}L${f(tie + dx + 0.6)} ${f(dy - 1.4)}L${f(tie + dx + 2.4)} ${f(dy + 0.6)}C${f(tie + dx + 1.6)} ${f(dy * 0.5)} ${f(tie + dx * 0.7 + 1.6)} ${f(dy * 0.2)} ${tie + 1.4} -5Z`;
    return fill(d, tone) + stroke(d, p.line, 1.2);
  };
  return (
    ribbon(5, 9, mix(navy, deep(navy), 0.6)) +
    ribbon(1.4, 11, lit(navy, 0.18)) +
    form(
      p,
      "crown",
      crown,
      lit(white, 0.3),
      shade([-3, -13, 17, 8], shadow, 0.75) +
        // Soft folds gathered into the band.
        stroke(
          "M-12 -7.4Q-12.6 -11 -10.4 -13.4M-6 -5.6Q-6.6 -8.4 -5.4 -10.4M6 -5.6Q6.8 -8.4 5.6 -10.6M12 -7.4Q13.2 -10.6 11.4 -13",
          shadow,
          1.1,
          0.85,
        ),
      { w: 1.9 },
    ) +
    form(
      p,
      "band",
      band,
      lit(navy, 0.16),
      stroke("M-15.4 -5.2Q0 -0.2 15.4 -5.2", white, 0.9, 0.85) +
        fill("M7 -8H18V6H7Z", deep(navy), 0.4),
      { w: 1.7 },
    ) +
    anchor(
      p,
      FACE[seen] * 14,
      -1 - Math.abs(FACE[seen]) * 2,
      seen === "side" ? 0.7 : 1,
    ) +
    `<circle cy="-19" r="2.7" fill="${lit(navy, 0.2)}" stroke="${p.line}" stroke-width="1.4"/>` +
    oval(-0.8, -19.9, 0.9, 0.6, "#fff", 0.7)
  );
}

function topHat(p: BodyPaint, seen: Seen | "behind") {
  const silk = lit(p.c.trim, 0.22),
    band = lit(p.c.accent, 0.62);
  const wall =
    "M-11.4 -1.6C-10.6 -8 -11 -15 -13 -21.4Q0 -24.8 13 -21.4C11 -15 10.6 -8 11.4 -1.6Q0 2.4 -11.4 -1.6Z";
  const brim =
    "M-18.4 -3.2C-15.6 -1.6 -12 -3.8 -10 -3.6Q0 0.6 10 -3.6C12 -3.8 15.6 -1.6 18.4 -3.2C18.6 0.6 9 3.4 0 3.4C-9 3.4 -18.6 0.6 -18.4 -3.2Z";
  const at = seen === "behind" ? null : FACE[seen] * 10.6 + 5.4;
  return (
    `<g transform="rotate(-7)">` +
    form(
      p,
      "silk",
      wall,
      silk,
      fill("M4 -26H16V4H4Z", deep(p.c.trim), 0.6) +
        // The sheen down its silk.
        fill(
          "M-8.6 -25C-7 -15 -7 -8 -7.8 0H-4.4C-4 -8 -4.2 -16 -5.2 -25Z",
          "#fff",
          0.34,
        ) +
        fill(
          "M-2.6 -25C-1.8 -15 -1.8 -8 -2 0H-0.8C-0.6 -8 -0.8 -16 -1.4 -25Z",
          "#fff",
          0.2,
        ) +
        fill("M-14 -7.4Q0 -3 14 -7.4V-1.6Q0 2.8 -14 -1.6Z", band) +
        stroke("M-14 -6.6Q0 -2.2 14 -6.6", lit(band, 0.8), 0.8, 0.8) +
        fill("M5 -8H14V4H5Z", deep(band), 0.35),
      { w: 1.9 },
    ) +
    `<ellipse cy="-21.6" rx="12.9" ry="2.7" fill="${lit(p.c.trim, 0.5)}" stroke="${p.line}" stroke-width="1.6"/>` +
    form(
      p,
      "brim",
      brim,
      silk,
      stroke("M-16.4 -1.4Q0 4.6 16.4 -1.4", lit(p.c.trim, 0.7), 1, 0.8),
      { w: 1.8 },
    ) +
    // A small feather tucked in its band.
    (at === null
      ? ""
      : fill(
          `M${f(at)} -2.4C${f(at + 0.4)} -8 ${f(at + 2)} -12 ${f(at + 5.4)} -14.6C${f(at + 6.4)} -9.6 ${f(at + 4.6)} -5 ${f(at)} -2.4Z`,
          "#f3e3bf",
        ) +
        stroke(
          `M${f(at)} -2.4C${f(at + 0.4)} -8 ${f(at + 2)} -12 ${f(at + 5.4)} -14.6C${f(at + 6.4)} -9.6 ${f(at + 4.6)} -5 ${f(at)} -2.4Z`,
          p.line,
          1.1,
        ) +
        stroke(
          `M${f(at)} -2.4Q${f(at + 1.8)} -8 ${f(at + 4.4)} -12`,
          "#b98b4a",
          0.8,
        )) +
    `</g>`
  );
}
const hat =
  (draw: (p: BodyPaint, seen: Seen) => string): WornDraw =>
  (p, view) => {
    const seen = SEEN[view];
    return seen ? { front: onBrow(seen, draw(p, seen)) } : {};
  };

/* ------------------------------------------------------- mask and snorkel */

/** The mask's rim round its eyes, the light on its glass, and its snorkel. */
const MASK: Record<
  Seen,
  {
    rim: string;
    glare: string;
    strap: string;
    tube: string;
    tip: [number, number];
    clip: [number, number];
    w: number;
  }
> = {
  front: {
    rim: "M30.4 62.8C30.4 56 34 53.6 41 53.6C46 53.6 48 55 50 55C52 55 54 53.6 59 53.6C66 53.6 69.6 56 69.6 62.8C69.6 69.6 66 71.8 60 71.8C54.6 71.8 53 67.4 50 67.4C47 67.4 45.4 71.8 40 71.8C34 71.8 30.4 69.6 30.4 62.8Z",
    glare:
      "M33.6 60.6Q34.2 57.2 38 56.4M53.4 60.6Q53.8 57.4 57 56.4M64.6 69.4Q67.2 67.8 67.4 64.6",
    strap: "",
    tube: "M56.6 77.2C67 79.6 74.8 76.6 74.8 67V47",
    tip: [74.8, 47],
    clip: [74.8, 60],
    w: 3.2,
  },
  turned: {
    rim: "M18.2 63C18 56.4 20 54 24 54C28 54 29.4 55.4 31 55.4C33 55.4 34.6 54 39.4 54C46.4 54 49.6 56.4 49.6 63C49.6 69.8 46 72.2 40 72.2C34.6 72.2 33.4 67.8 30.8 67.8C28.4 67.8 27.8 72.2 24.4 72.2C20.4 72.2 18.4 69.8 18.2 63Z",
    glare:
      "M33.4 61Q33.8 57.8 37 56.8M20.6 61Q20.8 58 22.8 57M45 69.8Q47.2 68.2 47.4 65",
    strap: "M50 62Q53 61.6 55 60.4",
    tube: "M36.4 77.8C48 80.4 56.6 77 56.6 67.4V47.6",
    tip: [56.6, 47.6],
    clip: [56.6, 60.4],
    w: 3.2,
  },
  side: {
    rim: "M7 47.4C11 45.8 17.4 45.8 20 48C22.4 50.4 22.4 57.6 20 60C17.6 61.6 11.6 61.6 7.6 60.6C5.8 56.6 5.8 51 7 47.4Z",
    glare: "M10.4 52Q10.6 48.8 13.6 48.4",
    strap: "M22 53.4Q29 52 36 53.4",
    tube: "M12.4 66.4C22 68.6 27.6 65.4 27.6 57V34.6",
    tip: [27.6, 34.6],
    clip: [27.6, 53],
    w: 2.6,
  },
};
function divingMask(p: BodyPaint, seen: Seen) {
  const { rim, glare, strap, tube, tip, clip, w } = MASK[seen];
  const rubber = p.c.trim,
    hose = p.c.accent;
  const [tx, ty] = tip,
    [cx, cy] = clip;
  return (
    (strap &&
      stroke(strap, p.line, 5.4) +
        stroke(strap, mix(rubber, deep(rubber), 0.6), 3.4)) +
    fill(rim, "#dff8ff", 0.24) +
    stroke(glare, "#fff", 1.7, 0.95) +
    stroke(rim, p.line, w + 2.2) +
    stroke(rim, rubber, w) +
    `<g transform="translate(-.5 -.6)">${stroke(rim, lit(rubber, 0.9), w * 0.26, 0.9)}</g>` +
    // The snorkel: its hose from its mouth up past its crown, striped.
    stroke(tube, p.line, 6.4) +
    stroke(tube, hose, 4.2) +
    `<g transform="translate(-.9 0)">${stroke(tube, lit(hose, 0.8), 1, 0.85)}</g>` +
    [3.4, 8]
      .map((dy) =>
        stroke(`M${f(tx - 2)} ${ty + dy}H${f(tx + 2)}`, "#fff", 2, 0.95),
      )
      .join("") +
    `<ellipse cx="${tx}" cy="${f(ty - 0.8)}" rx="3.2" ry="1.7" fill="${deep(hose)}" stroke="${p.line}" stroke-width="1.4"/>` +
    `<rect x="${f(cx - 3.4)}" y="${f(cy - 1.8)}" width="6.8" height="3.6" rx="1.4" fill="${rubber}" stroke="${p.line}" stroke-width="1.2"/>`
  );
}

/* --------------------------------------------- round its neck, on the art's box */

/**
 * The scarf rolled round its neck, seen past its chin (its head lies over
 * it), and its knot, on its left.
 */
const SCARF: Record<
  Seen,
  { roll: string; stripe: string; knot: [number, number] }
> = {
  front: {
    roll: "M29.8 69C28.6 83 37 91 50 91C63 91 71.4 83 70.2 69L62 66H38Z",
    stripe: "M31 74C32.8 84 40 88.2 50 88.2C60 88.2 67.2 84 69 74",
    knot: [62.4, 85.4],
  },
  turned: {
    roll: "M20.4 75C22 86 29.4 91.4 37.6 91.4C50 91.4 57.8 83.4 56.2 69.6L48 66H26Z",
    stripe: "M23 79.4C26 86 31 88.6 37.6 88.6C46.6 88.6 53.4 84 55 74.6",
    knot: [49, 85.8],
  },
  side: {
    roll: "M21.8 68.6C22 73.6 25.6 79.6 31.6 82L43 66L33 58Z",
    stripe: "M24.2 69.6C24.8 73.6 27.8 77.6 32.4 79.4",
    knot: [27.6, 78],
  },
};
const scarfTail = (
  p: BodyPaint,
  x: number,
  y: number,
  turn: number,
  long: number,
  tone: string,
) => {
  const d = `M-1.7 0C-2.8 ${f(long * 0.4)} -4 ${f(long * 0.7)} -3.8 ${long}L-0.4 ${f(long * 0.84)}L3 ${f(long * 1.02)}C3.4 ${f(long * 0.6)} 2.4 ${f(long * 0.3)} 1.7 0Z`;
  return (
    `<g transform="translate(${x} ${y}) rotate(${turn})">` +
    fill(d, tone) +
    stroke(
      `M-3.1 ${f(long * 0.72)}L-0.4 ${f(long * 0.6)}L2.6 ${f(long * 0.76)}`,
      "#fff",
      0.9,
      0.9,
    ) +
    stroke(d, p.line, 1.4) +
    `</g>`
  );
};
function captainScarf(p: BodyPaint, view: BodyView) {
  const seen = SEEN[view];
  if (!seen) return {};
  const { roll, stripe, knot } = SCARF[seen];
  const [x, y] = knot;
  const c = p.c.trim;
  return {
    under: seen === "side" ? ("footL" as const) : ("head" as const),
    front:
      form(
        p,
        "scarf",
        roll,
        url(p, "n-trim"),
        stroke(stripe, "#fff", 1.5, 0.95) +
          stroke(
            `M${f(x - 6.4)} ${f(y + 1.4)}L${f(x - 1)} ${y}M${f(x + 5.4)} ${f(y - 5)}L${f(x + 1)} ${f(y - 1)}`,
            deep(c),
            1.1,
            0.7,
          ),
        { w: 1.8 },
      ) +
      scarfTail(p, x, y, -58, 9.4, mix(c, deep(c), 0.4)) +
      scarfTail(p, x, y, 6, seen === "side" ? 11 : 5.4, lit(c, 0.12)) +
      `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="3" fill="${lit(c, 0.26)}" stroke="${p.line}" stroke-width="1.5" transform="rotate(-24 ${x} ${y})"/>` +
      oval(x - 0.9, y - 1, 1.1, 0.6, "#fff", 0.7, -24),
  };
}

/** A pearl, lit from the upper left with a blush of its owner's colour. */
const pearl = (p: BodyPaint, x: number, y: number, r: number) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${mix(p.c.trim, p.c.body, 0.22)}" stroke="${p.line}" stroke-width="${r > 2.6 ? 1.3 : 1}"/>` +
  oval(x - r * 0.14, y - r * 0.16, r * 0.66, r * 0.64, "#fff", 0.95) +
  oval(x + r * 0.34, y + r * 0.42, r * 0.3, r * 0.2, p.c.cheek, 0.45);
/** Its find: the big pearl in the open shell it came in, set in gold. */
const inShell = (p: BodyPaint, x: number, y: number) => {
  const gold = "#ffcf5c";
  const fan =
    "M0 3.4C-3.4 3 -6.2 0.6 -6.4 -2.4Q-5.6 -4.4 -4 -3.8Q-3.4 -6 -1.6 -5Q0 -7 1.6 -5Q3.4 -6 4 -3.8Q5.6 -4.4 6.4 -2.4C6.2 0.6 3.4 3 0 3.4Z";
  return (
    `<g transform="translate(${x} ${y})">` +
    fill(fan, gold) +
    stroke(
      "M0 3L-4 -3M0 3L-1.6 -4.4M0 3L1.6 -4.4M0 3L4 -3",
      deep(gold),
      0.9,
      0.8,
    ) +
    stroke(fan, p.line, 1.4) +
    `</g>` +
    pearl(p, x, y + 1, 3.3)
  );
};
/** Its strand: round its chin from angle to angle (0 is straight down). */
const STRAND: Record<
  "front" | "turned",
  { x: number; y: number; from: number; to: number; drop: number }
> = {
  front: { x: 50, y: 65.8, from: -72, to: 72, drop: 0 },
  turned: { x: 36, y: 66.4, from: -48, to: 78, drop: -10 },
};
function pearls(p: BodyPaint, view: BodyView) {
  const seen = SEEN[view];
  if (!seen) return {};
  if (seen === "side")
    return {
      under: "footL" as const,
      front:
        [
          [32.4, 64.6],
          [31.6, 68.4],
          [30, 71.8],
          [27.6, 74.6],
          [24.4, 72.6],
        ]
          .map(([x, y]) => pearl(p, x!, y!, 2))
          .join("") + inShell(p, 26.4, 79),
    };
  const { x, y, from, to, drop } = STRAND[seen];
  const at = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return [x + 20 * Math.sin(a), y + 19.6 * Math.cos(a)] as const;
  };
  const step = 12;
  const n = Math.floor((to - from) / step);
  const strand = Array.from({ length: n + 1 }, (_, i) => {
    const deg = from + (i * (to - from)) / n;
    return pearl(p, ...at(deg), 2.35 - Math.abs(deg - drop) * 0.007);
  }).join("");
  const [dx, dy] = at(drop);
  return { front: strand + inShell(p, f(dx), f(dy + 1.2)) };
}

export const SHELLKIN_WORN: WornPieces = {
  "sailor-cap": hat(sailorCap),
  // Tall enough to stand out past its shell, three-quarters from behind.
  "top-hat": (p, view) =>
    view === "back3q"
      ? { back: onBrow("turned", topHat(p, "behind")) }
      : hat(topHat)(p, view),
  "scuba-mask": (p, view) => {
    const seen = SEEN[view];
    return seen ? { front: seated(seen, divingMask(p, seen)) } : {};
  },
  "captain-scarf": captainScarf,
  "pearl-necklace": pearls,
};
