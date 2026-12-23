// Snoozaku's frame: Moonglass. Moonlit glass on a bank of clouds, then
// bedtime, star by star: the knitted brim, the starry nightcap, a glass
// full of night, clouds up to the shoulders, and at five stars the dream.
import {
  at,
  band,
  bead,
  both,
  cloud,
  dice,
  f,
  glow,
  hoop,
  lit,
  moon,
  originAt,
  pathOf,
  picture,
  pt,
  star,
} from "./kit.mjs";

const GLASS = {
  light: "#ffffff",
  mid: "#cdbcff",
  dark: "#7a63cc",
  ink: "#352470",
};
const NIGHT = {
  light: "#a596ff",
  mid: "#5442cc",
  dark: "#2a1c86",
  ink: "#120b3c",
};
const SILVER = {
  light: "#ffffff",
  mid: "#dbe2fb",
  dark: "#8e97cf",
  ink: "#3a3a7c",
};
const CLOUD = {
  light: "#ffffff",
  mid: "#e6defc",
  dark: "#ab9be6",
  ink: "#4a3a96",
};
const KNIT = {
  light: "#fffaf0",
  mid: "#f3e4cb",
  dark: "#c9a98a",
  ink: "#5a3f3a",
};
const CAP = {
  light: "#b59cff",
  mid: "#6d4fd8",
  dark: "#392390",
  ink: "#1b0f52",
};

/** Cut glass: each facet takes the light its own way. `m`: day or night. */
function glass(m, seed) {
  const rnd = dice(seed);
  const n = 18;
  let b = band(61.4, 48.8, `fill='${m.ink}'`);
  for (let i = 0; i < n; i++) {
    const [a0, a1] = [(i * 360) / n - 90, ((i + 1) * 360) / n - 90];
    const up = -Math.sin((((a0 + a1) / 2) * Math.PI) / 180);
    const [o0, o1, i0, i1] = [
      pt(60.4, a0),
      pt(60.4, a1),
      pt(49.6, a0),
      pt(49.6, a1),
    ];
    const mid = pt(54.6 + rnd(), (a0 + a1) / 2 + (rnd() - 0.5) * 4);
    const facet = (p, q, light) =>
      `<path d='${pathOf([p, q, mid])}' fill='${lit(m, light)}' stroke='${m.ink}' stroke-width='.35' stroke-opacity='.5'/>`;
    b +=
      facet(o0, o1, up * 0.8 + 0.15) +
      facet(i0, i1, -up * 0.6) +
      facet(o0, i0, up * 0.3 + 0.45) +
      facet(o1, i1, up * 0.3 - 0.35);
    b += `<path d='${pathOf([o0, mid, i0], false)}' fill='none' stroke='#fff' stroke-width='.6' opacity='.65'/>`;
  }
  return b;
}
const dayGlass = () => glass(GLASS, 71) + hoop(50, 1.4, SILVER);
function nightGlass() {
  const rnd = dice(83);
  let b = glass(NIGHT, 71);
  for (let i = 0; i < 16; i++)
    b += star(
      ...pt(52.6 + rnd() * 5, i * 22.5 + rnd() * 10),
      2.2 + rnd() * 1.3,
      `fill='${i % 3 ? "#fff" : "#ffe28a"}'`,
      4,
      0.32,
    );
  return b + hoop(50, 1.8, SILVER) + hoop(60.8, 1.6, SILVER);
}

/** Clouds the glass rests on, deepest at the foot. */
function bank() {
  const rnd = dice(71);
  const spots = [];
  for (let a = 34, i = 0; a <= 146; a += 7, i++) {
    const deep = Math.pow(Math.sin((a * Math.PI) / 180), 2);
    const s = (i % 2 ? 3.4 : 5) + 2.6 * deep + rnd() * 0.9;
    spots.push([...pt(i % 2 ? 57 : 59.4, a), s]);
  }
  return cloud(spots, CLOUD);
}
/** Bigger ones, piled up both sides. */
const sideClouds = () =>
  both(
    cloud(
      [
        [51, 31, 6],
        [58, 27, 7],
        [54, 20, 6.4],
        [59.6, 15, 8],
        [55, 8, 7],
        [59, 1, 8.6],
        [54, -6, 6.4],
        [60, -12, 6.8],
        [54.6, -17, 5.4],
        [57, -22, 4.2],
      ],
      CLOUD,
      1.4,
    ),
  );

/** The knitted brim over the crown: fat stitches, side by side. */
function brim() {
  let ink = "";
  let wool = "";
  for (let a = -134; a <= -46; a += 8) {
    const stitch = (grow, color, dy = 0, len = 6.6) => {
      const [p, q] = [pt(57 - len, a), pt(57 + len, a)];
      return `<path d='M${p[0]} ${f(p[1] + dy)}L${q[0]} ${f(q[1] + dy)}' stroke='${color}' stroke-width='${f(7 + grow)}' stroke-linecap='round'/>`;
    };
    ink += stitch(3, KNIT.ink);
    wool +=
      stitch(0, KNIT.dark) +
      stitch(-1.6, KNIT.mid, -0.5) +
      stitch(-4.4, KNIT.light, -1.4, 5);
  }
  return ink + wool;
}
/** The starry nightcap, drooping to the left with its pompom. */
const cap = () =>
  `<path d='M38 -46C34 -70 14 -83 -10 -82C-36 -81 -58 -68 -61 -46C-54 -56 -46 -58 -38 -44Z' fill='${CAP.mid}' stroke='${CAP.ink}' stroke-width='1.8' stroke-linejoin='round'/>` +
  `<path d='M33 -52C28 -69 12 -79.6 -10 -79C-33 -78 -52 -67 -58 -53C-46 -68 -28 -71 -10 -69C10 -68 24 -62 33 -52Z' fill='${CAP.light}'/>` +
  `<path d='M36 -46C35 -53 33 -57 30 -60C26 -54 -20 -56 -40 -52L-37 -44Z' fill='${CAP.dark}'/>` +
  star(8, -72, 4.4, `fill='#ffe28a' stroke='#8a5a12' stroke-width='.7'`) +
  star(-17, -73.6, 5, `fill='#ffe28a' stroke='#8a5a12' stroke-width='.7'`) +
  star(-40, -67, 3.8, `fill='#ffe28a' stroke='#8a5a12' stroke-width='.7'`) +
  star(23, -65, 3, `fill='#fff'`, 4, 0.34) +
  cloud(
    [
      [-60, -40, 6.6],
      [-56, -44, 5],
      [-63, -45, 4.6],
      [-57, -36, 4.6],
    ],
    KNIT,
    1.4,
  );

/** The moon asleep: a face in its bend, breathing out slow Zs. */
const sleepingMoon = (r) =>
  moon(SILVER, r) +
  `<path d='M${f(-r * 0.72)} ${f(-r * 0.12)}q${f(r * 0.13)} ${f(r * 0.16)} ${f(r * 0.3)} 0' fill='none' stroke='${SILVER.ink}' stroke-width='${f(r * 0.075)}' stroke-linecap='round'/><circle cx='${f(-r * 0.44)}' cy='${f(r * 0.22)}' r='${f(r * 0.1)}' fill='#ffb3d1'/>`;
const zed = (x, y, s) => {
  const d = `M${x} ${y}h${s}l${-s} ${s}h${s}`;
  return `<path d='${d}' fill='none' stroke='${SILVER.ink}' stroke-width='${f(s * 0.62)}' stroke-linecap='round' stroke-linejoin='round'/><path d='${d}' fill='none' stroke='#fff' stroke-width='${f(s * 0.3)}' stroke-linecap='round' stroke-linejoin='round'/>`;
};
const SMALL = [50, -48];
const smallMoon = () => at(...SMALL, -28, sleepingMoon(15.4));
const BIG = [46.4, -57];
const bigMoon = () => at(...BIG, -34, sleepingMoon(22));
const zeds = () => zed(51, -68, 6.6) + zed(61, -78, 5);

/** Stars that come out round the sleeper. */
const dreamStars = (list) =>
  list
    .map(
      ([x, y, r], i) =>
        glow(`s${i}`, x, y, r * 1.5, "#fff3b8", 0.8) +
        star(
          x,
          y,
          r,
          `fill='#fff1a8' stroke='#8a5a12' stroke-width='.8' stroke-linejoin='round'`,
        ),
    )
    .join("");

const MOON = { art: "moon", move: "nod", origin: originAt(...SMALL) };
const NIGHTCAP = {
  art: "cap",
  move: "wave",
  behind: true,
  origin: originAt(10, -50),
};

export const moonglass = {
  id: "moonglass",
  note: "Moonglass (Snoozaku, id somnara): moonlit glass on clouds under a whole sleeping moon, then a knitted brim, a starry nightcap, night glass, more clouds and the dream.",
  tier: ["#c9b6ff", "#ffffff", "#8a76d6", "#c9e4ff"],
  glow: "#c9b6ffaa",
  disc: "radial-gradient(circle at 50% 30%, #4b3f86, #15123a 85%)",
  pictures: {
    glass: picture(dayGlass()),
    bank: picture(bank()),
    moon: picture(smallMoon()),
    brim: picture(brim()),
    cap: picture(cap()),
    night: picture(nightGlass()),
    clouds: picture(sideClouds()),
    "big-moon": picture(bigMoon()),
    zeds: picture(zeds()),
    "stars-a": picture(dreamStars([[-58, -71, 7.4]])),
    "stars-b": picture(
      dreamStars([
        [-60, -14, 5.6],
        [61, -22, 5.6],
      ]),
    ),
  },
  levels: [
    { still: ["bank", "glass"], parts: [MOON] },
    { still: ["bank", "brim", "glass"], parts: [MOON] },
    { still: ["bank", "brim", "glass"], parts: [NIGHTCAP, MOON] },
    { still: ["bank", "brim", "night"], parts: [NIGHTCAP, MOON] },
    { still: ["clouds", "bank", "brim", "night"], parts: [NIGHTCAP, MOON] },
    {
      still: ["big-moon", "clouds", "bank", "brim", "night"],
      parts: [
        NIGHTCAP,
        { art: "zeds", move: "rise" },
        { art: "stars-a", move: "breathe", rest: 0.92 },
        { art: "stars-b", move: "breathe", rest: 0.92 },
      ],
    },
  ],
};
