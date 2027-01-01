import type { BodyPaint, BodyView } from "../../pets/pet-bodies";
import { f, fill, lit, oval, stroke } from "../kit";
import type { Refits } from "../registry";
import { cape, star } from "./quillpup-epic";
import { added, placed, redrawn } from "./refit";
import type { WornDraw, WornParts } from "./worn";

/**
 * What Quillpup's Legendaries and Mythicals wear beside their own piece
 * (pets/legend/), and how their pieces sit on the new body.
 */
const GOLD = "#ffcf40";

/* ---------------------------------------------------------- sky paladin */

/** The socket only: its tall sky plume is its own piece. */
export const skyPlume = () => "";
/** A sun: a gold disc and eight rays. */
const sun = (p: BodyPaint, x: number, y: number, r: number) =>
  Array.from({ length: 8 }, (_, i) => {
    const d = `M${f(-r * 0.24)} ${f(-r * 0.62)}L0 ${-r}L${f(r * 0.24)} ${f(-r * 0.62)}Z`;
    return `<g transform="translate(${x} ${y}) rotate(${i * 45})">${stroke(d, p.line, 2)}${fill(d, GOLD)}</g>`;
  }).join("") +
  `<circle cx="${x}" cy="${y}" r="${f(r * 0.56)}" fill="${lit(GOLD, 0.35)}" stroke="${p.line}" stroke-width="1.2"/>` +
  oval(x - r * 0.18, y - r * 0.2, r * 0.18, r * 0.13, "#fff", 0.9);
const SUN_ON_HELM: Partial<Record<BodyView, [number, number]>> = {
  front: [50, 39],
  front3q: [38.6, 39.6],
  side: [31.6, 41],
};
/** Its gold helm, a sun on its brow, and a sky-blue cape. */
export const paladin = (
  p: BodyPaint,
  view: BodyView,
  helm: WornParts,
): WornParts => {
  const sky = "#7db8ee";
  const worn = cape(p, view, {
    color: sky,
    paint: sky,
    badge: (x, y, r) => sun(p, x, y, r),
    wide: 0.88,
  });
  const at = SUN_ON_HELM[view];
  return {
    ...worn,
    under: helm.under,
    front: helm.front && helm.front + (at ? sun(p, at[0], at[1], 5.4) : ""),
  };
};

/* ---------------------------------------------------------- inferno mane */

/** A flame from its foot at 0 0, its tip bent `bend`. */
const flame = (
  p: BodyPaint,
  x: number,
  y: number,
  turn: number,
  long: number,
  half: number,
  bend: number,
) => {
  const d = (k: number) => {
    const l = long * k,
      h = half * k,
      b = bend * k;
    return `M0 ${f(h * 0.5)}C${f(-h * 1.3)} ${f(h * 0.2)} ${f(-h * 1.3)} ${f(-l * 0.4)} ${f(-h * 0.4 + b * 0.3)} ${f(-l * 0.62)}C${f(b * 0.5)} ${f(-l * 0.76)} ${f(b * 0.8)} ${f(-l * 0.9)} ${b} ${-l}C${f(b + h * 0.6)} ${f(-l * 0.76)} ${f(h * 1.5)} ${f(-l * 0.5)} ${f(h * 1.1)} ${f(-l * 0.2)}C${f(h)} ${f(h * 0.2)} ${f(h * 0.5)} ${f(h * 0.5)} 0 ${f(h * 0.5)}Z`;
  };
  return (
    `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(turn)})">` +
    fill(d(1), "#ff6a1f") +
    fill(d(0.74), "#ffb22e") +
    fill(d(0.44), "#fff0a6") +
    stroke(d(1), p.line, 1.5) +
    `</g>`
  );
};
const MANE_X: Record<BodyView, number> = {
  front: 50,
  front3q: 52,
  side: 56,
  back3q: 51,
  back: 50,
};
/** A mane of living fire all round its quills; from behind it burns on them. */
export const fireMane: WornDraw = (p, view) => {
  const x = MANE_X[view];
  const behind = view === "back" || view === "back3q";
  const from = view === "side" ? -14 : -104,
    to = view === "side" ? 116 : 104;
  const n = view === "side" ? 7 : 9;
  const ring = Array.from({ length: n }, (_, i) => {
    const a = from + ((to - from) * i) / (n - 1);
    const r = (a * Math.PI) / 180;
    return flame(
      p,
      x + Math.sin(r) * 24,
      50 - Math.cos(r) * 20,
      a * 0.72,
      i % 2 ? 12.6 : 14.8,
      4.8,
      a < 0 ? 2.4 : -2.4,
    );
  }).join("");
  const licks = behind
    ? [
        [-15, 48, -14],
        [15, 48, 14],
        [0, 44, 0],
        [-9, 63, -8],
        [9, 63, 8],
      ]
        .map(([dx, y, a]) =>
          flame(p, x + dx!, y!, a!, 14, 4.4, dx! < 0 ? 2 : -2),
        )
        .join("")
    : "";
  return { back: ring, on: licks ? { quills: licks } : undefined };
};

/* ------------------------------------------------------------ comet king */

const CROWN: Partial<
  Record<BodyView, { band: string; rays: readonly number[][]; gem: number[] }>
> = {
  front: {
    band: "M29 46.4Q50 34.6 71 46.4",
    rays: [
      [36, 42.4, -16, 7],
      [43, 40.6, -8, 9],
      [57, 40.6, 8, 9],
      [64, 42.4, 16, 7],
      [50, 40, 0, 11.4],
    ],
    gem: [50, 40.6],
  },
  front3q: {
    band: "M27.6 47Q46 34.8 71 46.6",
    rays: [
      [31.4, 43.8, -14, 7],
      [47, 40.4, 6, 9],
      [55.6, 41, 12, 9],
      [63.4, 43, 18, 7],
      [38.6, 41, -4, 11.4],
    ],
    gem: [38.6, 41.4],
  },
  side: {
    band: "M27.4 47.4Q42 37 66 44.6",
    rays: [
      [40, 41.2, 2, 9],
      [48.6, 40.8, 9, 9],
      [57, 42, 16, 7],
      [31.4, 43.8, -10, 11],
    ],
    gem: [31.6, 44],
  },
};
/** A crown of starlight on its brow; over it a comet of its own flies. */
export const cometCrown: WornDraw = (p, view) => {
  const crown = CROWN[view];
  const x = view === "side" ? 51 : view === "front3q" ? 50.5 : 50;
  const comet = placed([x, 19], 0.8);
  const tail = `M${x} 15.6C${x + 8} 12 ${x + 17} 11 ${x + 27} 8.4C${x + 22} 12.6 ${x + 19} 14 ${x + 24} 15.4C${x + 17} 17.6 ${x + 9} 20.6 ${x} 22.4Z`;
  return {
    under: view === "side" ? "earL" : undefined,
    front:
      crown &&
      crown.rays
        .map(([rx, ry, turn, h]) => {
          const d = `M-3.4 1L0 ${-h!}L3.4 1Z`;
          return (
            `<g transform="translate(${rx} ${ry}) rotate(${turn})">` +
            fill(d, p.c.trim) +
            fill(`M0 ${-h!}L3.4 1H0Z`, "#e59a12", 0.8) +
            stroke(d, p.line, 1.4) +
            `</g>`
          );
        })
        .join("") +
        stroke(crown.band, p.line, 6) +
        stroke(crown.band, p.c.trim, 3.8) +
        stroke(crown.band, "#fff6c9", 1, 0.9) +
        star(crown.gem[0]!, crown.gem[1]!, 4.4, p.line, "#ffffff"),
    top: comet(
      fill(tail, p.c.body2 ?? p.c.accent, 0.55) +
        fill(
          `M${x} 16.6C${x + 7} 14 ${x + 13} 13.4 ${x + 20} 12.6C${x + 14} 16 ${x + 8} 19 ${x} 21.4Z`,
          "#ffffff",
          0.85,
        ) +
        star(x, 19, 5.4, p.line, p.c.trim),
    ),
  };
};

/* ------------------------------------------------------------ dragonling */

/** Its dragon's tail round its near side, a spade at its tip. */
const dragonTail = (p: BodyPaint, x: number, y: number, k = 1) => {
  const d = "M0 2C8 6 17 4 20 -3C21.4 -7 19.6 -10 17.6 -11.4";
  const spade =
    "M17.6 -11C14 -12 12.6 -15 13.6 -18.6C16 -18.4 18 -19.4 19.8 -22C22 -19 24 -17.6 26 -17.4C25.4 -13.6 22 -11 17.6 -11Z";
  return (
    `<g transform="translate(${x} ${y}) scale(${k} 1)">` +
    stroke(d, p.line, 8.4) +
    stroke(d, p.c.body, 5.8) +
    stroke("M2 1C9 4 15.6 2.6 18.4 -4", lit(p.c.body, 0.45), 1.5, 0.8) +
    fill(spade, p.c.trim) +
    stroke("M18.4 -12.6Q19.6 -16 20 -19", lit(p.c.trim, 0.7), 1, 0.9) +
    stroke(spade, p.line, 1.6) +
    `</g>`
  );
};
const TAIL_AT: Record<BodyView, [number, number, number]> = {
  front: [62, 84, 1],
  front3q: [62, 85, 1],
  side: [66, 84, 1],
  back3q: [57, 84, 1],
  back: [52, 84, 1],
};

export const QUILLPUP_REFITS: Refits = {
  "dragon-wings": (p, view, own) => {
    const behind = view === "back" || view === "back3q";
    const tail = dragonTail(p, ...TAIL_AT[view]);
    return behind
      ? added(own, "tail", { over: tail })
      : added(own, "body", { under: tail });
  },
  // Its wings a little lower, on the new helm's rim; its plume in its socket.
  "winged-helm": (_, view, own) => ({
    ...own,
    accTop: redrawn(
      own.accTop,
      placed([50, 35], 0.88, view === "side" ? -1 : 0, -0.6),
    ),
  }),
  "flame-crest": (_, view, own) => ({
    ...own,
    accTop: redrawn(own.accTop, placed([50, 36], 0.94, 0, 2)),
  }),
  // A little smaller: within their rarity's drawing cost (cost.ts).
  "comet-tail": (_, view, own) => ({
    ...own,
    tail: redrawn(own.tail, placed([view === "back" ? 50 : 62, 81], 0.84)),
  }),
  "void-mane": (_, __, own) => ({
    ...own,
    accTop: redrawn(own.accTop, placed([76, 22], 0.9)),
  }),
};
