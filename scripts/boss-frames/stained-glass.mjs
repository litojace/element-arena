// Prismell's frame: Stained glass. A leaded rose window and its prism, then
// the snail itself, star by star: gold seams, beaded feelers, its opal
// shell, crystal spikes, and at five stars the rainbow its shell throws.
import {
  GOLD,
  arc,
  at,
  band,
  bead,
  both,
  crystal,
  f,
  glow,
  hoop,
  horn,
  lit,
  mix,
  on,
  originAt,
  pathOf,
  picture,
  polar,
  pt,
  tube,
} from "./kit.mjs";
import { pastPortrait } from "../frame-portrait.mjs";

const LEAD = "#2a2230";
const HUES = [
  "#ff5a7a",
  "#ff9a3c",
  "#ffd65b",
  "#6fdc84",
  "#45cbe6",
  "#5a8cff",
  "#a46bff",
  "#ff6fd0",
];
const PASTEL = ["#ffaed2", "#ffd79c", "#aef0c8", "#9cdcff", "#c4aeff"];
const OPAL = {
  light: "#ffffff",
  mid: "#e4d6ff",
  dark: "#8c9fe0",
  ink: "#3b2f6e",
};
const VIOLET = {
  light: "#f3d4ff",
  mid: "#b566f2",
  dark: "#6a27ad",
  ink: "#2f0f58",
};
const AQUA = {
  light: "#e6fdff",
  mid: "#7bd4f5",
  dark: "#3f7fd0",
  ink: "#1c2f6e",
};
const BODY = {
  light: "#fff3fb",
  mid: "#eeb9e2",
  dark: "#a869b4",
  ink: "#4a2560",
};

const N = 16;
/** How far out the pearl reaches: the window's petals stand clear of it. */
const PEARL_TO = 57.4;
/** One pane: its color deep below, bright above, a streak of light in it. */
function pane(ri, ro, a0, a1, hue, edge) {
  const c = (a0 + a1) / 2;
  const up = -Math.sin((c * Math.PI) / 180);
  const m = {
    light: mix(hue, "#ffffff", 0.55),
    mid: hue,
    dark: mix(hue, "#1b1038", 0.45),
  };
  const shape = [
    ...polar(() => ro, a0, a1, 2.5),
    ...polar(() => ri, a0, a1, 2.5).reverse(),
  ];
  return (
    `<path d='${pathOf(shape)}' fill='${lit(m, up * 0.45)}' stroke='${edge}' stroke-width='1.3' stroke-linejoin='round'/>` +
    `<path d='${arc((ri + ro) / 2 + 0.9, a0 + 4, c + 3)}' fill='none' stroke='#fff' stroke-width='1.2' stroke-linecap='round' opacity='${f(0.45 + 0.35 * Math.max(0, up))}'/>`
  );
}
/** The window's petals: a cusp of glass outside each pane. */
function petals(edge) {
  let b = "";
  for (let i = 0; i < N; i++) {
    const [a0, a1] = [(i * 360) / N, ((i + 1) * 360) / N];
    const hue = HUES[(i + 4) % 8];
    b += `<path d='M${pt(56.6, a0 + 1).join(" ")}Q${pt(64, a0 + 4).join(" ")} ${pt(66.4, (a0 + a1) / 2).join(" ")}Q${pt(64, a1 - 4).join(" ")} ${pt(56.6, a1 - 1).join(" ")}Z' fill='${hue}' stroke='${edge}' stroke-width='1.3' stroke-linejoin='round'/><path d='M${pt(60.6, a0 + 6).join(" ")}Q${pt(63, a0 + 7.4).join(" ")} ${pt(64.4, a0 + 10.4).join(" ")}' fill='none' stroke='#fff' stroke-width='1' stroke-linecap='round' opacity='.7'/>`;
  }
  return b;
}
/** The rose window: its petals, two rows of panes in seams of `edge`. */
function rose(edge) {
  let b = petals(edge);
  for (let i = 0; i < N; i++) {
    const a0 = (i * 360) / N;
    b += pane(49.6, 54.6, a0, a0 + 360 / N, HUES[i % 8], edge);
    b += pane(54.6, 60, a0 + 180 / N, a0 + 540 / N, HUES[(i + 2) % 8], edge);
  }
  return b;
}
const leadedWindow = () =>
  rose(LEAD) +
  `<circle r='49.8' fill='none' stroke='${LEAD}' stroke-width='1.8'/>`;
const goldWindow = () => rose(GOLD.dark) + hoop(50, 1.6, GOLD);
/** Gold points along the crown, a drop of glass in each. */
const goldPoints = () =>
  [-138, -114, -66, -42]
    .map((a) =>
      on(
        a,
        0,
        `<path d='M-6.6 2C-6 -4 -2.4 -5 -2.4 -9C-2.4 -12 -.8 -15 0 -18C.8 -15 2.4 -12 2.4 -9C2.4 -5 6 -4 6.6 2Z' fill='${GOLD.mid}' stroke='${GOLD.ink}' stroke-width='1.4' stroke-linejoin='round'/><path d='M-4.6 .6C-4 -3.4 -1.2 -5 -1.2 -9L0 -15' fill='none' stroke='${GOLD.light}' stroke-width='1.3' stroke-linecap='round'/>` +
          at(0, -1.6, 0, bead(VIOLET, 2.6)),
        59,
      ),
    )
    .join("");

/** The prism over the crown: three faces of clear glass. */
const prism = () =>
  at(
    0,
    -64,
    0,
    `<path d='M0 -18L15.6 8.6H-15.6Z' fill='#cfe6ff' stroke='${LEAD}' stroke-width='1.7' stroke-linejoin='round'/><path d='M0 -18L-15.6 8.6L-2 1Z' fill='#fff'/><path d='M0 -18L15.6 8.6L-2 1Z' fill='#a9c6ff'/><path d='M-15.6 8.6H15.6L-2 1Z' fill='#7c8fe0'/>` +
      ["#ff5a7a", "#ffd65b", "#6fdc84", "#a46bff"]
        .map(
          (c, i) =>
            `<path d='M${f(3 + i * 1.6)} ${f(-7 + i * 3.4)}L${f(6.4 + i * 2)} ${f(-3.6 + i * 3.4)}' stroke='${c}' stroke-width='2' stroke-linecap='round'/>`,
        )
        .join("") +
      `<path d='M-3 -9L-8.4 1' stroke='#fff' stroke-width='1.6' stroke-linecap='round'/>`,
  );

/** Two feelers out of the shoulders, a bead of purple glass on each. */
const feelers = () =>
  both(
    tube("M35 -42C42 -50 40 -60 47 -66C50 -69 54 -69 57 -67", BODY, 4.6) +
      at(58.6, -65, 0, bead(VIOLET, 7.6)),
  );

/** The opal ring: pale bands that lean like a shell's, never one color. */
function opalRing() {
  let b = band(PEARL_TO + 1.2, 48.8, `fill='${OPAL.ink}'`);
  const n = 40;
  for (let i = 0; i < n; i++) {
    const [a0, a1] = [(i * 360) / n, ((i + 1) * 360) / n];
    const up = -Math.sin((((a0 + a1) / 2) * Math.PI) / 180);
    const hue = PASTEL[i % 5];
    const m = {
      light: mix(hue, "#ffffff", 0.62),
      mid: mix(hue, "#ffffff", 0.2),
      dark: mix(hue, "#5a5cc4", 0.5),
    };
    const lean = 7;
    const side = (a) =>
      [0, 0.5, 1].map((t) =>
        pt(49.8 + (PEARL_TO - 49.8) * t, a + lean * t * t),
      );
    b += `<path d='${pathOf([...side(a0), ...side(a1 + 0.4).reverse()])}' fill='${lit(m, up * 0.8)}'/>`;
    if (i % 5 === 0)
      b += `<path d='${pathOf(side(a0), false)}' fill='none' stroke='${GOLD.mid}' stroke-width='1.5' stroke-linecap='round'/>`;
  }
  b += `<path d='${arc(55, 200, 250)}' fill='none' stroke='#fff' stroke-width='2.2' stroke-linecap='round' opacity='.95'/>`;
  return b + hoop(50, 1.7, GOLD) + hoop(PEARL_TO + 0.6, 1.2, GOLD);
}
/** The snail's shell on the crown: an opal spiral, two of its colors
    running along the coil, a gold seam's knot at its heart. */
const COIL = { from: 100, turns: 1.7, r0: 12.4, r1: 1.4, w0: 11, w1: 3 };
const alongCoil = (u, t0, t1, color) => {
  const points = [];
  for (let t = t0; t <= t1; t += 0.02) {
    const r = COIL.r1 + (COIL.r0 - COIL.r1) * Math.pow(1 - t, 0.85);
    const w = COIL.w1 + (COIL.w0 - COIL.w1) * Math.pow(1 - t, 0.9);
    points.push(pt(r + (u * w) / 2, COIL.from + COIL.turns * 360 * t));
  }
  return `<path d='${pathOf(points, false)}' fill='none' stroke='${color}' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' opacity='.9'/>`;
};
const shell = () =>
  at(
    0,
    -65,
    0,
    `<circle r='11' fill='${OPAL.ink}'/>` +
      horn(OPAL, { ...COIL, steps: 40 }) +
      alongCoil(0.5, 0.06, 0.62, "#ff9fcf") +
      alongCoil(0, 0.1, 0.6, "#8fe6ff") +
      at(-1, 0.6, 0, bead(GOLD, 3)),
    0.98,
  );
const shellShine = () => glow("s", -3, -69, 14.6, "#fff", 0.95);

/** Crystal spikes, up when Prismell is angry. */
const spikes = () =>
  both(
    [
      [-68, 6, 24, 4.6, AQUA],
      [-59, 14, 17, 3.8, VIOLET],
      [-32, 6, 13, 4.2, AQUA],
      [-22, -6, 11.4, 3.8, VIOLET],
      [-12, -14, 9.4, 3.4, AQUA],
    ]
      .map(([a, turn, len, w, m]) => on(a, turn, crystal(m, len, w), 57))
      .join(""),
  );

/** The rainbow over the crown, from shoulder to shoulder. */
function rainbow() {
  const bands = [
    "#ff4f6e",
    "#ff9a3c",
    "#ffe05c",
    "#63d97e",
    "#4aa8ff",
    "#a765ff",
  ];
  let b = `<path d='${arc(43, 178, 362)}' transform='translate(0 -28.4)' fill='none' stroke='${LEAD}' stroke-width='22.6'/>`;
  bands.forEach((c, i) => {
    b += `<path d='${arc(51.4 - i * 3.4, 178, 362)}' transform='translate(0 -28.4)' fill='none' stroke='${c}' stroke-width='3.7'/>`;
  });
  b += `<path d='${arc(52.2, 205, 262)}' transform='translate(0 -28.4)' fill='none' stroke='#fff' stroke-width='1.3' stroke-linecap='round' opacity='.8'/>`;
  return b;
}
const FEELERS = {
  art: "feelers",
  move: "wave",
  behind: true,
  origin: originAt(0, -30),
};
const SHINE = { art: "shell-shine", move: "breathe", rest: 0.3 };
/** From three stars: pearl inside the window's petals, so the
    glass stays and the shell only adds. */
const PEARL = ["opal", "points", "petals"];
const PRISM = { art: "prism", move: "hover" };

export const stainedGlass = {
  id: "stained-glass",
  note: "Stained glass (Prismell, id prismatail): a leaded rose window and its prism, then gold seams, beaded feelers, the opal shell, crystal spikes and the rainbow.",
  tier: ["#ff5a7a", "#ffd65b", "#4fd0e6", "#a46bff"],
  glow: "#ffd65b99",
  disc: "conic-gradient(from 20deg, #3a1630, #3a2a12, #123a24, #10283e, #2a1640, #3a1630)",
  pictures: {
    window: picture(leadedWindow()),
    prism: picture(prism()),
    "gold-window": picture(goldWindow()),
    points: picture(goldPoints()),
    feelers: picture(feelers()),
    opal: picture(opalRing()),
    petals: picture(petals(GOLD.dark)),
    shell: picture(shell()),
    "shell-shine": picture(shellShine()),
    spikes: picture(spikes()),
    rainbow: picture(pastPortrait("rainbow", rainbow())),
  },
  levels: [
    { still: ["window"], parts: [PRISM] },
    { still: ["gold-window", "points"], parts: [PRISM] },
    { still: ["gold-window", "points"], parts: [PRISM, FEELERS] },
    { still: ["shell", ...PEARL], parts: [FEELERS, SHINE] },
    {
      still: ["shell", "opal", "spikes", "points", "petals"],
      parts: [FEELERS, SHINE],
    },
    {
      still: ["shell", "opal", "spikes", "points", "petals"],
      parts: [
        { art: "rainbow", move: "breathe", behind: true, rest: 0.94 },
        FEELERS,
        SHINE,
      ],
    },
  ],
};
