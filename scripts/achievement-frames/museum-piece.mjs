// The Museum Piece frame (milestone 180, Legendary): your picture hung in a
// museum. A square gilt frame with carved leaves at its corners, a wine
// velvet mat round the portrait, a brass picture light over it, a name plate.
import { at, f, GOLD, lit, mirror } from "../boss-frames/kit.mjs";
import { pastPortrait } from "../frame-portrait.mjs";
import { svg } from "../story-frames/kit.mjs";
import { box, clipped, ellipse, fill, front, inked, line } from "./kit.mjs";

const VELVET = { light: "#c8466a", mid: "#8a1f44", dark: "#4b0d27" };
/** Half the frame's outside, and half the opening its moulding leaves. */
const OUT = 64;
const IN = 51.5;

/** One side of the moulding, the top one, in strips from outside in. */
const PROFILE = [
  // [from, to, how lit it is when it faces up]
  [0, 2.6, 0.8],
  [2.6, 5.4, 0.1],
  [5.4, 7, -0.7],
  [7, 10, 0.55],
  [10, 12.5, -0.35],
];
function moulding() {
  let b = inked(box(-OUT, -OUT, OUT * 2, OUT * 2, 2), GOLD.mid, GOLD.ink, 2.4);
  // Light from above: the top side is bright, the left less, the foot dark.
  for (const [turn, lift] of [
    [0, 0.25],
    [90, -0.3],
    [180, -0.45],
    [270, 0.05],
  ]) {
    let side = "";
    for (const [from, to, up] of PROFILE) {
      const [a, c] = [OUT - from, OUT - to];
      const light = (turn === 180 ? -up * 0.5 : up) + lift;
      side += fill(
        `M${-a} ${-a}H${a}L${c} ${-c}H${-c}Z`,
        lit(GOLD, Math.max(-1, Math.min(1, light))),
      );
    }
    // Beads run along the inner step.
    for (let i = -5; i <= 5; i++)
      side += `<circle cx='${f(i * 8)}' cy='${f(-OUT + 8.6)}' r='1.7' fill='${lit(GOLD, 0.9 + lift)}' stroke='${GOLD.dark}' stroke-width='.8'/>`;
    b += at(0, 0, turn, side);
  }
  return b;
}

/** The velvet in the four corners round the portrait. */
const mat = () =>
  fill(`M${-IN} ${-IN}H${IN}V${IN}H${-IN}Z`, VELVET.mid) +
  fill(`M${-IN} ${-IN}H${IN}V${-IN + 4}H${-IN}Z`, VELVET.dark) +
  fill(`M${-IN} ${IN}V${-IN + 4}H${-IN + 2.4}V${IN}Z`, VELVET.dark, 0.6) +
  [-1, 1]
    .map((s) =>
      fill(`M${s * IN} ${IN}H${s * 30}L${s * IN} 28Z`, VELVET.light, 0.5),
    )
    .join("") +
  `<path d='M${-IN} ${-IN}H${IN}V${IN}H${-IN}Z' fill='none' stroke='${GOLD.ink}' stroke-width='1.2'/>`;

/** An acanthus leaf folded round the top right corner, at 0,0. */
function corner() {
  const leaf = (turn, k) =>
    at(
      0,
      0,
      turn,
      inked(
        "M-4 2C-9 -3 -11 -10 -7 -13C-5 -11 -4 -12 -5 -17C-1 -17 1 -15 1.5 -12C4 -14 6 -13 6 -9C7 -3 4 1 2 3Z",
        GOLD.mid,
        GOLD.ink,
        1.7,
      ) +
        fill("M-3 0C-7 -4 -8.6 -9 -6.4 -11C-4 -9 -2.6 -5 -1.4 0Z", GOLD.light) +
        fill("M1.4 1C4 -2 5.6 -6 4.6 -9.6C2 -7 .8 -3 .4 1Z", GOLD.dark) +
        line("M-.6 1C-1 -5 -2 -10 -3.4 -14", GOLD.dark, 1.1),
      k,
    );
  return (
    leaf(-62, 1) +
    leaf(152, 1) +
    leaf(45, 0.72) +
    `<circle r='5.6' fill='${GOLD.dark}' stroke='${GOLD.ink}' stroke-width='1.7'/><circle cx='-.5' cy='-.9' r='4' fill='${GOLD.mid}'/><circle cx='-1.2' cy='-1.9' r='2' fill='${GOLD.light}'/>`
  );
}

export function museumPieceRing() {
  return svg(
    pastPortrait("out", moulding() + mat()) +
      `<circle r='51' fill='none' stroke='${GOLD.ink}' stroke-width='4.6'/><circle r='51' fill='none' stroke='${GOLD.mid}' stroke-width='2.4'/><path d='M-44 -25.8A51 51 0 0 1 44 -25.8' fill='none' stroke='${GOLD.light}' stroke-width='1.3'/>`,
  );
}

/** The brass picture light: a bent arm, a long shade, its warm light. */
function lamp() {
  const shade = box(-25, -83, 50, 10.4, 4.6);
  return (
    `<linearGradient id='beam' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff3b8' stop-opacity='.7'/><stop offset='1' stop-color='#ffe08a' stop-opacity='0'/></linearGradient><path d='M-22 -73H22L40 -48H-40Z' fill='url(#beam)'/>` +
    // Two arms out of the frame's top, bent up to the shade.
    [-1, 1]
      .map((s) => {
        const arm = `M${s * 10} -62V-69C${s * 10} -73 ${s * 15} -72 ${s * 15} -77`;
        return (
          line(arm, GOLD.ink, 5.6) +
          line(arm, s < 0 ? GOLD.mid : lit(GOLD, -0.35), 2.8) +
          inked(box(s * 10 - 4.4, -64.4, 8.8, 4, 1.2), GOLD.mid, GOLD.ink, 1.3)
        );
      })
      .join("") +
    inked(shade, GOLD.mid, GOLD.ink, 1.9) +
    clipped(
      "shade",
      shade,
      fill("M-26 -82.2H26V-79H-26Z", GOLD.light) +
        fill("M-26 -76.2H26V-72H-26Z", GOLD.dark),
    ) +
    ellipse(0, -72.8, 20, 1.5, "#fffbe0")
  );
}

/** The plate that says what you are looking at: too small to read, so a
    star and two engraved lines, never letters. */
const plate = () =>
  inked("M-27 56H27L30 59V69L27 72H-27L-30 69V59Z", GOLD.mid, GOLD.ink, 1.9) +
  fill("M-26 57.4H26.4L28.4 59.6H-28.4Z", GOLD.light) +
  fill("M-28.4 68.6H28.4L26.4 70.8H-26.4Z", GOLD.dark) +
  line("M-14 62H14M-9 66.2H9", GOLD.ink, 1.7) +
  [-24, 24]
    .map(
      (x) =>
        `<circle cx='${x}' cy='64' r='1.9' fill='${GOLD.dark}' stroke='${GOLD.ink}' stroke-width='.8'/>`,
    )
    .join("");

export const museumPieceFront = front([-70, -84, 140, 158], () => {
  const corners =
    at(57, -57, 0, corner(), 0.95) + at(57, 57, 90, corner(), 0.95);
  return corners + mirror(corners) + lamp() + plate();
});
