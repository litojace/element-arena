// The Packed Bag frame (the First steps section, Epic): a canvas backpack
// with your picture in its round window. A blanket rolled on top, a bottle
// and a map in the side pockets, a stuffed pocket with two buckles in front.
import { arc, at, f, GOLD, lit } from "../boss-frames/kit.mjs";
import { pastPortrait } from "../frame-portrait.mjs";
import { svg } from "../story-frames/kit.mjs";
import {
  box,
  clipped,
  ellipse,
  fill,
  front,
  inked,
  line,
  slice,
} from "./kit.mjs";

const CANVAS = {
  light: "#b9d289",
  mid: "#7f9f54",
  dark: "#435c2c",
  ink: "#1a2610",
};
const LEATHER = {
  light: "#d99a5c",
  mid: "#a4632f",
  dark: "#613315",
  ink: "#2c1508",
};
const WOOL = {
  light: "#ffb59d",
  mid: "#e2684c",
  dark: "#98331f",
  ink: "#3d120a",
};
const STITCH = "#eef3cf";
const BODY =
  "M-36 -64H36C50 -64 57 -56 58 -42L61 44C61 60 54 66 40 66H-40C-54 66 -61 60 -61 44L-58 -42C-57 -56 -50 -64 -36 -64Z";

/** A water bottle and a rolled map, standing in the side pockets. */
const bottle = () =>
  inked(box(-5.6, -25, 11.2, 30, 3.4), "#4aa8d8", "#0f2f45", 1.5) +
  fill(box(-4.2, -23.4, 3, 26, 1.4), "#bfeaff") +
  fill(box(2.4, -23.4, 2.4, 26, 1.2), "#2470a0") +
  inked(box(-4, -31.4, 8, 6.6, 1.4), "#f2f5fa", "#0f2f45", 1.4);
const map = () =>
  inked(box(-4.8, -28, 9.6, 34, 1), "#f5e3b8", "#4a2f12", 1.5) +
  fill("M1.4 -27.4H4.2V5H1.4Z", "#cda868") +
  ellipse(0, -28, 4.8, 2.3, "#fff6dc", "stroke='#4a2f12' stroke-width='1.4'") +
  line("M-1.6 -28.2A1.8 .9 0 0 1 1.8 -28", "#a87c3c", 0.9) +
  inked("M-5.4 -19H5.4V-15H-5.4Z", "#e2453c", "#4a1010", 1.2);

/** A side pocket, gathered by an elastic hem; `s` is its side. */
const pocket = (s) =>
  inked(
    `M${s * 52} 8H${s * 65}C${s * 68} 20 ${s * 68.8} 44 ${s * 63.4} 52H${s * 50}Z`,
    lit(CANVAS, s < 0 ? -0.15 : -0.4),
    CANVAS.ink,
    1.7,
  ) +
  line(`M${s * 54} 11.4H${s * 64.4}`, lit(CANVAS, 0.5), 1.8) +
  line(
    `M${s * 62} 20C${s * 64} 30 ${s * 64} 40 ${s * 61} 48`,
    lit(CANVAS, s < 0 ? 0.35 : -0.75),
    1.6,
  );

export function packedBagRing() {
  const c = CANVAS;
  let b = at(-60.4, 16, -5, bottle()) + at(60.4, 16, 5, map());
  b += inked(BODY, c.mid, c.ink, 2.2);
  b += clipped(
    "bag",
    BODY,
    fill("M-70 -70H70V-56H-70Z", lit(c, 0.45)) +
      fill("M50 -70H70V70H44C54 30 54 -20 50 -70Z", lit(c, -0.5)) +
      fill("M-70 54H70V70H-70Z", lit(c, -0.6)) +
      fill("M-61 -60C-52 -20 -52 20 -61 60Z", lit(c, 0.35)),
  );
  // Seams over the shoulders.
  for (const s of [-1, 1])
    b += line(
      `M${s * 51} -52C${s * 53} -48 ${s * 54} -44 ${s * 54} -38`,
      STITCH,
      1.1,
      "stroke-dasharray='2.6 2.4'",
    );
  b += pocket(-1) + pocket(1);
  // The round window: leather piping, stitched on.
  const l = LEATHER;
  b += `<circle r='53' fill='none' stroke='${l.ink}' stroke-width='8.4'/><circle r='53' fill='none' stroke='${l.mid}' stroke-width='5.6'/>`;
  b += line(arc(54.4, 200, 340), l.light, 1.7);
  b += line(arc(54.4, 25, 155), l.dark, 1.7);
  b += `<circle r='52.4' fill='none' stroke='#ffe3b8' stroke-width='1' stroke-dasharray='3 2.6'/>`;
  return svg(pastPortrait("out", b));
}

/** The blanket: a roll seen from the front, its spiral at the right end. */
function roll() {
  const w = WOOL;
  const d = box(-45, -81, 90, 19, 8);
  let b = inked(d, w.mid, w.ink, 2);
  b += clipped(
    "roll",
    d,
    fill("M-46 -82H46V-76H-46Z", w.light) +
      fill("M-46 -67.4H46V-60H-46Z", w.dark) +
      [-33, -7, 19]
        .map(
          (x) =>
            fill(`M${x - 3} -82H${x + 4}V-60H${x - 3}Z`, "#fff0dc", 0.85) +
            fill(`M${x - 3} -67.4H${x + 4}V-60H${x - 3}Z`, "#c48d78"),
        )
        .join(""),
  );
  b += ellipse(
    39.4,
    -71.5,
    7.4,
    9.5,
    w.light,
    `stroke='${w.ink}' stroke-width='1.8'`,
  );
  b += line(
    "M39.6 -71.4C41.6 -72.4 41 -75.4 38.4 -75C35 -74.4 34.6 -68.4 38.8 -67.2C43.4 -66.4 45 -72 43.2 -76",
    w.dark,
    1.5,
  );
  return b;
}
/** A leather strap with a brass buckle, from (x, y0) down to y1. */
const strap = (x, y0, y1, buckle) =>
  inked(box(x - 4.6, y0, 9.2, y1 - y0, 2), LEATHER.mid, LEATHER.ink, 1.6) +
  fill(box(x - 3.4, y0 + 1.2, 2.2, y1 - y0 - 2.6, 1), LEATHER.light) +
  fill(box(x + 1.8, y0 + 1.2, 2, y1 - y0 - 2.6, 1), LEATHER.dark) +
  `<path d='${box(x - 6.4, buckle - 4, 12.8, 8, 1.8)}' fill='${LEATHER.dark}' stroke='${GOLD.ink}' stroke-width='4.2'/>` +
  `<path d='${box(x - 6.4, buckle - 4, 12.8, 8, 1.8)}' fill='none' stroke='${GOLD.mid}' stroke-width='2.2'/>` +
  line(`M${x - 6} ${buckle - 4.3}H${x + 5.6}`, GOLD.light, 1) +
  line(`M${x} ${buckle - 3.4}V${buckle + 2.6}`, GOLD.light, 1.3);

/** The front pocket: full, its flap held by two straps. */
function frontPocket() {
  const c = CANVAS;
  const sack =
    "M-37 46H37C41 58 40 70 31 73C14 76.6 -14 76.6 -31 73C-40 70 -41 58 -37 46Z";
  const flap =
    "M-39 44C-20 50.5 20 50.5 39 44C42 50 41 56 37 59C18 64.6 -18 64.6 -37 59C-41 56 -42 50 -39 44Z";
  return (
    inked(sack, lit(c, -0.2), c.ink, 2) +
    clipped(
      "sack",
      sack,
      fill("M-42 67.5C-20 72 20 72 42 67.5V80H-42Z", lit(c, -0.75)),
    ) +
    inked(flap, lit(c, 0.3), c.ink, 1.9) +
    line("M-36 48.4C-18 53.8 18 53.8 36 48.4", lit(c, 0.9), 1.5) +
    line(
      "M-34 56.6C-16 61.4 16 61.4 34 56.6",
      STITCH,
      1,
      "stroke-dasharray='2.6 2.4'",
    )
  );
}

export const packedBagFront = front([-50, -84, 100, 162], () => {
  // A carrying loop behind the roll, then what is strapped on.
  const loop = "M-10 -62C-10 -66 10 -66 10 -62";
  return (
    line(loop, LEATHER.ink, 5) +
    roll() +
    strap(-22, -82.4, -55, -60.5) +
    strap(22, -82.4, -55, -60.5) +
    frontPocket() +
    strap(-21, 48, 71, 65.5) +
    strap(21, 48, 71, 65.5)
  );
});
