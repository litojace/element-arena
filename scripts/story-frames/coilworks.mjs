// The Coilworks frame (chapter 7, the Storm Twins': docs/story/chapter-7.md):
// a loop of track with the town's red tram riding round it, and a street
// lamp each side, one in each twin's color. No copper coil: that is the
// Twins' raid frame.
import {
  INK,
  P,
  arc,
  bandBase,
  bandShade,
  clipped,
  f,
  inked,
  line,
  placed,
  pt,
  svg,
} from "./kit.mjs";

/** Track, tram, lamps (Fizz's yellow is storm-twins.color). */
const C = {
  ballast: "#7d7694",
  sleeper: "#b87a4c",
  sleeperDeep: "#74452a",
  sleeperLit: "#e8b884",
  rail: "#c6cfe2",
  iron: "#58607a",
  ironLit: "#9aa4bd",
  wheel: "#3b3b52",
  red: "#d8453d",
  redDeep: "#8f2430",
  cream: "#ffeecb",
  creamLit: "#fff6dd",
  roof: "#6f7f9d",
  roofLit: "#b9c6de",
  window: "#ffc75a",
  windowLit: "#fff2b8",
  hazard: "#ffcf4a",
  hazardLit: "#fff3c0",
  hazardInk: "#2b2438",
  blue: "#5cc4ff",
  blueLit: "#dff6ff",
  yellow: "#ffd65b",
  yellowLit: "#fff6cf",
};
/** The rails: their middles, and the top of the outer one, which wheels touch. */
const RAILS = [53, 58.4];
const RAIL_TOP = RAILS[1] + 0.75;

function sleepers() {
  const COUNT = 24;
  let b = "";
  for (let i = 0; i < COUNT; i++) {
    const a = (i * 360) / COUNT - 82.5;
    const wood = `M${P(pt(50.8, a - 3.2), pt(63.4, a - 3), pt(63.4, a + 3), pt(50.8, a + 3.2))}Z`;
    b +=
      inked(wood, C.sleeper, 1.2) +
      `<path d='M${P(pt(51.4, a + 0.8), pt(62.8, a + 0.8), pt(62.8, a + 2.4), pt(51.4, a + 2.6))}Z' fill='${C.sleeperDeep}' opacity='.7'/>` +
      line(`M${P(pt(52, a - 1.8))}L${P(pt(62.2, a - 1.7))}`, C.sleeperLit, 0.8);
  }
  return b;
}

const rail = (r) =>
  `<circle r='${r}' fill='none' stroke='${INK}' stroke-width='3'/>` +
  `<circle r='${r}' fill='none' stroke='${C.rail}' stroke-width='1.5'/>` +
  line(arc(180, 300, r + 0.4), "#fff", 0.8);

/** A street lamp leaning out over the track; `side` -1 left, 1 right. */
function lamp(side, colour, lit) {
  const [x, y] = [side * 56.6, -52.4];
  const post = `M${side * 43} -36L${side * 46.6} -53Q${side * 48.4} -63 ${side * 55.6} -60.4`;
  const glow = `glow${side < 0 ? "Left" : "Right"}`;
  return (
    line(post, INK, 5) +
    line(post, C.iron, 2.6) +
    line(post, C.ironLit, 0.8) +
    `<defs><radialGradient id='${glow}'><stop offset='.4' stop-color='${colour}' stop-opacity='.8'/><stop offset='1' stop-color='${colour}' stop-opacity='0'/></radialGradient></defs>` +
    `<circle cx='${x}' cy='${y}' r='10.4' fill='url(#${glow})'/>` +
    `<circle cx='${x}' cy='${y}' r='5.2' fill='${colour}' stroke='${INK}' stroke-width='1.4'/>` +
    `<circle cx='${f(x - 1.4)}' cy='${f(y + 0.4)}' r='1.8' fill='${lit}'/>` +
    inked(
      `M${f(x - 6.2)} ${f(y - 2.4)}Q${x} ${f(y - 11.6)} ${f(x + 6.2)} ${f(y - 2.4)}Z`,
      C.iron,
      1.3,
    ) +
    line(
      `M${f(x - 3.4)} ${f(y - 4.6)}Q${f(x - 2)} ${f(y - 6.4)} ${x} ${f(y - 6.6)}`,
      C.ironLit,
      0.9,
    )
  );
}

/** The striped buffer at the foot of the loop. */
function buffer() {
  const box = "M-11.3 -5.9H11.3V5.9H-11.3Z";
  return (
    inked("M-12 -6.6H12V6.6H-12Z", C.hazard, 1.5) +
    clipped(
      "buffer",
      box,
      [-14, -6, 2, 10]
        .map(
          (x) =>
            `<path d='M${x} 7L${x + 8} -7H${x + 12}L${x + 4} 7Z' fill='${C.hazardInk}'/>`,
        )
        .join("") + `<path d='M-12 3H12V7H-12Z' fill='#000' opacity='.25'/>`,
    ) +
    line("M-10 -5H10", C.hazardLit, 1)
  );
}

export function coilworksRing() {
  return svg(
    lamp(-1, C.blue, C.blueLit) +
      lamp(1, C.yellow, C.yellowLit) +
      bandBase(C.ballast) +
      sleepers() +
      RAILS.map(rail).join("") +
      bandShade(0.42) +
      placed(0, 56, buffer()),
  );
}

/** A wheel `x` along the tram, standing on the outer rail. */
function wheel(x) {
  const r = 3;
  const y = f(-Math.sqrt((RAIL_TOP + r) ** 2 - x ** 2));
  return (
    `<circle cx='${x}' cy='${y}' r='${r}' fill='${C.wheel}' stroke='${INK}' stroke-width='1.2'/>` +
    `<circle cx='${x}' cy='${y}' r='1.1' fill='${C.rail}'/>`
  );
}

/** The tram: its pole up to the wire, lit windows, red below, cream above. */
export function coilworksCrest() {
  const body = "M-24 -73H24V-64.2Q24 -62.2 22 -62.2H-22Q-24 -62.2 -24 -64.2Z";
  const pole = "M4 -76L17.4 -78.4";
  let b =
    line(pole, INK, 3) +
    line(pole, C.rail, 1.3) +
    `<circle cx='17.8' cy='-78.2' r='1.3' fill='${C.yellow}' stroke='${INK}' stroke-width='.8'/>`;
  // The frame under the floor, that carries the wheels.
  b += inked("M-20 -64H20L18.6 -60.6H-18.6Z", C.wheel, 1.2);
  b += [-16.4, -9.4, 9.4, 16.4].map(wheel).join("");
  b +=
    inked(body, C.cream, 1.5) +
    clipped(
      "tram",
      body,
      `<path d='M-24 -67.4H24V-62H-24Z' fill='${C.red}'/>` +
        `<path d='M-24 -64.4H24V-62H-24Z' fill='${C.redDeep}'/>` +
        `<path d='M18 -73H24V-62H18Z' fill='#3a1230' opacity='.22'/>`,
    ) +
    line("M-23 -67.4H23", C.creamLit, 0.9);
  for (const x of [-20.4, -9.8, -4, 1.8, 14])
    b +=
      inked(`M${x} -71.8H${f(x + 4.4)}V-68H${x}Z`, C.window, 1) +
      line(`M${f(x + 0.9)} -70.9V-69.2`, C.windowLit, 1);
  for (const x of [-15, 7.6])
    b +=
      inked(`M${x} -72H${f(x + 4.6)}V-62.6H${x}Z`, C.redDeep, 1.1) +
      `<path d='M${f(x + 0.9)} -71H${f(x + 2)}V-65.4H${f(x + 0.9)}ZM${f(x + 2.7)} -71H${f(x + 3.8)}V-65.4H${f(x + 2.7)}Z' fill='${C.window}'/>`;
  b +=
    inked("M-26 -72.2Q-25 -76.8 -18 -76.8H18Q25 -76.8 26 -72.2Z", C.roof, 1.5) +
    line("M-21 -75.2H12", C.roofLit, 1.3);
  for (const x of [-22, 22])
    b += `<circle cx='${x}' cy='-65.2' r='1.8' fill='${C.windowLit}' stroke='${INK}' stroke-width='.9'/>`;
  return svg(b, "-28 -80 56 30");
}
