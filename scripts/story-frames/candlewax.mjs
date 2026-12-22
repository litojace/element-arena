// The Candlewax frame (chapter 6, Lumiwick's: docs/story/chapter-6.md):
// black basalt with embers in its joints, warm wax run down it from the top
// and set, and one small flame that leans.
import { INK, P, arc, bandBase, f, inked, line, pt, svg } from "./kit.mjs";

/** Basalt, ember, wax, and flame in Lumiwick's orange (emberwing.color). */
const C = {
  rock: ["#4a4252", "#3a3341", "#564d5f"],
  rockLit: "#8b7f96",
  ember: "#ff8a4f",
  emberDeep: "#a8321a",
  wax: "#ffdca6",
  waxShade: "#e6a765",
  waxLit: "#fff6df",
  flame: "#ff8a4f",
  flameMid: "#ffc24a",
  flameLit: "#fff6c9",
};

/** The cut end of a basalt column, set in the band. */
function column(a0, a1, out, fill) {
  const g = 1;
  const mid = (a0 + a1) / 2;
  const d = `M${P(pt(50.9, a0 + g), pt(out - 1.6, a0 + g), pt(out, mid), pt(out - 1.6, a1 - g), pt(50.9, a1 - g))}Z`;
  return (
    `<path d='${d}' fill='${fill}' stroke='${INK}' stroke-width='.9' stroke-linejoin='round'/>` +
    line(
      `M${P(pt(out - 2.4, a0 + g + 1.4))}L${P(pt(out - 1.2, mid))}`,
      C.rockLit,
      1.1,
      "opacity='.85'",
    )
  );
}

/** Runs of wax from the top: each a lane, how far it ran, how thick. */
const RUNS = [
  [58.4, -90, -22, 2.7],
  [54.6, -90, -44, 3.3],
  [58.6, -90, -52, 3.2],
  [58.4, -90, -164, 2.7],
  [54.4, -90, -140, 3.3],
  [58.6, -90, -124, 3.2],
  [54.2, -90, -62, 3.4],
  [54.4, -90, -112, 3.4],
];
function wax() {
  const run = ([r, from, to, w], colour, grow, dy = 0) => {
    const [a, b] = from < to ? [from, to] : [to, from];
    const [x, y] = pt(r, to);
    return (
      `<g transform='translate(0 ${dy})'>` +
      line(arc(a, b, r), colour, f(2 * (w + grow))) +
      // The set drop at the end is a little fatter than its run.
      `<circle cx='${x}' cy='${y}' r='${f(w * 1.22 + grow)}' fill='${colour}'/></g>`
    );
  };
  let b = RUNS.map((r) => run(r, INK, 1.2)).join("");
  b += RUNS.map((r) => run(r, C.waxShade, 0)).join("");
  b += RUNS.map((r) => run(r, C.wax, -0.7, -0.7)).join("");
  // Shine on the longest runs and on each drop.
  b += line(arc(-76, -30, 59.2), C.waxLit, 1.3);
  b += line(arc(-156, -106, 59.2), C.waxLit, 1.3);
  for (const [r, , to] of RUNS.slice(0, 6)) {
    const [x, y] = pt(r, to);
    b += `<circle cx='${f(x - 0.9)}' cy='${f(y - 1)}' r='.9' fill='#fff'/>`;
  }
  return b;
}

export function candlewaxRing() {
  let b = bandBase(C.emberDeep);
  b += `<circle r='55' fill='none' stroke='${C.ember}' stroke-width='5.4'/>`;
  const cuts = [
    -30, -11, 7, 27, 44, 63, 81, 100, 118, 137, 154, 173, 191, 210, 232, 254,
    276, 300, 330,
  ];
  for (let i = 0; i < cuts.length - 1; i++)
    b += column(cuts[i], cuts[i + 1], 60 + (i % 3) * 0.8, C.rock[i % 3]);
  // Embers glowing through three cracks.
  for (const a of [36, 90, 146]) {
    const d = `M${P(pt(51.4, a - 1.2), pt(54.4, a + 0.7), pt(56.8, a - 0.5), pt(59.6, a + 0.9))}M${P(pt(54.4, a + 0.7), pt(56.2, a + 3))}`;
    b += line(d, C.emberDeep, 2.6) + line(d, C.flameMid, 1.1);
  }
  return svg(b + wax());
}

/** The top of the wax's outline on the ring, in the crest's own units. */
const RIM_LINE = "M-21 -2.41A93.3 93.3 0 0 1 21 -2.41";
const STUB =
  "M-17 18C-18 13 -13 13.6 -11.4 10.6C-10 7.4 -9.4 3 -8 1.6Q0 -1.4 8 1.6C9.4 4 9 8 11 10C13 12.4 18 12.6 17 18Q0 21.4 -17 18Z";
/** A candle's stub in its own wax, the flame leaning as if you moved. */
export function candlewaxCrest() {
  return svg(
    `<defs><radialGradient id='h'><stop offset='.2' stop-color='${C.flameMid}' stop-opacity='.6'/><stop offset='1' stop-color='${C.flame}' stop-opacity='0'/></radialGradient></defs>` +
      `<circle cx='2' cy='-9' r='19' fill='url(#h)'/>` +
      // The ring's wax keeps its ink line over the glow.
      `<path d='${RIM_LINE}' fill='none' stroke='${INK}' stroke-width='2.4'/>` +
      inked(STUB, C.wax, 1.7) +
      `<path d='M8 1.6C9.4 4 9 8 11 10C13 12.4 18 12.6 17 18Q9 20 1 20C6 14 6.4 7 4.6 .6Z' fill='${C.waxShade}' opacity='.75'/>` +
      // Its outline again, over the shade.
      inked(STUB, "none", 1.7) +
      `<ellipse cy='1.6' rx='8' ry='2.5' fill='${C.waxShade}' stroke='${INK}' stroke-width='1.2'/>` +
      line("M-6.2 5C-6.8 8.6 -7.6 11.6 -9.6 13.4", C.waxLit, 1.8) +
      line("M0 1.4L.8 -3", INK, 2) +
      inked(
        "M-3.6 -2.4C-8 -8 -3.4 -12.6 -.6 -16C1.4 -18.6 4.4 -21.4 10.4 -23.4C8.2 -18.8 9.4 -15.6 9 -11.4C8.6 -6.4 5.4 -2.4 1.6 -1.6Q-1.4 -1.2 -3.6 -2.4Z",
        C.flame,
        1.6,
      ) +
      `<path d='M-2.2 -3.6C-4.8 -8 -.6 -11.4 2 -14Q4 -16 6.6 -17.8C5.6 -14 7.2 -11.6 6.4 -8.4C5.6 -5 3.4 -3 1.2 -2.8Q-.8 -2.6 -2.2 -3.6Z' fill='${C.flameMid}'/>` +
      `<path d='M-.6 -4.2C-1.6 -7 1.4 -9 3 -11.2C3.4 -8.4 4 -5 1.4 -3.8Q.2 -3.4 -.6 -4.2Z' fill='${C.flameLit}'/>`,
    "-30 -30 60 52",
  );
}
