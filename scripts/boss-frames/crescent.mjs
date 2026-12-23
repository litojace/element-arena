// Inkpurr's frame: the Crescent. A night band and a gold moon, then the ink
// cat itself, star by star: its ears, the yard's lanterns, its glossy ink
// and tail, its paws, and at five stars the full moon it sits against.
import {
  GOLD,
  arc,
  at,
  band,
  bead,
  both,
  dice,
  f,
  glow,
  hoop,
  lit,
  moon,
  on,
  originAt,
  pathOf,
  picture,
  polar,
  pt,
  ring,
  star,
  tube,
} from "./kit.mjs";

const NIGHT = {
  light: "#8f74ea",
  mid: "#4d37a4",
  dark: "#231556",
  ink: "#140a36",
};
const FUR = {
  light: "#cfaeff",
  mid: "#7a48d6",
  dark: "#3b1b86",
  ink: "#190840",
};
const LILAC = {
  light: "#fbe6ff",
  mid: "#dba6f6",
  dark: "#9a5fd0",
  ink: "#190840",
};
const PAPER = {
  light: "#fff3b8",
  mid: "#ffc247",
  dark: "#e0761c",
  ink: "#4a1d08",
};

/** Curls of shadow off the band, all leaning the same way. */
function wisps() {
  let b = "";
  for (let a = -52; a <= 232; a += 28.4) {
    const tip = pt(68.6, a + 15);
    b += `<path d='M${pt(56, a - 9).join(" ")}Q${pt(65, a - 3).join(" ")} ${tip.join(" ")}Q${pt(61, a + 11).join(" ")} ${pt(56, a + 10).join(" ")}Z' fill='${lit(FUR, -Math.sin((a * Math.PI) / 180) * 0.5)}' stroke='${FUR.ink}' stroke-width='1.2' stroke-linejoin='round'/><path d='M${pt(60.6, a - 5).join(" ")}Q${pt(64, a).join(" ")} ${pt(66.6, a + 11).join(" ")}' fill='none' stroke='${FUR.light}' stroke-width='1.1' stroke-linecap='round'/>`;
  }
  return b;
}
const hoops = hoop(50.4, 1.6, GOLD) + hoop(60.6, 1.8, GOLD);
/** The night band: enamel in gold, its own small stars. */
function night() {
  const rnd = dice(59);
  let b = ring(50, 60, NIGHT);
  for (let i = 0; i < 26; i++) {
    const [x, y] = pt(53 + rnd() * 5, rnd() * 360);
    b += `<circle cx='${x}' cy='${y}' r='${f(0.4 + rnd() * 0.6)}' fill='#efe8ff'/>`;
  }
  for (const a of [-20, 30, 150, 200])
    b += star(...pt(55.4, a), 3.2, `fill='#ffd65b'`, 4, 0.34);
  return b + hoops;
}
/** Wet ink in place of the enamel: broad lights slide over it. */
function glossyInk() {
  const drip = polar(
    (a) =>
      60.6 +
      (a > 8 && a < 172
        ? 3.4 * Math.pow(Math.abs(Math.sin((a * 4.5 * Math.PI) / 180)), 3)
        : 0),
  );
  let b = `<path d='${pathOf(drip)}' fill='${FUR.dark}' stroke='${FUR.ink}' stroke-width='1.8' stroke-linejoin='round'/>`;
  b += ring(50, 60.4, FUR);
  b += band(58.6, 57.2, `fill='${FUR.light}' opacity='.35'`);
  for (const [from, to, w] of [
    [196, 238, 3.6],
    [246, 252, 3.2],
    [306, 340, 3],
    [20, 40, 1.8],
  ])
    b += `<path d='${arc(56.2, from, to)}' fill='none' stroke='#fff' stroke-width='${w}' stroke-linecap='round' opacity='.72'/>`;
  return (
    b +
    hoop(50.4, 1.8, GOLD) +
    `<path d='${arc(61.2, 176, 364)}' fill='none' stroke='${GOLD.ink}' stroke-width='3.4' stroke-linecap='round'/><path d='${arc(61.2, 176, 364)}' fill='none' stroke='${GOLD.mid}' stroke-width='2'/><path d='${arc(61.6, 205, 335)}' fill='none' stroke='${GOLD.light}' stroke-width='1' stroke-linecap='round'/>`
  );
}

/** A cat's ear, up from the ring's shoulder: fur outside, lilac within. */
const ears = () =>
  both(
    on(
      -52,
      -20,
      `<path d='M-15 2C-13 -14 -5 -29 1 -35C8 -27 14 -12 15 2Z' fill='${FUR.mid}' stroke='${FUR.ink}' stroke-width='1.8' stroke-linejoin='round'/>` +
        `<path d='M-13 0C-11 -13 -4 -26 .6 -31.6C-1 -20 -6 -8 -7 0Z' fill='${FUR.light}'/><path d='M13.4 0C12.6 -10 7 -25 2 -31C5 -18 8 -8 8 0Z' fill='${FUR.dark}'/>` +
        `<path d='M-7.4 0C-6.4 -9 -2 -20 .8 -24.4C4.6 -18 8 -8 8.4 0Z' fill='${LILAC.mid}'/><path d='M-5 0C-4 -8 -1 -16 .8 -20C2 -12 1 -6 0 0Z' fill='${LILAC.light}'/>`,
      50,
    ),
  );

const MOON_AT = [0, -66];
const crownMoon = (r) => at(...MOON_AT, -68, moon(GOLD, r));

/** A round paper lantern on its hook at 0,0, hanging down. */
const lantern = (s = 1) =>
  `<g transform='scale(${s})'><path d='M0 -4V2' stroke='${GOLD.ink}' stroke-width='2.6' stroke-linecap='round'/><path d='M0 -4V2' stroke='${GOLD.mid}' stroke-width='1.2' stroke-linecap='round'/>` +
  `<ellipse cy='9.6' rx='8.4' ry='8' fill='${PAPER.dark}' stroke='${PAPER.ink}' stroke-width='1.5'/><ellipse cy='9' rx='7.2' ry='6.8' fill='${PAPER.mid}'/><ellipse cx='-.8' cy='8.4' rx='4.4' ry='5' fill='${PAPER.light}'/>` +
  `<path d='M-3.8 2.6Q-6.4 9.6 -3.8 16.4M3.8 2.6Q6.4 9.6 3.8 16.4' fill='none' stroke='${PAPER.dark}' stroke-width='.9'/>` +
  `<path d='M-4 1.4H4V3H-4ZM-4 16.2H4V17.8H-4Z' fill='${GOLD.mid}' stroke='${GOLD.ink}' stroke-width='1'/><path d='M0 18V22' stroke='#e2453c' stroke-width='2' stroke-linecap='round'/></g>`;
const LANTERNS = [60.5, -20];
const lanterns = () => both(at(...LANTERNS, 0, lantern()));
const lanternLight = () =>
  both(glow("l", LANTERNS[0], LANTERNS[1] + 9, 9.5, "#fff2a6", 1));

/** The tail comes up behind the crown and holds the moon in its bend. */
const tailCradle = () =>
  tube(
    "M27 -53C24 -45 8 -50 -4 -51C-18 -52 -24 -60 -21 -68C-19 -73 -13 -71 -14.6 -67",
    FUR,
    6.4,
  );
/** At five stars it stands up against the moon, curled at the tip. */
const tailUp = () =>
  tube(
    "M6 -52C18 -58 16 -70 5 -74C-5 -77 -12 -70 -7 -65C-4 -62 1 -64 0 -68",
    FUR,
    6,
  );

/** Two paws over the rim, toes and all, as if it peeked from behind. */
const paws = () =>
  both(
    on(
      -57,
      0,
      `<path d='M-8.4 -5C-8.4 -11 8.4 -11 8.4 -5V3C8.4 9 -8.4 9 -8.4 3Z' fill='${FUR.mid}' stroke='${FUR.ink}' stroke-width='1.6'/><path d='M-6.6 -4.4C-6 -9 5 -9 6.4 -5.6C2 -7.4 -4 -6.4 -6.6 -2Z' fill='${FUR.light}'/>` +
        [-5.2, 0, 5.2]
          .map(
            (x) =>
              `<ellipse cx='${x}' cy='5' rx='2.9' ry='3.5' fill='${LILAC.mid}' stroke='${FUR.ink}' stroke-width='1.1'/><ellipse cx='${x - 0.4}' cy='4' rx='1.6' ry='1.7' fill='${LILAC.light}'/>`,
          )
          .join(""),
      56,
    ),
  );
/** Gold rings in its ears. */
const earrings = () =>
  both(
    at(
      48,
      -62,
      0,
      `<circle r='3.6' fill='none' stroke='${GOLD.ink}' stroke-width='3.4'/><circle r='3.6' fill='none' stroke='${GOLD.mid}' stroke-width='1.9'/><path d='M-2.8 -2.2A3.6 3.6 0 0 1 2.2 -2.8' fill='none' stroke='${GOLD.light}' stroke-width='1'/>` +
        at(0, 5.4, 0, bead(GOLD, 2)),
    ),
  );

/** The full moon rising behind the crown, seas and all. */
const fullMoon = () =>
  glow("m", 0, -46, 38, "#ffe58a", 0.9) +
  `<circle cy='-46' r='36' fill='#c9791f' stroke='${GOLD.ink}' stroke-width='1.8'/><circle cy='-46.8' r='34.6' fill='#ffc94a'/><circle cx='-1.6' cy='-49' r='31' fill='#ffe58a'/><circle cx='-3' cy='-52' r='25' fill='#fff4bf'/>` +
  [
    [-17, -70, 4],
    [18, -72, 3.4],
    [25, -61, 2.4],
    [-6, -78, 2.2],
  ]
    .map(
      ([x, y, r]) =>
        `<circle cx='${x}' cy='${y}' r='${r}' fill='#f2bd52'/><circle cx='${x + 0.4}' cy='${y + 0.6}' r='${r * 0.8}' fill='#ffd978'/>`,
    )
    .join("");
/** Eyes that open in the dark: Inkpurr is not alone in the yard. */
const eyes = () =>
  both(
    at(
      61,
      22,
      12,
      `<ellipse rx='8.6' ry='7' fill='${FUR.ink}'/><ellipse rx='7.4' ry='5.8' fill='${FUR.dark}'/>` +
        [-3.2, 3.2]
          .map(
            (x) =>
              `<ellipse cx='${x}' rx='2.5' ry='3.2' fill='#ffe45c' stroke='#8a5a12' stroke-width='.6'/><ellipse cx='${x}' rx='.8' ry='2.6' fill='#1a0a30'/>`,
          )
          .join(""),
    ),
  );

const LIGHT = { art: "lantern-light", move: "breathe", rest: 0.45 };
const MOON = { art: "moon", move: "nod", origin: originAt(0, -56) };

export const crescentFrame = {
  id: "crescent",
  note: "Crescent (Inkpurr, id gloomshade): a night band in gold under a whole moon, then ears, lanterns, glossy ink and tail, paws and the full moon.",
  tier: ["#7b5cd6", "#ffd65b", "#1a1236", "#c9b6ff"],
  glow: "#9a7cf0cc",
  disc: "radial-gradient(circle at 50% 35%, #2a2358, #07061a 85%)",
  pictures: {
    night: picture(wisps() + night()),
    moon: picture(crownMoon(14.6)),
    ears: picture(ears()),
    lanterns: picture(lanterns()),
    "lantern-light": picture(lanternLight()),
    ink: picture(glossyInk()),
    tail: picture(tailCradle()),
    "tail-up": picture(tailUp()),
    paws: picture(paws()),
    earrings: picture(earrings()),
    "full-moon": picture(fullMoon()),
    eyes: picture(eyes()),
  },
  levels: [
    { still: ["night"], parts: [MOON] },
    { still: ["night", "ears"], parts: [MOON] },
    { still: ["lanterns", "night", "ears"], parts: [MOON, LIGHT] },
    { still: ["lanterns", "tail", "ink", "ears"], parts: [MOON, LIGHT] },
    {
      still: ["lanterns", "paws", "tail", "earrings", "ink", "ears"],
      parts: [MOON, LIGHT],
    },
    {
      still: ["lanterns", "paws", "earrings", "ink", "ears", "full-moon"],
      parts: [
        { art: "tail-up", move: "nod", origin: originAt(5, -52) },
        LIGHT,
        { art: "eyes", move: "flash", rest: 0.85 },
      ],
    },
  ],
};
