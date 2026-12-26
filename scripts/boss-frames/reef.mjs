// Tidelotl's frame: the Reef. A ring of sea water with foam and coral, then
// the axolotl itself, star by star: the pearl in its shell, its feathery
// gills, mother-of-pearl, its coral garden, and at five stars the wave.
import {
  arc,
  at,
  band,
  bead,
  both,
  dice,
  f,
  glow,
  lit,
  mirror,
  mix,
  on,
  pathOf,
  picture,
  polar,
  pt,
  smallPicture,
} from "./kit.mjs";
import { pastPortrait } from "../frame-portrait.mjs";

const INK = "#0a2a3a";
const SEA = { light: "#a9f6f4", mid: "#2fb6c4", dark: "#0d5a78", ink: INK };
const GILL = {
  light: "#ffb9bf",
  mid: "#f0647c",
  dark: "#b02c50",
  ink: "#5c1230",
};
const SHELL = {
  light: "#ffe9ec",
  mid: "#ff9fae",
  dark: "#d2536f",
  ink: "#5c1230",
};
const PEARL = {
  light: "#ffffff",
  mid: "#f3ecfb",
  dark: "#b9a9d8",
  ink: "#54467c",
};
const NACRE = {
  light: "#fffdf8",
  mid: "#e6dcf6",
  dark: "#9fb8dc",
  ink: "#33476e",
};
const CORAL = {
  light: "#ffc0a0",
  mid: "#ff7f6a",
  dark: "#c03a4c",
  ink: "#5c1230",
};
const VIOLET = {
  light: "#e6c6ff",
  mid: "#b77cf0",
  dark: "#6d3bb0",
  ink: "#341a5c",
};
const WEED = {
  light: "#a8eb8e",
  mid: "#3faa68",
  dark: "#17694e",
  ink: "#0a3a32",
};
const FOAM = "#ffffff";

/** The water ring: deep below, sunlit above, waves rolling through it. */
function water() {
  let b = band(61.4, 49, `fill='${INK}'`);
  for (let a = -90; a < 270; a += 6) {
    const up = -Math.sin(((a + 3) * Math.PI) / 180);
    const slice = [
      ...polar(() => 60.4, a, a + 6.4, 3.2),
      ...polar(() => 49.8, a, a + 6.4, 3.2).reverse(),
    ];
    b += `<path d='${pathOf(slice)}' fill='${lit(SEA, up * 0.72 - 0.08)}'/>`;
  }
  const wave = (r, h, k, phase) =>
    pathOf(
      polar(
        (a) => r + h * Math.sin(((a * k + phase) * Math.PI) / 180),
        0,
        360,
        3,
      ),
    );
  b += `<path d='${wave(56.6, 1.5, 9, 0)}' fill='none' stroke='${SEA.dark}' stroke-width='1.6' opacity='.5'/>`;
  b += `<path d='${wave(55.4, 1.5, 9, 0)}' fill='none' stroke='${SEA.light}' stroke-width='1.3' opacity='.95'/>`;
  b += `<path d='${wave(52.6, 0.9, 12, 40)}' fill='none' stroke='${SEA.light}' stroke-width='.8' opacity='.6'/>`;
  b += `<path d='${arc(59.2, 205, 335)}' fill='none' stroke='#fff' stroke-width='1' opacity='.7' stroke-linecap='round'/>`;
  return b;
}
/** Foam curling over the upper half, each crest a small breaking wave. */
function foam() {
  let b = "";
  for (let a = 200; a <= 325; a += 15.6)
    b += at(
      ...pt(60, a + 6),
      a + 96,
      `<path d='M-7.6 1.6C-6 -5.6 2.4 -7.4 5.4 -2.6C2.6 -4 -.6 -2.6 1 1.6Z' fill='${SEA.mid}' stroke='${INK}' stroke-width='1.1' stroke-linejoin='round'/><path d='M-7 .6C-5.4 -5 2.2 -6.4 5.2 -2.8' fill='none' stroke='${FOAM}' stroke-width='1.9' stroke-linecap='round'/><circle cx='5.6' cy='-.2' r='1.1' fill='${FOAM}'/>`,
    );
  return b;
}

/**
 * One branch of coral, growing up from 0,0: a trunk that forks twice, each
 * limb rounded and lit along one side.
 */
function coral(m, s = 1) {
  const limbs = [
    [0, 2, 0, -9, 4],
    [0, -4, -6, -10, 3.2],
    [-6, -10, -7, -15.5, 2.6],
    [-5.6, -9.4, -10.4, -11.6, 2.3],
    [0, -8, 5.6, -13.4, 3],
    [5.6, -13.4, 4.6, -18, 2.3],
    [5.4, -13, 10, -14.6, 2.2],
    [0, -9, -0.6, -17, 2.8],
  ];
  const draw = (color, grow, dx = 0) =>
    limbs
      .map(
        ([x0, y0, x1, y1, w]) =>
          `<path d='M${f(x0 + dx)} ${y0}L${f(x1 + dx)} ${y1}' stroke='${color}' stroke-width='${f(w + grow)}' stroke-linecap='round'/>`,
      )
      .join("");
  return `<g transform='scale(${s})'>${draw(m.ink, 2)}${draw(m.dark, 0)}${draw(m.mid, -0.8, -0.25)}${draw(m.light, -2, -0.6)}</g>`;
}
/** A frond of sea grass, bending outward. */
const weed = (h, bend) =>
  `<path d='M-2 2C${f(-3 + bend * 0.2)} ${f(-h * 0.4)} ${f(bend * 0.2)} ${f(-h * 0.7)} ${bend} ${-h}C${f(bend * 0.8 + 2)} ${f(-h * 0.6)} 3 ${f(-h * 0.35)} 2.4 2Z' fill='${WEED.mid}' stroke='${WEED.ink}' stroke-width='1.1' stroke-linejoin='round'/><path d='M-.4 1C${f(-1 + bend * 0.2)} ${f(-h * 0.4)} ${f(bend * 0.3)} ${f(-h * 0.7)} ${f(bend * 0.9)} ${f(-h * 0.9)}' fill='none' stroke='${WEED.light}' stroke-width='1' stroke-linecap='round'/>`;

/** The coral of the first frame: a branch each side, grass above it. */
const reefFoot = () =>
  both(on(38, 0, coral(CORAL, 0.92)) + on(12, 6, weed(10, 4))) +
  on(20, 0, coral(VIOLET, 0.6)) +
  mirror(
    on(
      20,
      0,
      coral(
        { ...CORAL, light: "#ffe0a0", mid: "#ffb04e", dark: "#c26a1c" },
        0.6,
      ),
    ),
  );
/** A garden: more coral, grass and a starfish up both sides. */
const garden = () =>
  both(
    on(52, -4, coral(VIOLET, 0.8)) +
      on(0, -8, weed(8.6, 4)) +
      on(7, 10, weed(8, 3)) +
      on(38, 0, coral(CORAL, 0.95)) +
      on(
        22,
        6,
        coral(
          { ...CORAL, light: "#ffe0a0", mid: "#ffb04e", dark: "#c26a1c" },
          0.66,
        ),
      ),
  );

/**
 * One feathery gill, growing up from 0,0: a fleshy stalk with soft fronds
 * down both sides, as on the axolotl's cheeks.
 */
function gill(len, bend) {
  const stem = (t) => [bend * t * t, -len * t];
  let ink = "";
  let shade = "";
  let light = "";
  const n = Math.round(len / 3.3);
  for (let i = 1; i <= n; i++) {
    const t = 0.16 + (0.84 * i) / n;
    const [x, y] = stem(t);
    const reach =
      (4.6 * Math.sin(Math.PI * Math.min(1, t * 0.82 + 0.1)) + 1.6) *
      Math.min(1.08, len / 21);
    for (const side of [-1, 1]) {
      const d = `M${f(x)} ${f(y)}Q${f(x + side * reach * 0.8)} ${f(y - 0.6)} ${f(x + side * reach)} ${f(y - reach * 0.85)}`;
      ink += `<path d='${d}' stroke='${GILL.ink}' stroke-width='3'/>`;
      shade += `<path d='${d}' stroke='${side > 0 ? GILL.dark : GILL.mid}' stroke-width='1.8'/>`;
      if (side < 0)
        light += `<path d='${d}' stroke='${GILL.light}' stroke-width='.7'/>`;
    }
  }
  const spine = pathOf([0, 0.2, 0.4, 0.6, 0.8, 1].map(stem), false);
  const root = `<path d='M0 2L${stem(0.35).map(f).join(" ")}' stroke-linecap='round'`;
  return `<g fill='none' stroke-linecap='round'><path d='${spine}' stroke='${GILL.ink}' stroke-width='4.6'/>${root} stroke='${GILL.ink}' stroke-width='7.4'/>${ink}<path d='${spine}' stroke='${GILL.dark}' stroke-width='2.8'/>${root} stroke='${GILL.mid}' stroke-width='5'/>${shade}${light}<path d='${spine}' stroke='${GILL.light}' stroke-width='1.1'/></g>`;
}
/** Rooted well under the ring, so no sway bares a stalk's end. */
const ROOT = 50;
const GILLS = {
  high: () => both(on(-57, -4, gill(32, 4), ROOT)),
  middle: () => both(on(-36, -27, gill(30, 3), ROOT)),
  low: () => both(on(-13, -46, gill(20, 1), ROOT)),
};

/** A scallop: ribs fanning from its hinge at 0,0, lit along each one. */
function scallop(w, h, m = SHELL) {
  const n = 6;
  const rim = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (1.06 - (1.12 * i) / n);
    rim.push([Math.cos(a) * w, -Math.sin(Math.max(0.02, a)) * h - h * 0.06]);
  }
  let d = "M0 0L" + rim[0].map(f).join(" ");
  for (let i = 1; i <= n; i++) {
    const [p, q] = [rim[i - 1], rim[i]];
    d += `Q${f(((p[0] + q[0]) / 2) * 1.2)} ${f(((p[1] + q[1]) / 2) * 1.2)} ${f(q[0])} ${f(q[1])}`;
  }
  let b = `<path d='${d}Z' fill='${m.mid}' stroke='${m.ink}' stroke-width='1.4' stroke-linejoin='round'/>`;
  for (let i = 0; i < n; i++) {
    const [p, q] = [rim[i], rim[i + 1]];
    const c = [((p[0] + q[0]) / 2) * 1.06, ((p[1] + q[1]) / 2) * 1.06];
    b += `<path d='M0 0L${f(q[0])} ${f(q[1])}' stroke='${m.dark}' stroke-width='.9'/><path d='M0 -1L${f(c[0] * 0.94)} ${f(c[1] * 0.94)}' stroke='${m.light}' stroke-width='${f(w * 0.12)}' stroke-linecap='round' opacity='.9'/>`;
  }
  return b;
}
/** The shell and pearl Tidelotl wears on its brow. */
const brow = (s = 1) =>
  at(
    0,
    -58,
    0,
    `<path d='M-8.6 2.6Q0 6.6 8.6 2.6L6.6 -3H-6.6Z' fill='${SHELL.dark}' stroke='${SHELL.ink}' stroke-width='1.3' stroke-linejoin='round'/>` +
      at(0, -0.6, 0, scallop(14.4, 16)) +
      at(0, -5.8, 0, bead(PEARL, 6)),
    s,
  );

/** Mother-of-pearl: scalloped plates of nacre, pearls between them. */
function nacre() {
  const n = 16;
  let b = band(61, 48.8, `fill='${NACRE.ink}'`);
  const tints = ["#dff4ff", "#ffe6f2", "#e9e2ff", "#e2fff4"];
  for (let i = 0; i < n; i++) {
    const [a0, a1] = [(i * 360) / n - 90, ((i + 1) * 360) / n - 90];
    const c = (a0 + a1) / 2;
    const up = -Math.sin((c * Math.PI) / 180);
    const edge = polar(
      (a) => 60 + 3 * Math.cos(((a - c) / (a1 - a0)) * Math.PI),
      a0 + 0.8,
      a1 - 0.8,
      2.6,
    );
    const inner = polar(() => 49.6, a0 + 0.8, a1 - 0.8, 2.6).reverse();
    const m = {
      light: "#ffffff",
      mid: tints[i % 4],
      dark: mix(tints[i % 4], "#6f8fc4", 0.62),
    };
    b += `<path d='${pathOf([...edge, ...inner])}' fill='${lit(m, up * 0.9 - 0.1)}' stroke='${NACRE.ink}' stroke-width='1.1' stroke-linejoin='round'/>`;
    for (const k of [-6.4, 0, 6.4])
      b += `<path d='${pathOf([pt(51.4, c + k * 0.8), pt(59.6 - Math.abs(k) * 0.2, c + k)], false)}' stroke='${up > -0.2 ? "#fff" : "#dbe8ff"}' stroke-width='1.2' stroke-linecap='round' opacity='.75'/>`;
  }
  b += `<circle r='50.4' fill='none' stroke='${SEA.dark}' stroke-width='2.6'/><circle r='50.6' fill='none' stroke='${SEA.light}' stroke-width='1.3'/>`;
  for (let i = 0; i < n; i += 2) {
    const [x, y] = pt(60.4, (i * 360) / n - 90);
    if (i) b += at(x, y, 0, bead(PEARL, 3.1));
  }
  return b;
}

/** The wave over the crown: two bodies of water that break to each side. */
const wave = () => {
  const half =
    `<path d='M-2 -56C6 -80 28 -86 46 -70C55 -62 55 -50 46 -48C49 -55 44 -60 38 -58C32 -56 32 -50 36 -46L20 -50Z' fill='${SEA.mid}' stroke='${INK}' stroke-width='1.7' stroke-linejoin='round'/>` +
    `<path d='M2 -58C10 -76 28 -80 42 -68C34 -72 22 -68 16 -54Z' fill='${SEA.light}'/>` +
    `<path d='M20 -53C22 -63 30 -68 41 -64C34 -64 29 -58 31 -51Z' fill='${SEA.dark}'/>` +
    `<path d='M9 -63C15 -73 26 -77 36 -71M23 -50C24 -60 31 -65 38 -62.4' fill='none' stroke='#e8ffff' stroke-width='1.3' stroke-linecap='round' opacity='.9'/><path d='M12 -56C16 -67 26 -72 37 -67' fill='none' stroke='${SEA.dark}' stroke-width='1' stroke-linecap='round' opacity='.6'/>` +
    `<path d='M4 -66C14 -83 34 -84 47 -69C54 -61 53 -53 47 -49.6' fill='none' stroke='${FOAM}' stroke-width='3.4' stroke-linecap='round'/>` +
    [
      [50, -55, 3],
      [46, -48, 2.5],
      [53, -61, 2.4],
      [41, -75, 2.2],
      [31, -80, 1.8],
    ]
      .map(
        ([x, y, r]) =>
          `<circle cx='${x}' cy='${y}' r='${r}' fill='${FOAM}' stroke='#7fd6e0' stroke-width='.7'/>`,
      )
      .join("");
  return both(half);
};
/** A small reef fish, nose to the left, at 0,0. */
const fish = (x, y, s, m) =>
  at(
    x,
    y,
    0,
    `<path d='M4 0L9.4 -4.4Q8 0 9.4 4.4Z' fill='${m.dark}' stroke='${m.ink}' stroke-width='1.1' stroke-linejoin='round'/><path d='M-7.4 .6Q-3 -6 5.4 0Q-2 6 -7.4 .6Z' fill='${m.mid}' stroke='${m.ink}' stroke-width='1.2' stroke-linejoin='round'/><path d='M-5.6 -.6Q-2 -4.2 3.4 -.6Z' fill='${m.light}'/><path d='M-.6 -3.6Q1 0 -.6 3.6' fill='none' stroke='#fff' stroke-width='1.3'/><circle cx='-4' cy='-.2' r='1' fill='${m.ink}'/>`,
    s,
  );
const YELLOW = {
  light: "#fff2a8",
  mid: "#ffc62e",
  dark: "#e08a12",
  ink: "#4a2a06",
};
/** Bubbles beside the ring, a bright spot on each. */
function bubbles(seed, n) {
  const rnd = dice(seed);
  let b = "";
  for (let i = 0; i < n; i++) {
    const [x, y] = [(i % 2 ? 1 : -1) * (57 + rnd() * 9), 34 - rnd() * 50];
    const r = 1.5 + rnd() * 1.9;
    b += `<circle cx='${f(x)}' cy='${f(y)}' r='${f(r)}' fill='#d9fbff' fill-opacity='.4' stroke='#e9feff' stroke-width='.9'/><circle cx='${f(x - r * 0.32)}' cy='${f(y - r * 0.36)}' r='${f(r * 0.3)}' fill='#fff'/>`;
  }
  return b;
}

/** An open clam and its pearl, under the portrait. */
function clam(pearl) {
  return smallPicture(
    `<path d='M-14 1.6Q-11 11.4 0 11.4Q11 11.4 14 1.6Q0 5 -14 1.6Z' fill='${SHELL.dark}' stroke='${SHELL.ink}' stroke-width='1.3' stroke-linejoin='round'/><path d='M-11.4 4.6Q0 8 11.4 4.6' fill='none' stroke='${SHELL.mid}' stroke-width='1.6' stroke-linecap='round'/>` +
      at(0, 3, 0, scallop(13.4, 13.4)) +
      at(0, -1.4, 0, bead(PEARL, pearl)),
    "-16 -14.8 32 27.4",
  );
}

/** Its gills sway in the water, each pair in its own time. */
const HIGH = { art: "gills-high", move: "wave", behind: true };
const MIDDLE = {
  art: "gills-middle",
  move: "wave",
  behind: true,
};

export const reef = {
  id: "reef",
  note: "Reef (Tidelotl, id tidewyrm): sea water, foam and coral, then its pearl, gills, mother-of-pearl, garden and wave.",
  tier: ["#4fd8e6", "#e6fbff", "#ff7f9e", "#1f8fa6"],
  glow: "#4fd8e6aa",
  disc: "radial-gradient(circle at 50% 30%, #1d5f7a, #071b2c 85%)",
  pictures: {
    water: picture(water()),
    foam: picture(foam()),
    foot: picture(reefFoot()),
    brow: picture(brow()),
    nacre: picture(nacre()),
    garden: picture(garden()),
    "gills-high": picture(pastPortrait("gills", GILLS.high())),
    "gills-middle": picture(pastPortrait("gills", GILLS.middle())),
    "gills-low": picture(pastPortrait("gills", GILLS.low())),
    wave: picture(wave()),
    "bubbles-a": picture(bubbles(5, 8)),
    "bubbles-b": picture(bubbles(23, 5)),
    fish: picture(
      fish(-58, -6, 1.3, YELLOW) +
        fish(57, 10, 1.15, { ...VIOLET, ink: "#341a5c" }),
    ),
    shine: picture(glow("p", 0, -64, 19, "#fff", 0.8)),
  },
  ornaments: { clam: clam(5.2), "clam-pearl": clam(6.6) },
  ornamentPlace:
    "bottom: -14%; left: 50%; width: 28%; height: 24%; transform: translateX(-50%);",
  ornamentMove: "frame-bob 3s ease-in-out infinite alternate",
  levels: [
    { still: ["foam", "water", "foot"], ornament: "clam" },
    { still: ["brow", "foam", "water", "foot"], ornament: "clam" },
    {
      still: ["brow", "foam", "water", "foot"],
      ornament: "clam",
      parts: [HIGH],
    },
    {
      still: ["brow", "nacre", "foot"],
      ornament: "clam-pearl",
      parts: [HIGH, { art: "shine", move: "breathe", rest: 0.6 }],
    },
    {
      still: ["brow", "nacre", "garden", "gills-low"],
      ornament: "clam-pearl",
      parts: [HIGH, MIDDLE, { art: "bubbles-a", move: "rise" }],
    },
    {
      still: ["brow", "nacre", "wave", "garden", "gills-low"],
      ornament: "clam-pearl",
      parts: [
        MIDDLE,
        { art: "bubbles-b", move: "rise" },
        { art: "fish", move: "swim" },
        { art: "shine", move: "breathe", rest: 0.6 },
      ],
    },
  ],
};
