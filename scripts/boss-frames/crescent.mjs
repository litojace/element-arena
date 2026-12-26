// Inkpurr's frame: the Crescent. A night band and a gold moon, then the ink
// cat itself, star by star: its ears, its tail, its glossy ink, the
// yard's lanterns, and at five stars the full moon with kittens come to look.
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
  lantern,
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
import { pastPortrait } from "../frame-portrait.mjs";

const NIGHT = {
  light: "#8fb0ff",
  mid: "#3f58c8",
  dark: "#202a78",
  ink: "#10143c",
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
/** A drop of ink hanging off the ring's underside. */
const drip = (a, len, w) =>
  at(
    ...pt(57, a),
    0,
    `<path d='M${-w * 1.5} 0C${-w} 2 ${f(-w * 0.8)} ${f(len * 0.5)} ${-w} ${f(len * 0.76)}C${-w} ${f(len * 1.08)} ${w} ${f(len * 1.08)} ${w} ${f(len * 0.76)}C${f(w * 0.8)} ${f(len * 0.5)} ${w} 2 ${w * 1.5} 0Z' fill='${FUR.mid}' stroke='${FUR.ink}' stroke-width='1.6' stroke-linejoin='round'/><path d='M${f(-w * 0.3)} ${f(len * 0.5)}V${f(len * 0.78)}' stroke='#fff' stroke-width='${f(w * 0.5)}' stroke-linecap='round' opacity='.75'/>`,
  );
/** Wet ink in place of the enamel: broad lights slide over it, drops hang
    from it. */
function glossyInk() {
  let b = both(drip(8, 17, 3.2) + drip(28, 13, 2.6) + drip(47, 19, 3.4));
  b += ring(50, 61.4, FUR);
  b += `<path d='${arc(58.6, 8, 172)}' fill='none' stroke='${FUR.light}' stroke-width='1.6' stroke-linecap='round' opacity='.55'/>`;
  for (const [from, to, w] of [
    [190, 236, 4.4],
    [244, 251, 3.8],
    [304, 346, 3.4],
    [18, 40, 2.2],
  ])
    b += `<path d='${arc(56.6, from, to)}' fill='none' stroke='#fff' stroke-width='${w}' stroke-linecap='round' opacity='.8'/>`;
  return b + hoop(50.4, 1.8, GOLD);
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

const LANTERNS = [59.8, -20];
const lanterns = () => both(at(...LANTERNS, 0, lantern(1.08)));
const lanternLight = () =>
  both(glow("l", LANTERNS[0], LANTERNS[1] + 9, 9.5, "#fff2a6", 1));

/** The tail comes up from behind the ring and curls beside the moon. */
const tailCradle = () =>
  tube(
    "M-6 -50C-28 -52 -38 -62 -32 -72.6C-27 -80.6 -15.6 -78.4 -16.6 -71C-17.4 -66 -23.6 -66.6 -23.4 -71",
    FUR,
    8,
  );
/** At five stars it stands up against the moon, curled at the tip. */
const tailUp = () =>
  tube(
    "M8 -50C20 -56 17 -70 5 -74C-5 -77 -12 -70 -7 -65C-4 -62 1 -64 0 -68",
    FUR,
    6,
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
/** Ink kittens that climbed up to look. Their eyes are a part of their own,
    so they can shine in the dark. */
const KITTEN = [58.6, 25, 14];
const kittens = () =>
  both(
    at(
      ...KITTEN,
      `<path d='M-8 -2L-7.4 -10.4L-2 -6.6H2L7.4 -10.4L8 -2C9 7 -9 7 -8 -2Z' fill='${FUR.mid}' stroke='${FUR.ink}' stroke-width='1.6' stroke-linejoin='round'/><path d='M-6.4 -3L-6 -7.6L-2 -5H2C-2 -4.6 -5 -3 -6.4 0Z' fill='${FUR.light}'/><path d='M-1.2 2.6Q0 3.8 1.2 2.6' fill='none' stroke='${LILAC.light}' stroke-width='1' stroke-linecap='round'/>`,
    ),
  );
const kittenEyes = () =>
  both(
    at(
      ...KITTEN,
      [-3.4, 3.4]
        .map(
          (x) =>
            `<ellipse cx='${x}' cy='-1.2' rx='2.4' ry='2.8' fill='#ffe45c' stroke='${FUR.ink}' stroke-width='.8'/><ellipse cx='${x}' cy='-1.2' rx='.8' ry='2.2' fill='#1a0a30'/>`,
        )
        .join(""),
    ),
  );

const LIGHT = { art: "lantern-light", move: "breathe", rest: 0.45 };
const MOON = { art: "moon", move: "nod", origin: originAt(0, -56) };
const BIG_MOON = { ...MOON, art: "big-moon" };

export const crescentFrame = {
  id: "crescent",
  note: "Crescent (Inkpurr, id gloomshade): a night band in gold under a whole moon, then ears, tail, glossy ink, lanterns and the full moon.",
  tier: ["#7b5cd6", "#ffd65b", "#1a1236", "#c9b6ff"],
  glow: "#9a7cf0cc",
  disc: "radial-gradient(circle at 50% 35%, #2a2358, #07061a 85%)",
  pictures: {
    night: picture(wisps() + night()),
    moon: picture(crownMoon(14.6)),
    // The tail lifts a bigger one.
    "big-moon": picture(at(3, 1, 0, crownMoon(17))),
    ears: picture(pastPortrait("ears", ears())),
    lanterns: picture(lanterns()),
    "lantern-light": picture(lanternLight()),
    ink: picture(glossyInk()),
    tail: picture(pastPortrait("tail", tailCradle())),
    "tail-up": picture(pastPortrait("tail", tailUp())),
    "full-moon": picture(pastPortrait("moon", fullMoon())),
    kittens: picture(kittens()),
    "kitten-eyes": picture(kittenEyes()),
  },
  levels: [
    { still: ["night"], parts: [MOON] },
    { still: ["night", "ears"], parts: [MOON] },
    { still: ["night", "tail", "ears"], parts: [BIG_MOON] },
    { still: ["ink", "tail", "ears"], parts: [BIG_MOON] },
    { still: ["lanterns", "ink", "tail", "ears"], parts: [BIG_MOON, LIGHT] },
    {
      still: ["lanterns", "kittens", "ink", "ears"],
      parts: [
        { art: "full-moon", move: "breathe", behind: true, rest: 0.94 },
        { art: "tail-up", move: "nod", behind: true, origin: originAt(5, -52) },
        LIGHT,
        { art: "kitten-eyes", move: "breathe", rest: 0.9 },
      ],
    },
  ],
};
