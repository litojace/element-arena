// The Eight Courts frame (the Courts section, Epic): a little planet with a
// plot of each court on it and that court's landmark standing up: bamboo, a
// water lily, a cupcake, toy blocks, crystals, a neon tower, a snowy pine and
// a canyon arch.
import { arc, at, crystal, f, lit, pt, star } from "../boss-frames/kit.mjs";
import { pastPortrait } from "../frame-portrait.mjs";
import { svg } from "../story-frames/kit.mjs";
import { box, ellipse, fill, front, inked, line, slice } from "./kit.mjs";

const INK = "#1c1a2b";
/** The ground's radii: its inner edge, where its top layer starts, its top. */
const [INNER, TURF, TOP] = [49.5, 55.6, 60];

const bamboo = () =>
  [
    [-5, 13, -7],
    [5, 12, 8],
    [0, 17, 0],
  ]
    .map(([x, h, turn]) =>
      at(
        x,
        0,
        turn,
        inked(box(-1.9, -h, 3.8, h + 1, 1), "#8fcf4f", INK, 1.3) +
          fill(box(-1.1, -h + 0.8, 1.1, h - 1, 0.5), "#dcf7a0") +
          line(
            `M-1.6 ${f(-h * 0.36)}H1.6M-1.6 ${f(-h * 0.7)}H1.6`,
            "#3d6f22",
            1.1,
          ) +
          inked(
            `M1 ${-h + 1}C4 ${-h - 3} 7 ${-h - 2} 8 ${-h + 1}C5 ${-h + 2} 3 ${-h + 2} 1 ${-h + 1}Z`,
            "#5fa838",
            INK,
            1,
          ),
      ),
    )
    .join("");
const lily = () => {
  const petal = (turn, h, w, color) =>
    at(
      0,
      -2,
      turn,
      inked(
        `M0 0C${-w} ${-h * 0.4} ${-w * 0.7} ${-h * 0.8} 0 ${-h}C${w * 0.7} ${-h * 0.8} ${w} ${-h * 0.4} 0 0Z`,
        color,
        INK,
        1.2,
      ),
    );
  return (
    ellipse(0, -0.4, 13, 3.4, "#4fae5f", `stroke='${INK}' stroke-width='1.3'`) +
    line("M-10 -1.4C-6 -2.8 6 -2.8 10 -1.4", "#a5e69a", 1) +
    petal(-62, 11, 4.4, "#ff9cc4") +
    petal(62, 11, 4.4, "#ff9cc4") +
    petal(-32, 13.4, 4.8, "#ffbfd9") +
    petal(32, 13.4, 4.8, "#ffbfd9") +
    petal(0, 15, 5, "#ffe3ef") +
    ellipse(0, -3.4, 2.6, 1.5, "#ffd257")
  );
};
const cupcake = () =>
  inked("M-7.4 -8H7.4L5.2 1H-5.2Z", "#e0603f", INK, 1.4) +
  line("M-4.4 -6.4L-3.2 0M-.2 -6.4V0M4 -6.4L3 0", "#8f2c1f", 1.1) +
  inked(
    "M-9 -7.4C-10.4 -11 -7 -12.4 -6 -12C-6.4 -15.6 -2.6 -17.4 0 -17.4C2.6 -17.4 6.4 -15.6 6 -12C7 -12.4 10.4 -11 9 -7.4C5 -6 -5 -6 -9 -7.4Z",
    "#ffb8d4",
    INK,
    1.4,
  ) +
  fill(
    "M-7.4 -9C-7.4 -11 -4.6 -11 -4.6 -12.2C-4.8 -14.6 -2 -16 0 -16C-2 -14 -3 -11.4 -3 -8.4C-5 -8.2 -6.6 -8.4 -7.4 -9Z",
    "#ffe9f2",
  ) +
  `<circle cx='.4' cy='-18.6' r='2.5' fill='#e2303f' stroke='${INK}' stroke-width='1.2'/><circle cx='-.4' cy='-19.4' r='.8' fill='#fff'/>`;
const blocks = () =>
  inked(box(-10, -9.4, 9.6, 10, 1.2), "#4f9bf0", INK, 1.3) +
  fill(box(-9, -8.6, 7.6, 2, 0.8), "#b6dbff") +
  inked(box(0.2, -9.4, 9.6, 10, 1.2), "#ffb92e", INK, 1.3) +
  fill(box(1.2, -8.6, 7.6, 2, 0.8), "#fff0b0") +
  inked("M-5.4 -9.8L0 -18.4L5.4 -9.8Z", "#ee4d52", INK, 1.3) +
  fill("M-3.6 -10.6L0 -16.4L-.4 -10.6Z", "#ffb0a8") +
  `<circle cx='-5.200' cy='-3.200' r='2.100' fill='#fff'/>` +
  star(5, -3.2, 2.7, "fill='#fff'");
const GEM = { light: "#f4e6ff", mid: "#b184ff", dark: "#6a3fd0", ink: INK };
const ICE = { light: "#e6fdff", mid: "#63dcf0", dark: "#2489c4", ink: INK };
const crystals = () =>
  at(-5.4, 0, -20, crystal(ICE, 11, 3)) +
  at(5.6, 0, 20, crystal(ICE, 12, 3.1)) +
  crystal(GEM, 18, 4.2);
const tower = () =>
  inked(box(-9.6, -9, 8, 10, 0.8), "#3a2f72", INK, 1.3) +
  inked(box(2, -11, 8, 12, 0.8), "#2b2559", INK, 1.3) +
  line("M0 -17V-20.4", INK, 1.6) +
  inked(box(-4, -17.4, 8, 18.4, 0.8), "#4b3c96", INK, 1.3) +
  fill("M-3.200 -16.600H-1.400V.400H-3.200Z", "#8a78e0") +
  [
    [-7.6, -6.4, "#ffe168"],
    [-5, -3, "#ff6fd0"],
    [4, -8, "#59f0ff"],
    [7, -4.4, "#ffe168"],
    [0, -14.4, "#ff6fd0"],
    [0, -10.4, "#59f0ff"],
    [0, -6.4, "#ffe168"],
  ]
    .map(([x, y, c]) => fill(box(x - 0.2, y - 1, 2.4, 2.2, 0.3), c))
    .join("");
const pine = () => {
  const tier = (y, w, h) =>
    inked(
      `M${-w} ${y}L0 ${y - h}L${w} ${y}C${w * 0.4} ${y + 1.8} ${-w * 0.4} ${y + 1.8} ${-w} ${y}Z`,
      "#2f8f78",
      INK,
      1.3,
    ) +
    fill(
      `M${-w * 0.62} ${y - h * 0.38}L0 ${y - h + 0.8}L${w * 0.62} ${y - h * 0.38}C${w * 0.3} ${y - h * 0.2} ${w * 0.16} ${y - h * 0.5} 0 ${y - h * 0.26}C${-w * 0.16} ${y - h * 0.5} ${-w * 0.3} ${y - h * 0.2} ${-w * 0.62} ${y - h * 0.38}Z`,
      "#fff",
    );
  return (
    inked("M-1.6 -3H1.6V1H-1.6Z", "#8a5a34", INK, 1.1) +
    tier(-2.6, 8.6, 8.4) +
    tier(-7.4, 6.8, 7.4) +
    tier(-11.8, 5, 7)
  );
};
const canyon = () =>
  inked(
    "M-12 1L-10.400 -10L-8 -13H7L10 -10.400L11.800 1H5.400C5.400 -3 3.400 -6 0 -6C-3.400 -6 -5.400 -3 -5.400 1Z",
    "#e08a4a",
    INK,
    1.4,
  ) +
  fill("M-9.600 -10L-7.600 -12H6.600L9.200 -10Z", "#ffcf94") +
  line(
    "M-10 -6.600H-6M6 -6.600H10M-10.800 -2.800H-6.400M6.400 -2.800H10.800",
    "#a8512a",
    1.2,
  );

/** Round the planet from the top, clockwise: soil, its top layer, landmark. */
const PLOTS = [
  { soil: "#a5763f", turf: "#a9d65c", draw: bamboo },
  { soil: "#2f7fb0", turf: "#6fd0c8", draw: lily },
  { soil: "#c96f3d", turf: "#ffd9a6", draw: cupcake },
  { soil: "#3f8f4a", turf: "#ffd24a", draw: blocks },
  { soil: "#4b3a9a", turf: "#a98bf0", draw: crystals },
  { soil: "#2a2353", turf: "#ff5fc4", draw: tower },
  { soil: "#5f9fdc", turf: "#ffffff", draw: pine },
  { soil: "#b0562c", turf: "#f4b25c", draw: canyon },
];
const STEP = 360 / PLOTS.length;
const middle = (i) => -90 + (i + 0.5) * STEP;

export function eightCourtsRing() {
  let b = `<circle r='55' fill='none' stroke='${INK}' stroke-width='14'/>`;
  PLOTS.forEach(({ soil, turf }, i) => {
    const [a0, a1] = [middle(i) - STEP / 2 + 0.8, middle(i) + STEP / 2 - 0.8];
    const up = -Math.sin((middle(i) * Math.PI) / 180);
    const ground = { light: "#ffffff", mid: soil, dark: INK };
    b += fill(slice(a0, a1, INNER + 0.8, TURF), lit(ground, up * 0.18 - 0.06));
    // Pebbles in the soil, and the lit edge of what grows on it.
    for (const [da, r] of [
      [-13, 52.4],
      [-3, 53.6],
      [9, 52],
    ]) {
      const [x, y] = pt(r, middle(i) + da);
      b += `<circle cx='${x}' cy='${y}' r='1' fill='${lit(ground, 0.38)}'/>`;
    }
    b += fill(slice(a0, a1, TURF, TOP), turf);
    b += line(
      arc(TURF + 0.6, a0 + 1, a1 - 1),
      lit({ ...ground, mid: turf }, -0.32),
      1.3,
    );
    b += line(
      arc(TOP - 1, a0 + 1, a1 - 1),
      "#ffffff",
      1,
      `opacity='${f(0.35 + 0.4 * Math.max(0, up))}'`,
    );
  });
  return svg(pastPortrait("out", b));
}

export const eightCourtsFront = front([-70, -84, 140, 168], () =>
  PLOTS.map(({ draw }, i) => {
    const a = middle(i);
    // Room runs out at the sides first: those stand nearer and smaller.
    const side = Math.abs(Math.cos((a * Math.PI) / 180)) > 0.7;
    return at(...pt(side ? 55 : 57, a), a + 90, draw(), side ? 0.84 : 1.28);
  }).join(""),
);
