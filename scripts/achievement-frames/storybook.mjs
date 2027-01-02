// The Storybook frame (the Story section, Legendary): an open book at the
// foot, and the whole comic flying out of it round your picture, a panel for
// each of the eight chapters, somebody already talking in the corner.
import {
  arc,
  at,
  both,
  cloud,
  f,
  flame,
  GOLD,
  star,
} from "../boss-frames/kit.mjs";
import { pastPortrait } from "../frame-portrait.mjs";
import { svg } from "../story-frames/kit.mjs";
import { clipped, ellipse, fill, front, inked, line, slice } from "./kit.mjs";

const INK = "#1a1526";
const PAPER = {
  light: "#fffdf4",
  mid: "#f6ead0",
  dark: "#cdb68c",
  ink: "#3a2a1a",
};
const COVER = {
  light: "#ff8f7f",
  mid: "#d23b47",
  dark: "#861a30",
  ink: "#3a0a18",
};

/** A panel's picture, drawn round 0,0 in about 24 by 11, up being outward. */
const PANELS = [
  // 1 Stonewool: amber hills at sunrise.
  [
    "#ffd98a",
    () =>
      `<circle cx='5' cy='-1' r='3.200' fill='#fff6cf'/>` +
      fill("M-14 7V2L-7 -4L-1 3L5 -1L14 4V7Z", "#b4703a") +
      fill("M-7 -4L-9.600 -1.700L-7 -1L-5 -1.700Z", "#fff"),
  ],
  // 2 Pearlwater: a wave.
  [
    "#aef0ee",
    () =>
      fill(
        "M-14 7V1C-9 -3 -5 -3 -2 0C0 2 3 1 3 -1C3 -3 .6 -3.400 0 -2C.4 -5 6 -5 7 0C9 2 12 2 14 1V7Z",
        "#2f9fc4",
      ) + line("M-13 2C-9 -2 -5 -2 -2.600 .6", "#fff", 1.3),
  ],
  // 3 Inkwell: a lantern in the night.
  [
    "#3a2a66",
    () =>
      ellipse(0, 0.6, 4, 3.8, "#ffb84a", `stroke='${INK}' stroke-width='1'`) +
      ellipse(-0.6, 0, 2, 2.4, "#fff3b0") +
      line("M0 -5V-3", "#ffe9a8", 1) +
      fill("M-9 -2a1 1 0 1 0 .1 0ZM8 1a1 1 0 1 0 .1 0Z", "#fff"),
  ],
  // 4 Dozy Heights: a sleeping moon on a cloud.
  [
    "#7d74d8",
    () =>
      fill("M1 -5A4.600 4.600 0 1 0 5 1.600A4 4 0 0 1 1 -5Z", "#fff0b0") +
      cloud(
        [
          [-5, 4.6, 3],
          [0, 4, 3.4],
          [5, 4.8, 3],
        ],
        { light: "#fff", mid: "#e4e6ff", dark: "#b4b4ee", ink: INK },
        0.6,
      ),
  ],
  // 5 Promenade: a rainbow.
  [
    "#ffe3f2",
    () =>
      ["#ff6f91", "#ffc24d", "#5fd39a", "#5f9ff0"]
        .map(
          (c, i) =>
            `<path d='M${-9 + i * 2} 7A${9 - i * 2} ${9 - i * 2} 0 0 1 ${9 - i * 2} 7' fill='none' stroke='${c}' stroke-width='2.100'/>`,
        )
        .join(""),
  ],
  // 6 Candlewax: a flame.
  [
    "#5a1f2c",
    () =>
      at(0, 5.6, 0, flame(11, 4)) +
      at(-8, 6, 0, flame(6, 2.4)) +
      at(8, 6, 0, flame(6, 2.4)),
  ],
  // 7 Coilworks: lightning.
  [
    "#2b4fb0",
    () => fill("M2.600 -7L-4 1H0L-2.600 7.400L5 -1.400H1L4.600 -7Z", "#ffe34d"),
  ],
  // 8 The finale: a tree with a star in it.
  [
    "#bdeaa0",
    () =>
      inked("M-1.400 7L-1 1H1L1.400 7Z", "#8a5a34", INK, 0.9) +
      `<circle cy='-1.400' r='4.800' fill='#3f9f58' stroke='${INK}' stroke-width='1'/>` +
      star(0, -1.4, 3, "fill='#ffe34d'"),
  ],
];
/** The panels run over the top, from the book's left page to its right. */
const FROM = 152;
const SPAN = 236;
/** How far the page they are on runs past them, down behind the book. */
const TAIL = 18;

export function storybookRing() {
  const step = SPAN / PANELS.length;
  let b = `<path d='${arc(56.6, FROM - TAIL, FROM + SPAN + TAIL)}' fill='none' stroke='${INK}' stroke-width='16.400'/><path d='${arc(56.6, FROM - TAIL, FROM + SPAN + TAIL)}' fill='none' stroke='${PAPER.light}' stroke-width='13.600'/>`;
  b += `<path d='${arc(50.6, FROM - TAIL, FROM + SPAN + TAIL)}' fill='none' stroke='${PAPER.dark}' stroke-width='1.400'/>`;
  PANELS.forEach(([sky, scene], i) => {
    const a0 = FROM + i * step + 1.3;
    const a1 = a0 + step - 2.6;
    const mid = (a0 + a1) / 2;
    const d = slice(a0, a1, 51.8, 61.6);
    const rad = (mid * Math.PI) / 180;
    b += clipped(
      `panel${i}`,
      d,
      fill(d, sky) +
        at(Math.cos(rad) * 56.6, Math.sin(rad) * 56.6, mid + 90, scene(), 0.98),
    );
    b += `<path d='${d}' fill='none' stroke='${INK}' stroke-width='1.500' stroke-linejoin='round'/>`;
  });
  return svg(pastPortrait("out", b));
}

/** One half of the open book's cover, the left one. */
const cover = () =>
  inked(
    "M2 82L-46 75C-50 74.400 -52 72 -52 69V47L2 54Z",
    COVER.mid,
    COVER.ink,
    2,
  ) + fill("M-50.400 66V49L-46 49.600V70Z", COVER.light);
/** And its pages: the block of them, then the one that lies open. */
function pages() {
  const p = PAPER;
  let b = inked(
    "M0 77.400C-14 69.600 -32 68 -47.600 70.800V43C-32 40 -14 42 0 51Z",
    p.dark,
    p.ink,
    1.5,
  );
  b += line(
    "M-47 68.800C-32 66 -14 67.600 0 75.400M-47 66.800C-32 64 -14 65.600 0 73.400",
    p.ink,
    0.7,
    "opacity='.6'",
  );
  b += inked(
    "M0 72C-14 63.400 -32 62 -47.600 64.800V41C-32 38 -14 40 0 49.600Z",
    p.mid,
    p.ink,
    1.6,
  );
  b += fill(
    "M-46.400 63.200V42C-32 39.400 -16 41 -6 46.400V67C-18 61.200 -33 60.600 -46.400 63.200Z",
    p.light,
  );
  b += fill("M-6 46.400L0 49.600V71L-6 67Z", p.dark, 0.7);
  return b;
}
/** What is on the left page: a panel and two lines of a story. */
const leftPage = () =>
  inked(
    "M-42 46.400C-34 45 -24 45.400 -16 47.800V58C-24 55.600 -34 55.200 -42 56.400Z",
    "#8fd0ff",
    INK,
    1.2,
  ) +
  clipped(
    "page",
    "M-41.400 47C-34 45.600 -24 46 -16.600 48.200V57.300C-24 55 -34 54.600 -41.400 55.800Z",
    `<circle cx='-35' cy='49' r='2.400' fill='#fff2a8'/>` +
      fill("M-44 60L-33 51L-27 56L-21 51L-14 60Z", "#5fae5a"),
  ) +
  line("M-41 59.600C-34 58.600 -24 59.200 -15 61.400", "#a08a64", 1.4);
/** And on the right one: two small panels. */
const rightPage = () =>
  inked(
    "M12 49C17 47.200 21 46.400 25 46V55.600C21 56 17 56.800 12 58.600Z",
    "#ffb7d2",
    INK,
    1.2,
  ) +
  inked(
    "M29 45.700C33 45.400 38 45.400 42 46V55.800C38 55.200 33 55.200 29 55.400Z",
    "#ffd86b",
    INK,
    1.2,
  ) +
  star(35.5, 50.6, 3.4, `fill='#fff' stroke='${INK}' stroke-width='.900'`) +
  fill(
    "M18.600 55.400C15 52.800 14.600 51.400 15 50C15.800 48.400 18 48.800 18.600 50.400C19.200 48.800 21.400 48.200 22.200 49.600C22.800 51 21.800 52.800 18.600 55.400Z",
    "#e0375f",
  ) +
  line("M14 62.200C22 59.400 32 58.600 41 59.600", "#a08a64", 1.4);

/** A speech balloon, its tail toward the picture: three dots, no words. */
const balloon = () =>
  inked(
    "M-14 -5C-14 -12 -8 -14.600 0 -14.600C8 -14.600 14 -12 14 -5C14 2 8 4.600 1 4.600C-1 4.600 -2.400 4.400 -3.600 4.200L-10.400 9.400L-9 2.400C-12 1 -14 -1.600 -14 -5Z",
    "#ffffff",
    INK,
    2.1,
  ) +
  line("M12 -3.600C11.400 1 7 2.800 1 2.800", "#c9cfe4", 1.6) +
  ["#ff5f7e", "#ffb92e", "#3fa9f0"]
    .map(
      (c, i) =>
        `<circle cx='${f(-6.4 + i * 6.4)}' cy='-5.200' r='2.300' fill='${c}' stroke='${INK}' stroke-width='1'/>`,
    )
    .join("");

export const storybookFront = front(
  [-60, -84, 126, 171],
  () =>
    // Lying a little flatter than it is drawn, so it stays below the face.
    `<g transform='translate(0 6.800) scale(1 .92)'>${both(cover())}${both(pages())}${leftPage()}${rightPage()}${line("M0 50V72", PAPER.ink, 1.5)}</g>` +
    // The ribbon that keeps the place.
    inked(
      "M-3.600 70C-3.600 74 -3 78 -4 85.600L0 82L4 85.600C3 78 3.600 74 3.600 70Z",
      GOLD.mid,
      GOLD.ink,
      1.5,
    ) +
    line("M-1.800 72C-1.600 75 -1.400 78 -1.800 81", GOLD.light, 1.1) +
    at(45, -62, 8, balloon(), 1.04),
);
