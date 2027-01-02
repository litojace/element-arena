// The Seven Bosses frame (the Raids section, Legendary): an iron hoop with a
// gold shield for every raid boss beaten, each boss looking out of its own,
// and two crossed swords behind the one on top.
import {
  arc,
  at,
  bead,
  both,
  cloud,
  f,
  flame,
  GOLD,
  lit,
  mirror,
  pt,
  star,
} from "../boss-frames/kit.mjs";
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
  SILVER,
} from "./kit.mjs";

const IRON = {
  light: "#a99cc4",
  mid: "#554a70",
  dark: "#2a2340",
  ink: "#120e1f",
};
const INK = "#17101f";
const SHIELD =
  "M-10.400 -10.600C-6.400 -9.800 -3 -10.800 0 -12.600C3 -10.800 6.400 -9.800 10.400 -10.600C11.400 1 8 8.600 0 13.400C-8 8.600 -11.400 1 -10.400 -10.600Z";

const eyes = (x, y, r, color = "#ffe16b") =>
  [-x, x]
    .map(
      (e) =>
        ellipse(e, y, r, r * 1.15, color, `stroke='${INK}' stroke-width='.8'`) +
        ellipse(e, y + 0.2, r * 0.5, r * 0.7, INK),
    )
    .join("");
/** The bosses, each about 15 wide round 0,0. */
const cragmuff = () =>
  both(
    `<circle cx='-6.200' cy='-1' r='3.700' fill='none' stroke='${INK}' stroke-width='4.400'/><circle cx='-6.200' cy='-1' r='3.700' fill='none' stroke='#f5a930' stroke-width='2.500'/>` +
      line("M-8.800 -3.200A3.700 3.700 0 0 1 -4 -3.800", "#ffe9a8", 1),
  ) +
  inked(
    "M-4.600 -3C-4.600 -6 4.600 -6 4.600 -3C5 2 3 6.600 0 6.600C-3 6.600 -5 2 -4.600 -3Z",
    "#8c6a50",
    INK,
    1.2,
  ) +
  cloud(
    [
      [-3, -5, 2.4],
      [0.4, -6.2, 2.8],
      [3.4, -4.8, 2.2],
    ],
    { light: "#fffaf0", mid: "#eadfc6", dark: "#b8a37f", ink: INK },
    1,
  ) +
  eyes(2, -0.6, 1.3) +
  ellipse(0, 3.4, 1.4, 1, "#e58a86");
const crabalot = () =>
  both(
    line("M-5 2L-8 -1", INK, 3) +
      line("M-5 2L-8 -1", "#e5523e", 1.6) +
      inked(
        "M-8 -1.400C-11 -3 -11 -7.600 -8 -8.800L-7.600 -6L-5.600 -8C-4 -5.600 -5 -2 -8 -1.400Z",
        "#f4634a",
        INK,
        1.2,
      ),
  ) +
  inked(
    "M-5.600 -4H5.600L5 -8.600H2.800V-7H1.200V-9.400H-1.200V-7H-2.800V-8.600H-5Z",
    "#f2d28e",
    INK,
    1.1,
  ) +
  inked("M-7 .8C-7 -5 7 -5 7 .8C7 6.400 -7 6.400 -7 .8Z", "#f4634a", INK, 1.3) +
  line("M-4.800 -1C-3 -2.800 0 -3 2 -2.600", "#ffb39c", 1.1) +
  eyes(2.5, 0.4, 1.5, "#ffffff");
const inkpurr = () =>
  inked(
    "M-7.400 -7.600L-3.400 -4.800H3.400L7.400 -7.600L7.800 .6C7.800 7.600 -7.800 7.600 -7.800 .6Z",
    "#2d2142",
    INK,
    1.3,
  ) +
  fill(
    "M-6.400 -5.600L-4 -4L-6.400 -1.600ZM6.400 -5.600L4 -4L6.400 -1.600Z",
    "#c76a9c",
  ) +
  line("M-6.800 2.600C-6 4.800 -3.400 5.600 0 5.600", "#6d559c", 1.1) +
  eyes(3.2, 0.2, 1.9, "#ffd23f") +
  fill("M-1 2.800H1L0 4Z", "#ff9cc4") +
  inked("M-4 -4.600C-4 -7.600 4 -7.600 4 -4.600Z", "#ffc24d", INK, 1);
const snoozaku = () =>
  `<circle r='7' cy='.6' fill='#e9cf8f' stroke='${INK}' stroke-width='1.300'/><circle cx='-1' cy='-.4' r='5' fill='#fff0c4'/>` +
  ellipse(3.6, 3.4, 1.3, 1, "#cda964") +
  inked(
    "M-7.400 -2.400C-7 -8.400 0 -10.400 4.600 -7C8 -5.600 10 -4 9.800 -.6C8 -2.400 6.600 -3 5 -3C1 -4.600 -4 -4.200 -7.400 -2.400Z",
    "#3f58c8",
    INK,
    1.2,
  ) +
  line("M-7 -2.400C-3.600 -4.400 1 -4.600 5.200 -3", "#dfe6ff", 1.7) +
  star(9.6, 0.6, 2.2, `fill='#ffd24a' stroke='${INK}' stroke-width='.8'`) +
  line(
    "M-4.400 1.200C-3.600 2.200 -2.400 2.200 -1.600 1.200M1.200 1.200C2 2.200 3.200 2.200 4 1.200",
    INK,
    1.2,
  );
const prismell = () => {
  const tiles = ["#ff9fc8", "#ffe07a", "#8fe8d0", "#9fc8ff", "#d4b0ff"];
  let shell = "";
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 5; c++)
      shell += fill(
        box(-8.4 + c * 2.8, -7.4 + r * 2.8, 2.3, 2.3, 0.3),
        tiles[(r * 2 + c) % 5],
      );
  return (
    inked(
      "M-8 6.400C-4 5 2 6 4 3C5 0 5 -2 6.200 -3.400L9.200 -2.800C9.400 2 9 7 5 7H-7C-8.400 7 -8.800 6.600 -8 6.400Z",
      "#f6dcf4",
      INK,
      1.2,
    ) +
    line("M6.600 -3.200L6 -7.400M8.600 -3L9.800 -6.800", INK, 1.5) +
    [
      [5.9, -8],
      [10, -7.4],
    ]
      .map(
        ([x, y]) =>
          `<circle cx='${x}' cy='${y}' r='1.900' fill='#ff6fb0' stroke='${INK}' stroke-width='.900'/>`,
      )
      .join("") +
    `<clipPath id='shell'><circle cx='-1.800' cy='-.8' r='5.800'/></clipPath><circle cx='-1.800' cy='-.8' r='6.200' fill='#8d86b8' stroke='${INK}' stroke-width='1.300'/><g clip-path='url(#shell)'>${shell}</g>` +
    ellipse(-3.8, -3.2, 1.7, 1.1, "#fff", "opacity='.9'")
  );
};
const lumiwick = () =>
  at(0, -6, 0, flame(6.4, 2.6)) +
  inked(
    "M-5 -5.600C-9.400 -3 -9.400 4 -5 6.400H5C9.400 4 9.400 -3 5 -5.600Z",
    "#e8452f",
    INK,
    1.3,
  ) +
  ellipse(-0.4, 0.4, 5.4, 4.8, "#ffb03a") +
  ellipse(-1, -0.4, 3.4, 3, "#ffe98a") +
  eyes(2.3, 0.2, 1.1, "#ffffff") +
  line("M-1.800 3C-.8 4 .8 4 1.800 3", INK, 1) +
  inked(box(-5.4, -6.8, 10.8, 2.2, 0.8), GOLD.mid, INK, 1) +
  inked(box(-5.4, 5.6, 10.8, 2.2, 0.8), GOLD.mid, INK, 1);
const stormTwins = () => {
  const umbrella = (light, mid, dark) =>
    line("M0 -2V6C0 8 2.800 8 2.800 6", INK, 2.4) +
    line("M0 -2V6C0 8 2.800 8 2.800 6", "#ffe9b0", 1) +
    inked(
      "M-5.800 1C-5.800 -5.600 5.800 -5.600 5.800 1C4.400 -.2 3 -.2 1.900 1C.8 -.2 -.8 -.2 -1.900 1C-3 -.2 -4.400 -.2 -5.800 1Z",
      mid,
      INK,
      1.2,
    ) +
    fill(
      "M-4.600 -.400C-4.400 -2.600 -3 -3.600 -1.600 -4C-2.400 -2.600 -2.600 -1.600 -2.500 -.2C-3.300 -.8 -4 -.8 -4.600 -.400Z",
      light,
    ) +
    fill(
      "M4.600 -.400C4.400 -2.600 3 -3.600 1.600 -4C2.400 -2.600 2.600 -1.600 2.500 -.2C3.300 -.8 4 -.8 4.600 -.400Z",
      dark,
    );
  return (
    at(-3.4, -1, -14, umbrella("#fff2b8", "#ffb92e", "#c9761a")) +
    at(4, 0, 14, umbrella("#a9cfff", "#3f7be8", "#1d3f9c")) +
    inked(
      "M.6 -10.400L-1.800 -6.600H0L-1 -3.600L2.400 -7.600H.6L2 -10.400Z",
      "#fff27a",
      INK,
      0.9,
    )
  );
};

/** From the top, clockwise: the field each boss stands on. */
const BOSSES = [
  ["#3f7d6b", cragmuff],
  ["#2f9fb5", crabalot],
  ["#c8a2f0", inkpurr],
  ["#4b3a8f", snoozaku],
  ["#3b74c4", prismell],
  ["#4a1d4f", lumiwick],
  ["#e6ebf7", stormTwins],
];
const angle = (i) => -90 + (i * 360) / BOSSES.length;

export function sevenBossesRing() {
  const m = IRON;
  let b = `<circle r='55.800' fill='none' stroke='${m.ink}' stroke-width='13.400'/><circle r='55.800' fill='none' stroke='${m.mid}' stroke-width='10.600'/>`;
  b += line(arc(59.4, 188, 352), m.light, 1.7);
  b += line(arc(59.4, 8, 172), m.dark, 2);
  for (const r of [51.6])
    b +=
      `<circle r='${r}' fill='none' stroke='${GOLD.ink}' stroke-width='3.400'/><circle r='${r}' fill='none' stroke='${GOLD.mid}' stroke-width='1.900'/>` +
      line(arc(r + 0.3, 200, 340), GOLD.light, 0.9);
  // A pair of rivets between every two shields.
  for (let i = 0; i < BOSSES.length; i++)
    for (const d of [-3.6, 3.6])
      b += at(
        ...pt(56.8, angle(i) + 180 / BOSSES.length + d),
        0,
        bead(GOLD, 2),
      );
  return svg(pastPortrait("out", b));
}

/** A sword pointing up, its guard at 0,0 and its grip below. */
const sword = () =>
  inked("M-2.800 0V-36L0 -41L2.800 -36V0Z", SILVER.mid, SILVER.ink, 1.5) +
  fill("M-1.900 -.6V-35.800L-.2 -39V-.6Z", SILVER.light) +
  fill("M1 -.6V-37L2 -35.400V-.6Z", SILVER.dark) +
  inked(box(-1.8, 0, 3.6, 8, 1), "#7a2f3a", GOLD.ink, 1.3) +
  at(0, 9, 0, bead(GOLD, 2.3)) +
  inked(box(-6.4, -1.4, 12.8, 3.6, 1.5), GOLD.mid, GOLD.ink, 1.3) +
  line("M-5 -.3H5", GOLD.light, 1);

export const sevenBossesFront = front([-70, -84, 140, 160], () => {
  const blade = at(-13.5, -51.5, 47, sword(), 0.98);
  return (
    mirror(blade) +
    blade +
    BOSSES.map(([field, boss], i) => {
      const a = angle(i);
      const inside =
        "M-8.400 -8.600C-5.400 -8.200 -2.600 -9 0 -10.400C2.600 -9 5.400 -8.200 8.400 -8.600C9 1 6.400 7.200 0 11C-6.400 7.200 -9 1 -8.400 -8.600Z";
      return at(
        ...pt(57.8, a),
        0,
        inked(SHIELD, GOLD.mid, GOLD.ink, 2) +
          line(
            "M-9.400 -9.400C-6 -8.800 -3 -9.800 0 -11.400C3 -9.800 6 -8.800 9.400 -9.400",
            GOLD.light,
            1.3,
          ) +
          line("M9.600 -2C9 5 6 9 .6 12", GOLD.dark, 1.3) +
          inked(inside, field, GOLD.ink, 1.1) +
          clipped(
            `field${i}`,
            inside,
            fill("M0 -12H-10V12H0Z", "#ffffff", 0.16),
          ) +
          at(0, 0, 0, boss(), 0.86),
      );
    }).join("")
  );
});
