// The Storm Twins' frame: the Conductor. A copper coil and its orb, then the
// two jellies, Fizz in yellow and Crackle in blue, star by star: their
// terminals, their curls, a coil each with an arc between, the twins
// themselves, and at five stars their storm.
import {
  arc,
  at,
  band,
  bead,
  cloud,
  f,
  glow,
  hoop,
  lit,
  mirror,
  originAt,
  pathOf,
  picture,
  pt,
  tube,
} from "./kit.mjs";

const COPPER = {
  light: "#ffdcb4",
  mid: "#c9743c",
  dark: "#6a3015",
  ink: "#2c1208",
};
const FIZZ = {
  light: "#fffac2",
  mid: "#ffd52e",
  dark: "#d0860e",
  ink: "#4d2b04",
};
const CRACKLE = {
  light: "#d8f8ff",
  mid: "#46b9ff",
  dark: "#1c62c4",
  ink: "#0b2350",
};
const STORM = {
  light: "#b7c4ea",
  mid: "#6f7db8",
  dark: "#3b4380",
  ink: "#181c44",
};

/** Yellow is always the left half, blue the right. */
const twins = (left, right) => mirror(left) + right;
const isLeft = (a) => Math.cos((a * Math.PI) / 180) < -0.001;

/** A wound coil: every turn of wire its own round tube. */
function coil(materialAt) {
  let b = band(61.6, 48.8, `fill='${COPPER.ink}'`);
  const n = 60;
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n - 87;
    const m = materialAt(a);
    const up = -Math.sin((a * Math.PI) / 180);
    const wire = (from, to, width, light, shift = 0) =>
      `<path d='${pathOf([pt(from, a - 2 + shift), pt(to, a + 2 + shift)], false)}' stroke='${lit(m, light)}' stroke-width='${width}' stroke-linecap='round'/>`;
    b +=
      wire(51, 60, 4.6, up * 0.3 - 0.45) +
      wire(51.4, 59.8, 2.9, up * 0.35 + 0.1, -0.5) +
      wire(53.6, 58.6, 1.1, 0.95, -0.9);
  }
  return b;
}
const copperRing = () => coil(() => COPPER) + hoop(50, 1.6, COPPER);
/** Two coils, one a twin's; porcelain where they meet. */
const splitRing = () =>
  coil((a) => (isLeft(a) ? FIZZ : CRACKLE)) +
  `<path d='${arc(50, 90, 270)}' fill='none' stroke='${FIZZ.ink}' stroke-width='3'/><path d='${arc(50, 90, 270)}' fill='none' stroke='${FIZZ.light}' stroke-width='1.6'/><path d='${arc(50, -90, 90)}' fill='none' stroke='${CRACKLE.ink}' stroke-width='3'/><path d='${arc(50, -90, 90)}' fill='none' stroke='${CRACKLE.light}' stroke-width='1.6'/>` +
  [-90, 90]
    .map((a) =>
      at(
        ...pt(55, a),
        a + 90,
        `<path d='M-6 -7.6H6V7H-6Z' fill='#f6f1ff' stroke='${COPPER.ink}' stroke-width='1.5' stroke-linejoin='round'/><path d='M-6 -3H6M-6 2H6' stroke='#a8a2cc' stroke-width='1.6'/>`,
      ),
    )
    .join("");

/** The orb on its copper cap: half a charge from each twin. */
const orb = (r = 11) =>
  at(
    0,
    -67.4,
    0,
    glow("o", 0, 0, r * 1.5, "#fff", 0.6) +
      `<path d='M-7 ${f(r * 0.6)}H7L9.4 14H-9.4Z' fill='${COPPER.mid}' stroke='${COPPER.ink}' stroke-width='1.5' stroke-linejoin='round'/><path d='M-7.4 10.6H7.4' stroke='${COPPER.light}' stroke-width='1.4'/>` +
      `<circle r='${r}' fill='${CRACKLE.mid}' stroke='${CRACKLE.ink}' stroke-width='1.7'/><path d='M0 ${-r}A${r} ${r} 0 0 0 0 ${r}Z' fill='${FIZZ.mid}'/>` +
      `<path d='M0 ${f(r * 0.94)}A${f(r * 0.94)} ${f(r * 0.94)} 0 0 0 ${f(r * 0.94)} 0A${r} ${r} 0 0 1 0 ${f(r * 0.56)}Z' fill='${CRACKLE.dark}'/><path d='M0 ${f(r * 0.94)}A${f(r * 0.94)} ${f(r * 0.94)} 0 0 1 ${f(-r * 0.94)} 0A${r} ${r} 0 0 0 0 ${f(r * 0.56)}Z' fill='${FIZZ.dark}'/>` +
      `<path d='M${f(-r * 0.64)} .6L${f(-r * 0.26)} ${f(-r * 0.3)}L${f(-r * 0.02)} ${f(r * 0.24)}L${f(r * 0.26)} ${f(-r * 0.3)}L${f(r * 0.66)} 0' fill='none' stroke='#fff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/>` +
      `<ellipse cx='${f(-r * 0.36)}' cy='${f(-r * 0.6)}' rx='${f(r * 0.28)}' ry='${f(r * 0.16)}' fill='#fff'/>`,
  );
/** A round terminal on each shoulder: plus and minus. */
const terminal = (m, plus) =>
  at(
    44,
    -44,
    45,
    `<path d='M-5 8H5L6.6 0H-6.6Z' fill='${COPPER.mid}' stroke='${COPPER.ink}' stroke-width='1.4' stroke-linejoin='round'/>`,
  ) +
  at(
    48.6,
    -48.6,
    0,
    bead(m, 9.4) +
      `<path d='M-4.4 1H4.4${plus ? "M0 -3.4V5.4" : ""}' stroke='${m.ink}' stroke-width='2.7' stroke-linecap='round'/>`,
  );
const terminals = () => twins(terminal(FIZZ, true), terminal(CRACKLE, false));
/** A tentacle from behind the ring, curled at its tip. */
const curl = (m) =>
  tube(
    "M20 -50C16 -60 18 -72 26 -76C33 -79 38 -73 35 -69C32.6 -66 28.6 -68 29.6 -71",
    m,
    5.6,
  );
const curls = () => twins(curl(FIZZ), curl(CRACKLE));
const lowCurls = () => {
  const low = (m) =>
    tube("M54 10C62 14 68 22 65 29C63 34 57 33 58 29", m, 4.6) +
    tube("M50 26C57 32 60 40 55 45C52 48 48 46 50 43", m, 4);
  return twins(low(FIZZ), low(CRACKLE));
};

/** A forked arc: a wide soft light, its color, a white heart. */
const spark = (d, m, w = 1) =>
  `<g fill='none' stroke-linejoin='round' stroke-linecap='round'><path d='${d}' stroke='${m.mid}' stroke-width='${5.4 * w}' opacity='.45'/><path d='${d}' stroke='${m.ink}' stroke-width='${3.6 * w}'/><path d='${d}' stroke='${m.mid}' stroke-width='${2.6 * w}'/><path d='${d}' stroke='#fff' stroke-width='${1.2 * w}'/></g>`;
const ARC = "M9 -66L16 -59L22 -65L29 -55.6L34 -60L41 -51";
const arcs = () => twins(spark(ARC, FIZZ), spark(ARC, CRACKLE));

/** One of the twins: a jelly's bell, a topknot, a bright small face. */
const jelly = (m) =>
  at(
    50,
    -48,
    30,
    tube("M-7 5C-8 11 -12 11 -12 15", m, 3.4) +
      tube("M0 6C-1 12 2 13 1 17", m, 3.4) +
      tube("M7 5C8 11 12 10 12 14", m, 3.4) +
      `<path d='M-14.4 5.4C-16 -8 -8 -16.4 0 -16.4C8 -16.4 16 -8 14.4 5.4Q11 9 7.4 6Q4 9.4 0 6.4Q-4 9.4 -7.4 6Q-11 9 -14.4 5.4Z' fill='${m.mid}' stroke='${m.ink}' stroke-width='1.8' stroke-linejoin='round'/>` +
      `<path d='M-11.4 -1C-11 -9 -6 -13.6 0 -14C6 -13.8 9 -11 10.4 -7C4 -11 -6 -9 -11.4 -1Z' fill='${m.light}'/><path d='M-13 5C-7 3 7 3 13 5Q11 7.4 7.4 4.6Q4 7.8 0 4.8Q-4 7.8 -7.4 4.6Q-11 7.4 -13 5Z' fill='${m.dark}'/>` +
      `<circle cx='-4.8' cy='-1.6' r='2.5' fill='${m.ink}'/><circle cx='4.8' cy='-1.6' r='2.5' fill='${m.ink}'/><circle cx='-5.5' cy='-2.5' r='.95' fill='#fff'/><circle cx='4.1' cy='-2.5' r='.95' fill='#fff'/><path d='M-1.8 1Q0 2.8 1.8 1' fill='none' stroke='${m.ink}' stroke-width='1.2' stroke-linecap='round'/>`,
  );
const jellies = () => twins(jelly(FIZZ), jelly(CRACKLE));

/** The storm over the crown, lit from inside by both of them. */
const stormCloud = () =>
  cloud(
    [
      [-38, -57, 7],
      [-31, -64, 9],
      [-22, -69, 9.4],
      [-11, -71, 9.6],
      [0, -72, 8.6],
      [11, -71, 9.6],
      [22, -69, 9.4],
      [31, -64, 9],
      [38, -57, 7],
      [-24, -58, 9],
      [-10, -60, 10],
      [10, -60, 10],
      [24, -58, 9],
    ],
    STORM,
    1.7,
    0.8,
  ) +
  glow("y", -23, -63, 14, "#ffe45c", 0.75) +
  glow("z", 23, -63, 14, "#6fd4ff", 0.75);
/** Bolts down the sides, big enough to read in a small portrait. */
const bolt = (m) => {
  const d = "M59 -26L66.6 -27L63 -12L68.6 -13L57 14L60 -4L54 -3Z";
  return `<path d='${d}' fill='${m.mid}' stroke='${m.ink}' stroke-width='1.7' stroke-linejoin='round'/><path d='M61 -23.6L63.6 -24L60.4 -9.4L64 -10L59.4 3L62 -7.4L57.4 -6Z' fill='#fff' opacity='.85'/>`;
};

const ARCS = { art: "arcs", move: "flash", rest: 0.85 };
const ORB = { art: "orb-light", move: "breathe", rest: 0.25 };
const CURLS = {
  art: "curls",
  move: "wave",
  behind: true,
  origin: originAt(0, -50),
};

export const conductor = {
  id: "conductor-frame",
  note: "Conductor (Storm Twins): a copper coil and its orb, then the twins' terminals and curls, a coil each with an arc between, both jellies and their storm.",
  tier: ["#ffe45c", "#fff7c4", "#2fb8ff", "#e8fbff"],
  glow: "#8fe3ffaa",
  disc: "radial-gradient(circle at 30% 40%, #3b3a1c, transparent 60%), radial-gradient(circle at 70% 60%, #123b52, transparent 60%), #141b2c",
  pictures: {
    copper: picture(copperRing()),
    orb: picture(orb()),
    "orb-light": picture(glow("w", 0, -67, 17, "#fff", 0.95)),
    terminals: picture(terminals()),
    curls: picture(curls()),
    split: picture(splitRing()),
    arcs: picture(arcs()),
    jellies: picture(jellies()),
    "low-curls": picture(lowCurls()),
    storm: picture(stormCloud()),
    "bolt-fizz": picture(mirror(bolt(FIZZ))),
    "bolt-crackle": picture(bolt(CRACKLE)),
  },
  levels: [
    { still: ["orb", "copper"], parts: [ORB] },
    { still: ["orb", "terminals", "copper"], parts: [ORB] },
    { still: ["orb", "terminals", "copper"], parts: [ORB, CURLS] },
    { still: ["orb", "terminals", "split"], parts: [ARCS, CURLS] },
    {
      still: ["orb", "jellies", "split", "low-curls"],
      parts: [ARCS, CURLS],
    },
    {
      still: ["orb", "jellies", "split", "low-curls", "storm"],
      parts: [
        { art: "bolt-fizz", move: "flash", rest: 0.9 },
        { art: "bolt-crackle", move: "flash", rest: 0.9 },
        ORB,
      ],
    },
  ],
};
