// Lumiwick's frame: the Brazier. A bronze ring with fire on its crown, then
// the lantern it is, star by star: its wire bail, its ribbons, its glowing
// paper, its tassels, and at five stars a night of lanterns set loose.
import {
  GOLD,
  arc,
  at,
  band,
  bead,
  both,
  f,
  flame,
  glow,
  hoop,
  lit,
  on,
  originAt,
  picture,
  polar,
  pathOf,
  pt,
  ring,
  smallPicture,
  tube,
} from "./kit.mjs";

const BRONZE = {
  light: "#ffd9a0",
  mid: "#b26b2c",
  dark: "#552a12",
  ink: "#260f08",
};
const PAPER = {
  light: "#fff0ae",
  mid: "#ff9d35",
  dark: "#cf4a1a",
  ink: "#4a1608",
};
const SILK = {
  light: "#ffb08e",
  mid: "#ee4a34",
  dark: "#96182a",
  ink: "#3f0814",
};

/** The bronze ring: rivets, and feathers engraved between them. */
function bronze() {
  let b = ring(50, 60.6, BRONZE);
  b += `<path d='${arc(59, 200, 340)}' fill='none' stroke='#fff0cf' stroke-width='1.1' stroke-linecap='round' opacity='.8'/>`;
  for (let a = -90; a < 270; a += 30) {
    for (const k of [8, 15, 22])
      b += `<path d='M${pt(53, a + k - 2.6).join(" ")}Q${pt(58.6, a + k).join(" ")} ${pt(53, a + k + 2.6).join(" ")}' fill='none' stroke='${BRONZE.dark}' stroke-width='1.1' stroke-linecap='round'/>`;
    b += at(...pt(55.6, a), 0, bead(GOLD, 2.3));
  }
  return b + hoop(50.6, 1.7, { ...GOLD, mid: "#ff9a3c", dark: "#d4480f" });
}
/** Fire along the crown, tallest in the middle. */
const fires = (list) =>
  list
    .map(([a, h, lean]) => on(a, -(a + 90) * 0.62, flame(h, h * 0.4, lean), 55))
    .join("");
const LOW_FIRE = [
  [-150, 10, 2],
  [-30, 10, -2],
  [-134, 13, 2],
  [-46, 13, -2],
  [-118, 17, 2],
  [-62, 17, -2],
  [-103, 20, 1.5],
  [-77, 20, -1.5],
];
const crownFlame = (h, w) => at(0, -61, 0, flame(h, w, 1));

/** The wire handle over the crown, its eye at the top. */
const bail = () =>
  tube("M-49 -34C-49 -58 -26 -74 0 -74C26 -74 49 -58 49 -34", GOLD, 4.2) +
  `<circle cy='-77.4' r='4.2' fill='none' stroke='${GOLD.ink}' stroke-width='4.2'/><circle cy='-77.4' r='4.2' fill='none' stroke='${GOLD.mid}' stroke-width='2.2'/><path d='M-3 -80.4A4.2 4.2 0 0 1 3 -80.4' fill='none' stroke='${GOLD.light}' stroke-width='1.2' stroke-linecap='round'/>` +
  both(at(49, -34, 0, bead(GOLD, 4.2)));

/** A silk bow tied where the bail meets the ring; its tails hang free. */
const bows = () =>
  both(
    at(
      49.5,
      -37,
      24,
      `<path d='M0 0C-7 -11 -17 -10 -16 -1C-15 7 -7 7 0 0Z' fill='${SILK.mid}' stroke='${SILK.ink}' stroke-width='1.5' stroke-linejoin='round'/><path d='M0 0C6 -12 17 -12 17 -3C17 6 8 7 0 0Z' fill='${SILK.mid}' stroke='${SILK.ink}' stroke-width='1.5' stroke-linejoin='round'/>` +
        `<path d='M-3 -3C-8 -9 -14 -8 -14 -3C-10 -6 -7 -5 -3 -1ZM3 -3C7 -10 14 -10 15 -5C11 -7 7 -6 3 -1Z' fill='${SILK.light}'/>` +
        at(0, 0, 0, bead(SILK, 4)),
    ),
  );
const bowTails = () =>
  both(
    `<path d='M50 -36C58 -30 60 -22 57.6 -11L62 -13.6L66.6 -10C69 -22 64 -34 54 -39Z' fill='${SILK.mid}' stroke='${SILK.ink}' stroke-width='1.5' stroke-linejoin='round'/><path d='M55 -36C62 -30 64.6 -23 64.4 -14' fill='none' stroke='${SILK.light}' stroke-width='1.8' stroke-linecap='round'/>`,
  );

/** The lantern's paper: ribbed panels with the fire behind them. */
function paperRing() {
  let b = band(61.6, 48.8, `fill='${PAPER.ink}'`);
  const n = 20;
  for (let i = 0; i < n; i++) {
    const [a0, a1] = [(i * 360) / n - 90, ((i + 1) * 360) / n - 90];
    const c = (a0 + a1) / 2;
    const up = -Math.sin((c * Math.PI) / 180);
    const panel = (from, to, light) =>
      `<path d='${pathOf([...polar((a) => 60 + 1.6 * Math.cos(((a - c) / (a1 - a0)) * Math.PI), from, to, 3), ...polar(() => 49.8, from, to, 3).reverse()])}' fill='${lit(PAPER, light)}'/>`;
    b +=
      panel(a0 + 0.8, a1 - 0.8, up * 0.4) +
      panel(a0 + 4.5, a1 - 4.5, up * 0.3 + 0.55);
    b += `<path d='${pathOf([pt(52, c - 1.4), pt(58.4, c - 1.4)], false)}' stroke='#fffbe0' stroke-width='1.6' stroke-linecap='round' opacity='.85'/>`;
  }
  return b + hoop(50.2, 1.8, GOLD);
}
const goldRim = () =>
  hoop(61.2, 2, GOLD) +
  [-150, -30, 0, 30, 150, 180]
    .map((a) => at(...pt(61.2, a), 0, bead(GOLD, 2.8)))
    .join("");

/** A silk tassel hanging from 0,0. */
const tassel = () =>
  `<path d='M-4.6 6C-5.6 13 -6 19 -5 24L-2.4 22.4L0 25L2.4 22.4L5 24C6 19 5.6 13 4.6 6Z' fill='${SILK.mid}' stroke='${SILK.ink}' stroke-width='1.4' stroke-linejoin='round'/><path d='M-2.4 8.6L-3.2 20M.4 8.6V21' stroke='${SILK.light}' stroke-width='1.2' stroke-linecap='round'/><path d='M2.8 8.6L3.4 20' stroke='${SILK.dark}' stroke-width='1.2' stroke-linecap='round'/>` +
  at(0, 3.4, 0, bead(GOLD, 4));
const tassels = () => both(at(62.4, 0, 0, tassel()));

/** The fire let loose: a crown of it from shoulder to shoulder. */
const fireCrown = () =>
  glow("c", 0, -57, 26, "#ffb14a", 0.8) +
  both(
    on(-34, -40, flame(15, 6.6, -2), 59) +
      on(-49, -28, flame(19, 8, -2), 59) +
      on(-67, -14, flame(22, 9, -1), 59),
  ) +
  crownFlame(22, 11);

/** A paper lantern afloat, lit from within. */
const skyLantern = (x, y, s) =>
  at(
    x,
    y,
    0,
    glow("g", 0, 0, 9.4, "#ffc45a", 0.8) +
      `<path d='M-6.4 -5.4C-4 -9 4 -9 6.4 -5.4L5 6.4H-5Z' fill='${PAPER.mid}' stroke='${PAPER.ink}' stroke-width='1.5' stroke-linejoin='round'/><path d='M-3.6 -5.4C-2 -7 2 -7 3.6 -5.4L2.8 5.6H-2.8Z' fill='${PAPER.light}'/><path d='M-1.9 -6.4L-1.4 5.4M1.9 -6.4L1.4 5.4' stroke='${PAPER.mid}' stroke-width='.9'/><path d='M-5 6.4H5' stroke='${GOLD.mid}' stroke-width='2' stroke-linecap='round'/>`,
    s,
  );

/** The fire bowl under the portrait. */
const bowl = () =>
  smallPicture(
    at(0, -3, 0, flame(25, 9.6, 1)) +
      `<path d='M-16 -5H16L11.4 6.4H-11.4Z' fill='${BRONZE.mid}' stroke='${BRONZE.ink}' stroke-width='1.5' stroke-linejoin='round'/><path d='M-13 -3.4H4L2 4.6H-9.8Z' fill='${BRONZE.light}' opacity='.55'/><path d='M-16 -5H16' stroke='${GOLD.mid}' stroke-width='2.6' stroke-linecap='round'/><path d='M-14 -5.6H4' stroke='${GOLD.light}' stroke-width='1.1' stroke-linecap='round'/>`,
    "-19 -30 38 38",
  );

/** Behind the ring and the bail: it burns inside the lantern. */
const FLAME = {
  art: "flame",
  move: "flicker",
  behind: true,
  origin: originAt(0, -61),
};
const TAILS = { art: "bow-tails", move: "wave", origin: originAt(0, -36) };

export const brazier = {
  id: "brazier-frame",
  note: "Brazier (Lumiwick, id emberwing): riveted bronze with fire on its crown, then the bail, silk bows, glowing paper, tassels and a night of lanterns.",
  tier: ["#ff5a1f", "#ffd27a", "#c2260f", "#ffb33c"],
  glow: "#ff7a1faa",
  disc: "radial-gradient(circle at 50% 90%, #5a2410, #1a1012 70%)",
  pictures: {
    bronze: picture(bronze()),
    fire: picture(fires(LOW_FIRE)),
    flame: picture(crownFlame(20, 8.6)),
    "tall-flame": picture(
      glow("t", 0, -62, 21, "#ffb14a", 0.7) + crownFlame(22, 10.4),
    ),
    bail: picture(bail()),
    bows: picture(bows()),
    "bow-tails": picture(bowTails()),
    paper: picture(paperRing()),
    "gold-rim": picture(goldRim()),
    tassels: picture(tassels()),
    "fire-crown": picture(fireCrown()),
    "lantern-a": picture(skyLantern(-58, -66, 1.2)),
    "lantern-b": picture(skyLantern(58, -66, 1.2)),
  },
  ornaments: { bowl: bowl() },
  ornamentPlace:
    "bottom: -14%; left: 50%; width: 26%; height: 26%; transform: translateX(-50%); transform-origin: 50% 100%;",
  // The crown's flame moves instead, at every level.
  ornamentMove: "none",
  levels: [
    { still: ["bronze", "fire"], ornament: "bowl", parts: [FLAME] },
    { still: ["bail", "bronze", "fire"], ornament: "bowl", parts: [FLAME] },
    {
      still: ["bows", "bail", "bronze", "fire"],
      ornament: "bowl",
      parts: [FLAME, TAILS],
    },
    {
      still: ["bows", "bail", "paper"],
      ornament: "bowl",
      parts: [{ ...FLAME, art: "tall-flame" }, TAILS],
    },
    {
      still: ["bows", "bail", "tassels", "gold-rim", "paper", "fire"],
      ornament: "bowl",
      parts: [{ ...FLAME, art: "tall-flame" }, TAILS],
    },
    {
      still: ["bows", "tassels", "gold-rim", "paper"],
      ornament: "bowl",
      parts: [
        { ...FLAME, art: "fire-crown" },
        TAILS,
        { art: "lantern-a", move: "rise" },
        { art: "lantern-b", move: "rise" },
      ],
    },
  ],
};
