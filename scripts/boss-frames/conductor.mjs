// The Storm Twins' frame: the Conductor. A copper coil and its orb, then the
// two jellies, Fizz in yellow and Crackle in blue, star by star: their
// terminals, their cords, a coil each with an arc between, the twins
// themselves (Fizz the plug, Crackle the outlet), and at five stars their storm.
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
/** The metal at the end of each cord, and the outlet's porcelain. */
const TIP = { light: "#ffd2b0", mid: "#e0713c", dark: "#97401c" };
const PORCELAIN = { light: "#fffdf6", mid: "#e9e3f2", dark: "#aaa2cb" };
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
/** One of their cords: ribbed, with a metal cap at its free end. */
const cord = (d, m, w, tip, ribs) =>
  tube(d, m, w) +
  `<path d='${ribs}' stroke='${m.dark}' stroke-width='1.1' stroke-linecap='round'/>` +
  tube(tip, { ...TIP, ink: m.ink }, w * 1.06);
/** From behind the ring, its tip bent over. */
const curl = (m) =>
  cord(
    "M20 -50C16 -60 18 -71 25 -75C30 -77.6 34 -76 35.6 -72.6",
    m,
    5.6,
    "M34.4 -75L36.4 -70.4",
    "M16.4 -61.6L20.8 -61M17.4 -67.4L21.6 -65.8M20.6 -72.6L24 -69.6M25.6 -76.4L27 -72.4",
  );
const curls = () => twins(curl(FIZZ), curl(CRACKLE));
const lowCurls = () => {
  const low = (m) =>
    cord(
      "M53 10C60.6 14 65.8 20 64.4 28",
      m,
      4.6,
      "M64.8 25L63.4 30.6",
      "M56.8 14.6L59 11.2M60.8 18L63.6 15.2M62.4 22.4L66.2 21.4",
    ) +
    cord(
      "M50 26C57 32 60 38 56 44",
      m,
      4,
      "M57.4 41.6L54.4 46",
      "M53.4 30.8L55.8 28.2M56 34.6L59 33M56.6 38.6L59.8 38.8",
    );
  return twins(low(FIZZ), low(CRACKLE));
};

/** A forked arc: a wide soft light, its color, a white heart. */
const spark = (d, m, w = 1) =>
  `<g fill='none' stroke-linejoin='round' stroke-linecap='round'><path d='${d}' stroke='${m.mid}' stroke-width='${5.4 * w}' opacity='.45'/><path d='${d}' stroke='${m.ink}' stroke-width='${3.6 * w}'/><path d='${d}' stroke='${m.mid}' stroke-width='${2.6 * w}'/><path d='${d}' stroke='#fff' stroke-width='${1.2 * w}'/></g>`;
const ARC = "M9 -66L16 -59L22 -65L29 -55.6L34 -60L41 -51";
const arcs = () => twins(spark(ARC, FIZZ), spark(ARC, CRACKLE));

const BELL =
  "M-13.6 6C-14.6 -1 -11.6 -8.6 0 -8.6C11.6 -8.6 14.6 -1 13.6 6Q10.4 9.6 7 6.6Q3.6 10 0 7Q-3.6 10 -7 6.6Q-10.4 9.6 -13.6 6Z";
/** A twin's body: three cords below, a bell with a scalloped hem. */
const body = (m) =>
  [
    ["M-7 5C-8 10 -11 11 -11.4 13", "M-11 12L-12 15.4"],
    ["M0 6C-1 11 1 13 .8 14.6", "M.9 13.6L.6 17"],
    ["M7 5C8 10 11 10.6 11.4 12.6", "M11 11.6L12 15"],
  ]
    .map(
      ([leg, tip]) =>
        tube(leg, m, 3.4) + tube(tip, { ...TIP, ink: m.ink }, 3.4),
    )
    .join("") +
  `<path d='${BELL}' fill='${m.mid}' stroke='${m.ink}' stroke-width='1.8' stroke-linejoin='round'/>` +
  `<path d='M-11.6 1.6C-11.4 -4 -7 -7 -1 -7.2C-6 -5.4 -9.6 -2.6 -10.4 3Z' fill='${m.light}'/><path d='M-12.8 5.6C-7 3.8 7 3.8 12.8 5.6Q10.4 8 7 5.2Q3.6 8.4 0 5.4Q-3.6 8.4 -7 5.2Q-10.4 8 -12.8 5.6Z' fill='${m.dark}'/>`;
/** A round eye, its color low in it, a light high in it. */
const eye = (x, m) =>
  `<circle cx='${x}' cy='-1' r='3.9' fill='#fff' stroke='${m.ink}' stroke-width='1'/><circle cx='${x}' cy='-.4' r='2.8' fill='${m.ink}'/><circle cx='${x}' cy='.7' r='1.5' fill='${m.mid}'/><circle cx='${f(x - 1)}' cy='-1.4' r='1' fill='#fff'/>`;
/** On Crackle's bell in the frame: tilted as it always is. */
const CAP = { x: 0.6, y: -13, tilt: 8 };

/** Fizz: two brass prongs on its cap, and wide awake. */
const fizz = () =>
  body(FIZZ) +
  [-4.2, 4.2]
    .map(
      (x) =>
        `<path d='M${x - 1.9} -11V-20.4Q${x - 1.9} -21.4 ${f(x - 0.9)} -21.4H${f(x + 0.9)}Q${f(x + 1.9)} -21.4 ${f(x + 1.9)} -20.4V-11Z' fill='${FIZZ.mid}' stroke='${FIZZ.ink}' stroke-width='1.5' stroke-linejoin='round'/><path d='M${f(x - 0.9)} -12V-20.2' stroke='${FIZZ.light}' stroke-width='1.2'/><circle cx='${f(x + 0.4)}' cy='-18.4' r='.9' fill='${FIZZ.ink}'/>`,
    )
    .join("") +
  `<path d='M-8.6 -10.6V-8.4C-8.6 -5.6 8.6 -5.6 8.6 -8.4V-10.6Z' fill='${FIZZ.dark}' stroke='${FIZZ.ink}' stroke-width='1.5' stroke-linejoin='round'/><ellipse cy='-10.8' rx='8.6' ry='2.7' fill='${FIZZ.mid}' stroke='${FIZZ.ink}' stroke-width='1.3'/><path d='M-6.6 -11.2C-4 -12.6 2 -12.8 5 -12.2' stroke='${FIZZ.light}' stroke-width='1.1' fill='none' stroke-linecap='round'/>` +
  [-4.6, 4.6].map((x) => eye(x, FIZZ)).join("") +
  `<path d='M-2.4 2.6H2.4Q1.8 5.2 0 5.2Q-1.8 5.2 -2.4 2.6Z' fill='#7a1f2a' stroke='${FIZZ.ink}' stroke-width='.9' stroke-linejoin='round'/>`;

/** Crackle: the outlet it wears, and lids at half mast. */
const crackle = () =>
  body(CRACKLE) +
  at(
    CAP.x,
    CAP.y,
    CAP.tilt,
    `<ellipse cy='1.7' rx='9.6' ry='8' fill='${PORCELAIN.dark}' stroke='${CRACKLE.ink}' stroke-width='1.6'/><ellipse rx='9.4' ry='7.4' fill='${PORCELAIN.light}'/><path d='M-9 1.6A9.4 7.4 0 0 0 9 1.6A9.2 6.4 0 0 1 -9 1.6Z' fill='${PORCELAIN.mid}'/><ellipse rx='7.2' ry='5.5' fill='none' stroke='${FIZZ.mid}' stroke-width='1.1'/>` +
      `<path d='M-3 -3.4V.4M3 -3.4V.4' stroke='${CRACKLE.ink}' stroke-width='1.9'/><circle cy='2.6' r='1.35' fill='${CRACKLE.ink}'/>`,
  ) +
  [-4.6, 4.6]
    .map(
      (x) =>
        eye(x, CRACKLE) +
        `<path d='M${f(x - 3.8)} -1.9A3.9 3.9 0 0 1 ${f(x + 3.8)} -1.9Z' fill='${CRACKLE.light}' stroke='${CRACKLE.ink}' stroke-width='1.1' stroke-linejoin='round'/>`,
    )
    .join("") +
  `<path d='M-1.9 5Q0 3.2 1.9 5' fill='none' stroke='${CRACKLE.ink}' stroke-width='1.2' stroke-linecap='round'/>`;
const onRing = (twin) =>
  at(49.8, -52.4, 24, `<g transform='scale(1.24)'>${twin}</g>`);
const jellies = () => twins(onRing(fizz()), onRing(crackle()));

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
