// The Storm Twins' frame: the Conductor. A copper coil and its orb, then the
// two umbrellas, Fizz in yellow and Crackle in blue, star by star: their
// terminals, their crooks and a lit lamp each, a coil each with an arc
// between, the twins themselves, holding on by their crooks, and at five
// stars their storm.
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
/** The brass of their rods and their ribs' ends. */
const BRASS = { light: "#fff0b0", mid: "#f2b22e", dark: "#a8650f" };
/** Crackle's own cloth, a deeper blue than its half of the ring. */
const RAINY = {
  light: "#9cc0ff",
  mid: "#3f78e0",
  dark: "#1f4099",
  ink: "#0b2350",
};
/** Their irises, and the wood of their handles. */
const IRIS = { fizz: "#f08a1c", crackle: "#59d2ff" };
const WOOD = {
  fizz: { light: "#ffc48a", mid: "#e58a3c", dark: "#a04f16", ink: "#4d2b04" },
  crackle: {
    light: "#c9b3f2",
    mid: "#8a6cc8",
    dark: "#513a8c",
    ink: "#0b2350",
  },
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
/** A little glass lamp low on each side, alight: a copper cap on the coil, its
 * bulb outward, a filament in it. */
const lamp = (m, id) =>
  at(
    50.4,
    34,
    124,
    glow(id, 0, -8, 13, m.mid, 0.7) +
      `<path d='M0 -17.4C6 -17.4 8.8 -13 8.2 -8.6C7.8 -5.4 5.4 -4 5.2 -.6H-5.2C-5.4 -4 -7.8 -5.4 -8.2 -8.6C-8.8 -13 -6 -17.4 0 -17.4Z' fill='${m.mid}' stroke='${m.ink}' stroke-width='1.7' stroke-linejoin='round'/>` +
      `<path d='M0 -15.2C4.4 -15.2 6.4 -12.2 6 -9C5.6 -6.4 3.8 -5 3.4 -2.4H-3.4C-3.8 -5 -5.6 -6.4 -6 -9C-6.4 -12.2 -4.4 -15.2 0 -15.2Z' fill='${m.light}'/>` +
      `<path d='M-3 -3.4L-3.2 -9.4L-1 -7L0 -11L1 -7L3.2 -9.4L3 -3.4' fill='none' stroke='${m.dark}' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'/>` +
      `<path d='M-6.2 -.8H6.2L5 6.4H-5Z' fill='${COPPER.mid}' stroke='${COPPER.ink}' stroke-width='1.5' stroke-linejoin='round'/><path d='M-5.2 1.4H5.2M-4.8 4H4.8' stroke='${COPPER.light}' stroke-width='1.1'/>`,
  );
const lamps = () => twins(lamp(FIZZ, "f"), lamp(CRACKLE, "c"));
/** A crook from behind the ring, bent over outward. */
const crook = (wood) =>
  tube("M21 -50L24.6 -66C26.6 -76.4 39.4 -74.6 37.6 -65.4", wood, 5.6);
const crooks = () => twins(crook(WOOD.fizz), crook(WOOD.crackle));
/** A forked arc: a wide soft light, its color, a white heart. */
const spark = (d, m, w = 1) =>
  `<g fill='none' stroke-linejoin='round' stroke-linecap='round'><path d='${d}' stroke='${m.mid}' stroke-width='${5.4 * w}' opacity='.45'/><path d='${d}' stroke='${m.ink}' stroke-width='${3.6 * w}'/><path d='${d}' stroke='${m.mid}' stroke-width='${2.6 * w}'/><path d='${d}' stroke='#fff' stroke-width='${1.2 * w}'/></g>`;
const ARC = "M9 -66L16 -59L22 -65L29 -55.6L34 -60L41 -51";
const arcs = () => twins(spark(ARC, FIZZ), spark(ARC, CRACKLE));

const knob = (x, y, m, r = 1.7) =>
  at(x, y, 0, bead({ ...BRASS, ink: m.ink }, r));
/** The rod on its crown, a bead on its end. */
const rod = (y, m) =>
  `<path d='M-1.5 ${y + 2}L-1 ${y - 4}H1L1.5 ${y + 2}Z' fill='${BRASS.mid}' stroke='${m.ink}' stroke-width='1.2' stroke-linejoin='round'/>` +
  knob(0, y - 5.4, m, 2.1);
/** A round eye, its color low in it, a light high in it. */
const eye = (x, y, m, iris) =>
  `<circle cx='${x}' cy='${y}' r='4' fill='#fff' stroke='${m.ink}' stroke-width='1'/><circle cx='${x}' cy='${f(y + 0.4)}' r='2.9' fill='${m.ink}'/><circle cx='${x}' cy='${f(y + 1.5)}' r='1.7' fill='${iris}'/><circle cx='${f(x - 1)}' cy='${f(y - 0.8)}' r='1.1' fill='#fff'/>`;
/**
 * A twin: its handle, the cloth with its seams, its light side and its shaded
 * one, the ribs' ends along its hem, the rod, and what is on its face.
 */
const umbrella = (m, wood, { cloth, seams, light, shade, ends, crown }, face) =>
  tube("M0 4V13.4C0 20 8.4 20 8.4 14", wood, 3.4) +
  rod(crown, m) +
  `<path d='${cloth}' fill='${m.mid}' stroke='${m.ink}' stroke-width='1.8' stroke-linejoin='round'/>` +
  `<path d='${light}' fill='${m.light}'/><path d='${shade}' fill='${m.dark}' opacity='.62'/>` +
  `<path d='${seams}' fill='none' stroke='${m.dark}' stroke-width='.9' stroke-linecap='round'/>` +
  ends.map(([x, y]) => knob(x, y, m)).join("") +
  face;

/** Fizz: flung open, wide awake, grinning. */
const fizz = () =>
  umbrella(
    FIZZ,
    WOOD.fizz,
    {
      cloth:
        "M-16.4 4.4C-16.4 -9 -9.4 -15.4 0 -15.4C9.4 -15.4 16.4 -9 16.4 4.4Q12.4 1.4 8.4 5.4Q4.2 2 0 6Q-4.2 2 -8.4 5.4Q-12.4 1.4 -16.4 4.4Z",
      light:
        "M-14.6 .4C-13.6 -8.6 -8.4 -13.2 -2.4 -14C-7.4 -11.4 -10.6 -6.8 -11.4 .6Z",
      shade:
        "M6.4 -13.4C12.4 -10.4 15 -4.6 15.5 2.6Q12.4 .4 8.4 4.2C11.4 -3 10.4 -9 6.4 -13.4Z",
      seams: "M-3 -14.6C-7.4 -9.8 -9 -3 -8.4 4M3 -14.6C7.4 -9.8 9 -3 8.4 4",
      ends: [
        [-16.4, 5],
        [-8.4, 6.2],
        [0, 6.8],
        [8.4, 6.2],
        [16.4, 5],
      ],
      crown: -15.4,
    },
    [-4.7, 4.7].map((x) => eye(x, -5.4, FIZZ, IRIS.fizz)).join("") +
      `<path d='M-3 -.4H3Q2.4 3.6 0 3.6Q-2.4 3.6 -3 -.4Z' fill='#7a1f2a' stroke='${FIZZ.ink}' stroke-width='1' stroke-linejoin='round'/>`,
  );

/** Crackle: half shut, dripping, its lids at half mast. */
const crackle = () =>
  umbrella(
    RAINY,
    WOOD.crackle,
    {
      cloth:
        "M0 -19C5.4 -18 8 -6 12.4 5.4Q9 3.4 6.4 6.8Q3 3.6 0 7.4Q-3 3.6 -6.4 6.8Q-9 3.4 -12.4 5.4C-8 -6 -5.4 -18 0 -19Z",
      light: "M-10.4 3.4C-7.4 -5 -5.6 -14 -1.6 -17.4C-4.4 -11 -5.6 -4 -7.4 3Z",
      shade:
        "M2.6 -16.8C6 -12 8 -3 11.2 4Q8.6 3 6.4 5.4C6.6 -2 5.4 -11 2.6 -16.8Z",
      seams: "M-1.4 -17.4C-4 -10 -6 -2 -6.4 5.4M1.4 -17.4C4 -10 6 -2 6.4 5.4",
      ends: [
        [-12.4, 6],
        [-6.4, 7.6],
        [0, 8.2],
        [6.4, 7.6],
        [12.4, 6],
      ],
      crown: -19,
    },
    [-4.1, 4.1]
      .map(
        (x) =>
          eye(x, -3.4, RAINY, IRIS.crackle) +
          `<path d='M${f(x - 3.9)} -4.1A4 4 0 0 1 ${f(x + 3.9)} -4.1Z' fill='${RAINY.mid}' stroke='${RAINY.ink}' stroke-width='1.5' stroke-linejoin='round'/>`,
      )
      .join("") +
      `<path d='M-1.9 3.4Q0 1.6 1.9 3.4' fill='none' stroke='${RAINY.ink}' stroke-width='1.2' stroke-linecap='round'/>`,
  );
/** On its shoulder of the ring, its crook round the coil. */
const onRing = (twin) =>
  at(50.6, -53, 24, `<g transform='scale(1.14)'>${twin}</g>`);
const pair = () => twins(onRing(fizz()), onRing(crackle()));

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
const CROOKS = {
  art: "crooks",
  move: "wave",
  behind: true,
  origin: originAt(0, -50),
};

export const conductor = {
  id: "conductor-frame",
  note: "Conductor (Storm Twins): a copper coil and its orb, then the twins' terminals, crooks and lamps, a coil each with an arc between, both umbrellas and their storm.",
  tier: ["#ffe45c", "#fff7c4", "#2fb8ff", "#e8fbff"],
  glow: "#8fe3ffaa",
  disc: "radial-gradient(circle at 30% 40%, #3b3a1c, transparent 60%), radial-gradient(circle at 70% 60%, #123b52, transparent 60%), #141b2c",
  pictures: {
    copper: picture(copperRing()),
    orb: picture(orb()),
    "orb-light": picture(glow("w", 0, -67, 17, "#fff", 0.95)),
    terminals: picture(terminals()),
    lamps: picture(lamps()),
    crooks: picture(crooks()),
    split: picture(splitRing()),
    arcs: picture(arcs()),
    pair: picture(pair()),
    storm: picture(stormCloud()),
    "bolt-fizz": picture(mirror(bolt(FIZZ))),
    "bolt-crackle": picture(bolt(CRACKLE)),
  },
  levels: [
    { still: ["orb", "copper"], parts: [ORB] },
    { still: ["orb", "terminals", "copper"], parts: [ORB] },
    { still: ["orb", "terminals", "lamps", "copper"], parts: [ORB, CROOKS] },
    { still: ["orb", "terminals", "lamps", "split"], parts: [ARCS, CROOKS] },
    {
      still: ["orb", "pair", "lamps", "split"],
      parts: [{ ...ARCS, behind: true }, ORB],
    },
    {
      still: ["orb", "pair", "lamps", "split", "storm"],
      parts: [
        { art: "bolt-fizz", move: "flash", rest: 0.9 },
        { art: "bolt-crackle", move: "flash", rest: 0.9 },
        ORB,
      ],
    },
  ],
};
