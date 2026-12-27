// The Inkwell frame (chapter 3, Inkpurr's: docs/story/chapter-3.md): black
// lacquer with a gold rim, a crescent tail curled along the foot, two ears
// and two eyes peeking over the top (one of the copies), and one paper
// lantern lit at the corner.
import {
  INK,
  P,
  arc,
  arcBlock,
  bandBase,
  f,
  inked,
  line,
  pt,
  svg,
} from "./kit.mjs";
import { pastPortrait } from "../frame-portrait.mjs";

/** Lacquer, Inkpurr's violet (RAID_BOSSES.gloomshade.color), gold, paper. */
const C = {
  lacquer: "#251d3f",
  lacquerDeep: "#15102a",
  sheen: "#9c7bff",
  gold: "#e3b95c",
  tail: "#7a5bd6",
  tailDeep: "#46329a",
  tailLit: "#c7b2ff",
  eye: "#ffe27a",
  paper: "#ffb648",
  paperDeep: "#e07a22",
  paperLit: "#fff0b4",
};

/**
 * The tail: out from behind the portrait (cut at its edge, for the places
 * that show the frame without one), thick along the ring's foot, thin
 * where it curls out.
 */
function tail() {
  const spine = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const a = 166 - 158 * t;
    const root = Math.max(0, 1 - t / 0.2);
    // The last fifth lifts off the ring and curls outward.
    const lift = Math.max(0, (t - 0.74) / 0.26);
    const thick =
      1.6 +
      4.6 *
        Math.sin(Math.PI * Math.min(1, Math.max(t, 0.2) * 0.92 + 0.06)) ** 0.8;
    // It ends in a soft point: a thick end reads as a cut one.
    const w = thick * (1 - 0.8 * Math.max(0, (t - 0.84) / 0.16) ** 1.8);
    spine.push({ a, r: 56.4 - 12.5 * root ** 1.7 + 7.6 * lift ** 1.6, w });
  }
  const out = spine.map(({ a, r, w }) => pt(r + w, a));
  const inside = spine.map(({ a, r, w }) => pt(r - w, a)).reverse();
  const tip = pt(64.6, 6.9);
  const shade = spine.map(({ a, r, w }) => pt(r + w * 0.2, a));
  const band = (from, to) => {
    const s = spine.slice(from, to);
    return `M${P(...s.map(({ a, r, w }) => pt(r + w, a)), ...s.map(({ a, r, w }) => pt(r - w, a)).reverse())}Z`;
  };
  return pastPortrait(
    "tail",
    inked(`M${P(...out, tip, ...inside)}Z`, C.tail, 2.4) +
      `<path d='M${P(...out, ...[...shade].reverse())}Z' fill='${C.tailDeep}' opacity='.65'/>` +
      // Rings on the tail, and its pale tip.
      [15, 25, 35, 45]
        .map((i) => `<path d='${band(i, i + 4)}' fill='${C.tailDeep}'/>`)
        .join("") +
      `<path d='M${P(
        ...spine.slice(51).map(({ a, r, w }) => pt(r + w, a)),
        tip,
        ...spine
          .slice(51)
          .map(({ a, r, w }) => pt(r - w, a))
          .reverse(),
      )}Z' fill='${C.tailLit}'/>` +
      line(
        `M${P(...spine.slice(13, 46).map(({ a, r, w }) => pt(r - w * 0.45, a)))}`,
        C.tailLit,
        1.1,
        "opacity='.8'",
      ),
  );
}

/** A copy behind the ring: its ears, the top of its head, two eyes. */
function copy() {
  const ear = (s) =>
    inked(`M${s * 3.4} -60.5L${s * 11.4} -69L${s * 15} -58Z`, C.tail, 1.5) +
    `<path d='M${s * 7.4} -60.8L${s * 11} -65.8L${s * 12.6} -59.4Z' fill='${C.tailLit}' opacity='.75'/>`;
  const eye = (s) =>
    `<ellipse cx='${s * 6}' cy='-57.6' rx='2.9' ry='2.5' fill='${C.eye}' stroke='${INK}' stroke-width='.9'/>` +
    `<ellipse cx='${s * 6 + 0.5}' cy='-57.4' rx='.9' ry='2' fill='${INK}'/>`;
  return (
    ear(-1) +
    ear(1) +
    inked(
      "M-16.6 -52.4C-16.6 -60 -9 -63 0 -63C9 -63 16.6 -60 16.6 -52.4Q0 -57 -16.6 -52.4Z",
      C.tailDeep,
      1.5,
    ) +
    eye(-1) +
    eye(1)
  );
}

/** The bracket the lantern hangs from: a clasp on the ring, an arm, a hook. */
function bracket() {
  const arm =
    "M26.6 -54.4C27.6 -61.6 33 -65.6 38 -64.6C42.2 -63.8 43 -59.4 42 -54.4";
  return (
    inked(arcBlock(-68, -60, 51.6, 60.8), C.gold, 1.1) +
    line(arm, INK, 3.6) +
    line(arm, C.gold, 1.7)
  );
}

export function inkwellRing() {
  let b = bandBase(C.lacquerDeep);
  b += `<circle r='55' fill='none' stroke='${C.lacquer}' stroke-width='6'/>`;
  // The lacquer's shine, from the upper left.
  b += line(arc(188, 246, 56.6), C.sheen, 1.8, "opacity='.75'");
  b += line(arc(252, 257, 56.6), C.sheen, 1.8, "opacity='.75'");
  b += line(arc(-34, -6, 53.4), C.sheen, 1.2, "opacity='.5'");
  b += `<circle r='59' fill='none' stroke='${C.gold}' stroke-width='1.3'/><circle r='51.1' fill='none' stroke='${C.gold}' stroke-width='1'/>`;
  // Gold-leaf clouds laid in the lacquer.
  for (const a of [178, 214, 2, -22]) {
    const [x, y] = pt(55, a);
    b += `<g transform='translate(${x} ${y}) rotate(${a + 90})'>${line("M-4.6 1.4H4.2M-2.6 -1H2.4", C.gold, 1.2)}<circle cx='-4.4' cy='-.2' r='1.2' fill='${C.gold}'/></g>`;
  }
  b += copy() + tail();
  return svg(b + bracket());
}

/** The paper lantern, lit: hung at the ring's upper right. */
export function inkwellCrest() {
  let b =
    `<defs><radialGradient id='g' cy='.55'><stop offset='0' stop-color='${C.paperLit}'/><stop offset='.55' stop-color='${C.paper}'/><stop offset='1' stop-color='${C.paperDeep}'/></radialGradient>` +
    `<radialGradient id='h'><stop offset='.35' stop-color='${C.paper}' stop-opacity='.55'/><stop offset='1' stop-color='${C.paper}' stop-opacity='0'/></radialGradient></defs>` +
    `<circle cy='1' r='22' fill='url(#h)'/>`;
  // Its loop, over the bracket's hook (`bracket`, in the ring's picture).
  for (const [colour, width] of [
    [INK, 3.4],
    [C.gold, 1.5],
  ])
    b += `<circle cy='-14.4' r='2.7' fill='none' stroke='${colour}' stroke-width='${width}'/>`;
  b += inked(
    "M-6 -9.4H6C14 -5 14 7 6 11.4H-6C-14 7 -14 -5 -6 -9.4Z",
    "url(#g)",
    1.6,
  );
  for (const [y, w] of [
    [-5, 9.8],
    [-0.8, 11.6],
    [3.2, 11.4],
    [7.2, 9.4],
  ])
    b += line(
      `M${-w} ${y}Q0 ${y + 2} ${w} ${y}`,
      C.paperDeep,
      0.9,
      "opacity='.7'",
    );
  // A paw print on the paper.
  b += `<g fill='#7a3a10' opacity='.8'><ellipse cy='3.4' rx='2.7' ry='2.1'/><circle cx='-3' cy='.2' r='1.1'/><circle cx='-1' cy='-1.3' r='1.1'/><circle cx='1.1' cy='-1.3' r='1.1'/><circle cx='3.1' cy='.2' r='1.1'/></g>`;
  b += inked("M-6.4 -11.4H6.4V-8.4H-6.4Z", C.lacquer, 1.2);
  b += inked("M-6.4 10.4H6.4V13.4H-6.4Z", C.lacquer, 1.2);
  b += line("M0 14V19.6", INK, 3.2) + line("M0 14V19.4", "#ff5a4a", 1.6);
  return svg(b, "-22 -21 44 44");
}
