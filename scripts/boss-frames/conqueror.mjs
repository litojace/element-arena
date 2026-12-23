// Cragmuff's frame: the Conqueror. A ring of cut mountain stone with molten
// rock in its seams, then the ram himself, star by star: his wool, his
// amber, his horns, his gold, and at five stars the mountain he stands on.
import {
  arc,
  at,
  band,
  bead,
  block,
  both,
  crystal,
  dice,
  f,
  fleece,
  glow,
  horn,
  lit,
  pathOf,
  picture,
  pt,
  smallPicture,
} from "./kit.mjs";

const INK = "#2b1d14";
const STONE = { light: "#cbbda6", mid: "#8d7d6a", dark: "#4d4136", ink: INK };
const STONE_WARM = {
  light: "#e6d3b0",
  mid: "#a58c6c",
  dark: "#5a4533",
  ink: INK,
};
const GOLD = {
  light: "#fff0b4",
  mid: "#f2a92c",
  dark: "#9a4d10",
  ink: "#3a1c08",
};
const HORN = {
  light: "#ffe7a3",
  mid: "#f0a136",
  dark: "#8f4512",
  ink: "#35190a",
};
const WOOL = {
  light: "#fffaf0",
  mid: "#eadfc6",
  dark: "#b8a37f",
  ink: "#4a3826",
};
const AMBER = {
  light: "#fff0b0",
  mid: "#ffb02e",
  dark: "#d4660f",
  ink: "#4a1f06",
};
const LAVA = "#ff7a1a";
const LAVA_HOT = "#ffd36b";

const N = 12;
/** Where the seams between the stones are. */
const SEAMS = Array.from({ length: N }, (_, i) => (i * 360) / N - 90);

/** The band of cut stones. `bound`: every third stone is a gold clasp. */
function stones(stone, bound = null) {
  const rnd = dice(31);
  let b = band(60.6, 49, `fill='${INK}'`);
  b += band(59.6, 49.6, `fill='${LAVA}'`);
  b += band(57, 52, `fill='${LAVA_HOT}'`);
  for (let i = 0; i < N; i++) {
    const big = i % 3 === 0;
    const m = bound && big ? bound : stone;
    const [a0, a1] = [SEAMS[i] + 1.5, SEAMS[i] + 360 / N - 1.5];
    const ro = big ? 64 : 61.4 + rnd();
    b += block(a0, a1, 49.4, ro, m, big ? 2.2 : 1.7);
    if (bound && big) {
      // A clasp: two rivets and the chevron Cragmuff carves.
      const c = (a0 + a1) / 2;
      for (const a of [a0 + 4.5, a1 - 4.5]) {
        const [x, y] = pt(56.4, a);
        b += at(x, y, 0, bead(bound, 1.5));
      }
      b += `<path d='${pathOf([pt(59.6, c - 4.5), pt(54, c), pt(59.6, c + 4.5)], false)}' fill='none' stroke='${bound.dark}' stroke-width='1.5' stroke-linejoin='round' stroke-linecap='round'/>`;
    } else {
      // Chips and a crack, so no two stones match.
      const c = a0 + 6 + rnd() * 10;
      b += `<path d='${pathOf([pt(ro - 1.2, c), pt(57.4, c + 2.6), pt(56.6, c - 0.6), pt(53.2, c + 1.8)], false)}' fill='none' stroke='${stone.dark}' stroke-width='.8' stroke-linejoin='round' opacity='.75'/>`;
      const [x, y] = pt(54 + rnd() * 4, a1 - 5 - rnd() * 4);
      b += `<circle cx='${x}' cy='${y}' r='.9' fill='${stone.dark}' opacity='.55'/>`;
    }
  }
  return b;
}
/** A gold hoop round the stones, inside and out. */
const hoops = () => {
  const hoop = (r, w) =>
    `<circle r='${r}' fill='none' stroke='${GOLD.ink}' stroke-width='${w + 1.4}'/><circle r='${r}' fill='none' stroke='${GOLD.dark}' stroke-width='${w}'/>` +
    `<path d='${arc(r, 190, 350)}' fill='none' stroke='${GOLD.mid}' stroke-width='${w}'/><path d='${arc(r, 215, 325)}' fill='none' stroke='${GOLD.light}' stroke-width='${f(w * 0.55)}'/>`;
  return hoop(50.8, 1.7);
};
/** Molten light over every other seam: two of these take turns. */
function seamGlow(odd) {
  let b = "";
  SEAMS.forEach((a, i) => {
    // The crown's seam lies under the topknot, the foot's under the mane.
    if (i % 2 !== odd || i === 0 || (a > 30 && a < 150)) return;
    const [x, y] = pt(56, a);
    b += glow(`g${i}`, x, y, 9, "#ff9a2e", 0.95);
    b += `<path d='${pathOf([pt(50.5, a), pt(61.5, a)], false)}' stroke='#fff2bd' stroke-width='1.5' stroke-linecap='round'/>`;
  });
  return b;
}

/** Wool on the crown, as Cragmuff wears it: a topknot of curled locks, the
    core gem set in it (a small portrait's stars cover the one at the foot). */
const topknot = (k = 1) =>
  fleece(
    [
      [-13, -61, 5.2],
      [13, -61, 5.2],
      [-7, -66, 6],
      [7, -66, 6],
      [0, -62, 6.6],
      [0, -70.5, 5.4],
      [-3, -76, 2.7],
    ].map(([x, y, s]) => [x * k, -58 + (y + 58) * k, s * k]),
    WOOL,
  ) +
  at(
    0,
    -61,
    0,
    `<path d='M0 -8L6.4 0L0 8L-6.4 0Z' fill='${AMBER.mid}' stroke='${AMBER.ink}' stroke-width='1.6' stroke-linejoin='round'/><path d='M0 -8L-6.4 0H-2Z' fill='${AMBER.light}'/><path d='M0 -8L6.4 0H2Z' fill='#ffc95c'/><path d='M6.4 0L0 8L2 0Z' fill='${AMBER.dark}'/>`,
  );
/** Wool along the ring's foot, thicker with `size`. */
function mane(from, to, size) {
  const spots = [];
  const n = Math.round((to - from) / 9);
  for (let i = 0; i <= n; i++) {
    const a = from + ((to - from) * i) / n;
    const [x, y] = pt(57.5 + (i % 2 ? 2.4 : -0.4), a);
    spots.push([x, y, size * (i % 2 ? 0.86 : 1)]);
  }
  return fleece(spots, WOOL);
}

/** A cluster of amber growing out of the ring at an angle. */
function amber(a, sizes) {
  const [x, y] = pt(57, a);
  return at(
    x,
    y,
    a + 90,
    sizes
      .map(([dx, len, w, turn]) => at(dx, 0, turn, crystal(AMBER, len, w)))
      .join(""),
  );
}
const SHOULDER = [
  [-7, 14, 3.4, -24],
  [7, 14, 3.4, 24],
  [0, 23, 4.8, 0],
];
/** Low on the sides there is less room before the frame's edge. */
const FOOT = [
  [-4.5, 8, 2.4, -22],
  [4.5, 8, 2.4, 22],
  [0, 11, 3, 0],
];
/** Tall ones between the topknot and the horns. */
const CROWN = [
  [-5.4, 13, 3.2, -14],
  [5, 14, 3.2, 12],
  [0, 21, 4.4, -2],
];

/** The right horn, wound round a point off the ring's shoulder. */
const ramHorn = (scale) =>
  at(
    51.5,
    -41,
    0,
    `<circle r='${f(9)}' fill='${HORN.ink}'/>` +
      horn(HORN, {
        from: 205,
        turns: 1.32,
        r0: 16.5,
        r1: 2.6,
        w0: 13,
        w1: 2.2,
      }),
    scale,
  );
/** Gold rings clasped round a horn, where it leaves the ring. */
function hornBands() {
  let b = "";
  for (const [a, r, w] of [
    [258, 14.8, 10.4],
    [318, 13, 9],
  ]) {
    const [p, q] = [pt(r - w / 2, a), pt(r + w / 2, a)];
    b += `<path d='${pathOf([p, q], false)}' stroke='${GOLD.ink}' stroke-width='5.4' stroke-linecap='butt'/><path d='${pathOf([p, q], false)}' stroke='${GOLD.mid}' stroke-width='3.4'/><path d='${pathOf([pt(r, a), q], false)}' stroke='${GOLD.light}' stroke-width='1.3' stroke-linecap='round'/>`;
  }
  return at(51.5, -41, 0, b);
}

/** A peak of the mountain on its foot at 0,0: a lit face, a shaded one. */
function peak(h, w, m = STONE_WARM) {
  const top = `${f(-w * 0.12)} ${-h}`;
  const ridge = `L${f(w * 0.14)} ${f(-h * 0.66)}L${f(-w * 0.06)} ${f(-h * 0.4)}L${f(w * 0.16)} 4`;
  return (
    `<path d='M${-w} 4L${f(-w * 0.7)} ${f(-h * 0.42)}L${f(-w * 0.44)} ${f(-h * 0.54)}L${top}L${f(w * 0.34)} ${f(-h * 0.7)}L${f(w * 0.62)} ${f(-h * 0.46)}L${w} 4Z' fill='${m.mid}' stroke='${m.ink}' stroke-width='1.6' stroke-linejoin='round'/>` +
    `<path d='M${top}L${f(w * 0.34)} ${f(-h * 0.7)}L${f(w * 0.62)} ${f(-h * 0.46)}L${w} 4H${f(w * 0.16)}L${f(-w * 0.06)} ${f(-h * 0.4)}L${f(w * 0.14)} ${f(-h * 0.66)}Z' fill='${m.dark}'/>` +
    `<path d='M${top}L${f(-w * 0.44)} ${f(-h * 0.54)}L${f(-w * 0.24)} ${f(-h * 0.6)}L${f(-w * 0.1)} ${f(-h * 0.5)}L${f(w * 0.14)} ${f(-h * 0.66)}Z' fill='${m.light}'/>` +
    `<path d='M${top}${ridge}' fill='none' stroke='${LAVA_HOT}' stroke-width='1' stroke-linejoin='round' stroke-linecap='round'/>`
  );
}
/** The mountain behind the crown, and its rocks beside the foot. */
const mountain = () =>
  both(at(35, -47, 16, peak(20, 11)) + at(19, -55, 5, peak(28, 14))) +
  both(rock(61, 27, 1.35) + rock(55, 38, 1.7) + rock(45, 48, 1.4));
/** A broken rock: a lit top, a shaded side, a hot crack. */
const rock = (x, y, s) =>
  at(
    x,
    y,
    0,
    `<path d='M-5 1L-3.6 -3.4L.6 -4.6L4.6 -2.4L5 1.4L1.4 4.8L-2.8 4Z' fill='${STONE_WARM.mid}' stroke='${INK}' stroke-width='1.2' stroke-linejoin='round'/><path d='M-3.6 -3.4L.6 -4.6L4.6 -2.4L.4 -1Z' fill='${STONE_WARM.light}'/><path d='M4.6 -2.4L5 1.4L1.4 4.8L.4 -1Z' fill='${STONE_WARM.dark}'/><path d='M-1.4 1.2l1.4 1' stroke='${LAVA_HOT}' stroke-width='1' stroke-linecap='round'/>`,
    s,
  );
/** Gold dust, off the ring's shoulders. */
function dust(seed, n) {
  const rnd = dice(seed);
  let b = "";
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1;
    const [x, y] = [side * (54 + rnd() * 13), 26 - rnd() * 44];
    const s = 0.9 + rnd() * 1.1;
    b += `<circle cx='${f(x)}' cy='${f(y)}' r='${f(s * 2)}' fill='#ffb02e' opacity='.3'/><circle cx='${f(x)}' cy='${f(y)}' r='${f(s)}' fill='#ffe9a0'/>`;
  }
  return b;
}
/** The crescent on Cragmuff's chest, as a gold crest in the wool. */
const crest = () =>
  at(
    0,
    -63,
    0,
    `<path d='M-9 -5A10 10 0 1 0 9 -5A9.6 9.6 0 0 1 -9 -5Z' fill='${GOLD.mid}' stroke='${GOLD.ink}' stroke-width='1.4' stroke-linejoin='round'/><path d='M-7.6 -1.5A8.6 8.6 0 0 0 7.6 -1.5' fill='none' stroke='${GOLD.light}' stroke-width='1.3' stroke-linecap='round'/>` +
      at(0, -5.4, 0, bead(AMBER, 3.4)),
  );

/** The core gem in its mount, under the portrait. */
function coreGem(mount) {
  return smallPicture(
    `<path d='M-13 3L-9 -6H9L13 3L9 12H-9Z' fill='${mount.mid}' stroke='${mount.ink}' stroke-width='1.3' stroke-linejoin='round'/>` +
      `<path d='M-13 3L-9 -6H9L13 3L8 0H-8Z' fill='${mount.light}'/><path d='M-9 12L-13 3L-8 5L-6 12ZM9 12L13 3L8 5L6 12Z' fill='${mount.dark}'/>` +
      `<path d='M0 -12L8.6 0L0 12.4L-8.6 0Z' fill='${AMBER.mid}' stroke='${AMBER.ink}' stroke-width='1.2' stroke-linejoin='round'/>` +
      `<path d='M0 -12L-8.6 0H-3Z' fill='${AMBER.light}'/><path d='M0 -12L8.6 0H3Z' fill='#ffc95c'/><path d='M8.6 0L0 12.4L3 0Z' fill='${AMBER.dark}'/><path d='M-8.6 0L0 12.4L-3 0Z' fill='#ee8a1c'/>` +
      `<path d='M-2.4 -6.4L-5 -2' stroke='#fff' stroke-width='1.3' stroke-linecap='round'/>`,
    "-14 -13.5 28 27.5",
  );
}

export const conqueror = {
  id: "conqueror",
  note: "Conqueror (Cragmuff, id grumblecrag): cut mountain stone with molten seams, then his wool, amber, horns, gold and mountain.",
  tier: ["#ff8a1f", "#ffe08a", "#8a7b69", "#ffb23a"],
  glow: "#ff8a1faa",
  disc: "radial-gradient(circle at 50% 40%, #3a3128, #15110e 85%)",
  pictures: {
    stone: picture(stones(STONE)),
    bound: picture(stones(STONE_WARM, GOLD) + hoops()),
    gilded: picture(
      stones(
        { light: "#ffe2a0", mid: "#c98527", dark: "#6e3a12", ink: INK },
        GOLD,
      ) + hoops(),
    ),
    topknot: picture(topknot()),
    amber: picture(both(amber(-42, SHOULDER))),
    "amber-foot": picture(both(amber(30, FOOT))),
    "amber-crown": picture(both(amber(-67, CROWN))),
    horns: picture(both(ramHorn(1))),
    "horn-bands": picture(both(hornBands())),
    mane: picture(mane(38, 142, 5.4)),
    mountain: picture(mountain()),
    crest: picture(crest()),
    "seams-a": picture(seamGlow(0)),
    "seams-b": picture(seamGlow(1)),
    boulders: picture(
      both(rock(63, 5, 1)) + rock(-40, -74, 0.8) + rock(41, -76, 0.7),
    ),
    dust: picture(dust(5, 12)),
    "amber-glow": picture(both(glow("s", ...pt(68, -42), 15, "#ffc04a", 0.75))),
  },
  ornaments: { gem: coreGem(STONE), "gem-gold": coreGem(GOLD) },
  ornamentPlace:
    "bottom: -13%; left: 50%; width: 24%; height: 24%; transform: translateX(-50%);",
  ornamentMove: "frame-pulse 2.6s ease-in-out infinite alternate",
  levels: [
    { still: ["stone"], ornament: "gem" },
    { still: ["topknot", "stone"], ornament: "gem" },
    {
      still: ["topknot", "stone", "amber"],
      ornament: "gem",
      parts: [{ art: "amber-glow", move: "breathe", rest: 0.6 }],
    },
    {
      still: ["topknot", "horns", "bound"],
      ornament: "gem-gold",
      parts: [
        { art: "seams-a", move: "breathe", rest: 0.5 },
        { art: "seams-b", move: "breathe", rest: 0.5 },
      ],
    },
    {
      still: [
        "topknot",
        "horn-bands",
        "horns",
        "mane",
        "bound",
        "amber-foot",
        "amber-crown",
      ],
      ornament: "gem-gold",
      parts: [
        { art: "seams-a", move: "breathe", rest: 0.5 },
        { art: "seams-b", move: "breathe", rest: 0.5 },
      ],
    },
    {
      still: [
        "crest",
        "topknot",
        "horn-bands",
        "horns",
        "mane",
        "gilded",
        "amber-foot",
        "mountain",
      ],
      ornament: "gem-gold",
      parts: [
        { art: "seams-a", move: "breathe", rest: 0.5 },
        { art: "boulders", move: "hover", behind: true },
        { art: "dust", move: "rise", rest: 0.8 },
      ],
    },
  ],
};
