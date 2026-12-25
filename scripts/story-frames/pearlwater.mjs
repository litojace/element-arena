// The Pearlwater frame (chapter 2, Tidelotl's: docs/story/chapter-2.md): the
// tea house on the dock. Mint boards, the dock's planks between two
// rope-wound piles, the house's striped awning over the top, and the rowboat
// that sits on its roof.
import {
  INK,
  P,
  arc,
  arcBlock,
  bandBase,
  bandShade,
  clipped,
  f,
  inked,
  line,
  placed,
  pt,
  svg,
} from "./kit.mjs";

/** Painted boards, dock wood, rope, awning cloth, the boat. */
const C = {
  board: ["#7fc9bd", "#8fd6ca", "#74bdb2"],
  boardDeep: "#3f8a86",
  boardLit: "#d5fff4",
  plank: ["#b98858", "#c99a68"],
  plankLit: "#f0cd9c",
  wood: "#a8744a",
  woodDeep: "#6b4229",
  woodLit: "#dcae7c",
  rope: "#f6e3b4",
  cream: "#fff1d6",
  creamDeep: "#d9bd94",
  coral: "#f0705c",
  coralDeep: "#b8433f",
  hull: "#5b8fc4",
  hullLit: "#a9d2f2",
  shade: "#1c1440",
};

function boards() {
  const COUNT = 22;
  const step = 360 / COUNT;
  let b = "";
  for (let i = 0; i < COUNT; i++) {
    const a = i * step - 90;
    b +=
      inked(
        arcBlock(a + 0.3, a + step - 0.3, 50.6, 59.6),
        C.board[i % 3],
        0.8,
      ) + line(arc(a + 2.6, a + step - 4, 58), C.boardLit, 1, "opacity='.8'");
  }
  return b;
}

/** The dock's planks, across the foot of the ring. */
function dock() {
  let b = "";
  for (let i = 0; i < 9; i++) {
    const a = 45 + i * 10;
    b +=
      inked(arcBlock(a + 0.4, a + 9.6, 51, 62.4), C.plank[i % 2], 1) +
      line(arc(a + 2, a + 7.6, 60.8), C.plankLit, 1.1) +
      line(
        `M${P(pt(53, a + 4))}L${P(pt(57.5, a + 4.4))}`,
        C.woodDeep,
        0.8,
        "opacity='.7'",
      );
  }
  return b;
}

/** A pile of the dock with three turns of rope round it. */
function pile() {
  const turn = (y, x) => `M${-x} ${y - 0.5}Q0 ${y + 1} ${x + 0.2} ${y - 0.5}`;
  const turns = [-2.4, 0, 2.4];
  return (
    inked("M-4.4 -9.4Q0 -11.4 4.4 -9.4L4.8 8.6Q0 10.4 -4.8 8.6Z", C.wood, 1.3) +
    `<path d='M1.4 -8.6L3.8 -8.4L4.2 8L1.6 8.6Z' fill='${C.woodDeep}' opacity='.6'/>` +
    `<ellipse cy='-9.2' rx='4' ry='1.4' fill='${C.woodLit}'/>` +
    turns.map((y) => line(turn(y, 4.4), INK, 3)).join("") +
    turns.map((y) => line(turn(y, 4.2), C.rope, 1.6)).join("")
  );
}

export function pearlwaterRing() {
  let b = bandBase(C.boardDeep) + boards() + dock() + bandShade(0.42);
  for (const a of [38, 142]) b += placed(...pt(58, a), pile());
  return svg(b);
}

/**
 * The awning: stripes of cloth from the outer edge `RIM` to the inner one
 * `LIP`, each ending in a scallop. The scallops stay on the portrait's
 * rarity edge (r = 46 to 50), so no ear, crest or eye is ever covered.
 */
const RIM = 63.4;
const LIP = 50.2;
const STRIPES = 11;
const FROM = -157;
const STEP = 134 / STRIPES;
function stripe(a0, a1) {
  const tip = pt(LIP - 5.6, (a0 + a1) / 2);
  return `M${P(pt(RIM, a0))}A${RIM} ${RIM} 0 0 1 ${P(pt(RIM, a1))}L${P(pt(LIP, a1))}Q${P(tip, pt(LIP, a0))}Z`;
}
function awning() {
  const cloth = Array.from({ length: STRIPES }, (_, i) => {
    const a = FROM + i * STEP;
    return { a, d: stripe(a, a + STEP), pale: i % 2 === 1 };
  });
  let b = cloth
    .map(
      ({ d }) =>
        `<path d='${d}' fill='${INK}' stroke='${INK}' stroke-width='2.8' stroke-linejoin='round'/>`,
    )
    .join("");
  cloth.forEach(({ a, d, pale }, i) => {
    b +=
      `<path d='${d}' fill='${pale ? C.cream : C.coral}'/>` +
      clipped(
        `cloth${i}`,
        d,
        // The hanging edge in shade, light along the top, a fold at each seam.
        `<circle r='51' fill='${pale ? C.creamDeep : C.coralDeep}' opacity='.75'/>` +
          `<path d='${arcBlock(a, a + STEP, 60.2, 64)}' fill='#fff' opacity='${pale ? 0.8 : 0.35}'/>` +
          `<path d='${arcBlock(a + STEP - 2.2, a + STEP, 45, 64)}' fill='${C.coralDeep}' opacity='.35'/>`,
      );
  });
  // The boat's shadow, on the cloth under its keel.
  b += line(arc(-101, -79, 61.4), C.shade, 3, "opacity='.36'");
  return b + line(arc(FROM, FROM + 134, 51), INK, 1);
}

/** The rowboat, its keel on the roof between two chocks, an oar across it. */
function boat() {
  const hull =
    "M-23 -78.8C-15 -72.2 -7 -71 0 -71C7 -71 15 -72.2 23 -78.8C22.4 -70 18 -63.6 11.8 -62.4Q0 -61.4 -11.8 -62.4C-18 -63.6 -22.4 -70 -23 -78.8Z";
  return (
    // The inside, over the near gunwale.
    inked(
      "M-23 -78.8Q0 -72 23 -78.8C15 -72 7 -70.2 0 -70.2C-7 -70.2 -15 -72 -23 -78.8Z",
      C.woodDeep,
      1.4,
    ) +
    inked(
      "M-18 -59.8L-14.4 -66L-9 -61.6ZM18 -59.8L14.4 -66L9 -61.6Z",
      C.wood,
      1.2,
    ) +
    inked(hull, C.hull, 1.5) +
    clipped(
      "hull",
      hull,
      `<path d='M-24 -70Q0 -65 24 -70V-60H-24Z' fill='${C.cream}'/>` +
        `<path d='M-24 -66.6Q0 -62 24 -66.6V-60H-24Z' fill='${C.coral}'/>` +
        `<path d='M8 -80H26V-60H4Q12 -68 8 -80Z' fill='${C.shade}' opacity='.24'/>`,
    ) +
    line(
      "M-21.6 -75.8C-14 -70.6 -7 -69.4 0 -69.4C7 -69.4 14 -70.6 21.6 -75.8",
      C.hullLit,
      1.2,
    ) +
    inked(hull, "none", 1.5) +
    line("M-13 -75L15 -66.2", INK, 3.6) +
    line("M-13 -75L15 -66.2", C.woodLit, 1.8) +
    inked("M13.4 -68.6L20 -67Q22 -65 19.4 -64L12.4 -65.8Z", C.woodLit, 1.2)
  );
}

export const pearlwaterCrest = () =>
  svg(awning() + boat(), `${f(-66)} -80 132 64`);
