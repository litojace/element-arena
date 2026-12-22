// The Coilworks frame (chapter 7, the Storm Twins': docs/story/chapter-7.md):
// copper wire wound round riveted steel, the left half carrying Fizz's
// yellow charge and the right half Crackle's blue, the two meeting on top in
// a small plait.
import {
  INK,
  P,
  arc,
  arcBlock,
  bandBase,
  f,
  inked,
  line,
  pt,
  svg,
} from "./kit.mjs";

/** Steel, copper, and the two charges (yellow is storm-twins.color). */
const C = {
  steel: "#8e9ab0",
  steelDeep: "#566078",
  steelLit: "#d5ddea",
  copper: "#d98146",
  copperDeep: "#8a431f",
  copperLit: "#ffc896",
  yellow: "#ffd65b",
  yellowLit: "#fff6cf",
  blue: "#5cc4ff",
  blueLit: "#dff6ff",
};

/** A steel plate of the band with a rivet at each end. */
function plate(a0, a1) {
  let b = inked(arcBlock(a0 + 0.6, a1 - 0.6, 50.8, 59.2), C.steel);
  b += line(arc(a0 + 2.4, a1 - 2.4, 57.6), C.steelLit, 1.2);
  b += line(arc(a0 + 2.4, a1 - 2.4, 51.9), C.steelDeep, 1.2);
  for (const a of [a0 + 4, a1 - 4]) {
    const [x, y] = pt(54.8, a);
    b += `<circle cx='${x}' cy='${y}' r='1.5' fill='${C.steelLit}' stroke='${INK}' stroke-width='.8'/>`;
  }
  return b;
}

/** A coil: turns of copper wound round the band, side by side. */
function coil(mid, turns) {
  const step = 3.5;
  const from = mid - ((turns - 1) * step) / 2;
  const turn = (i) => {
    const a = from + i * step;
    return `M${P(pt(49.7, a - 1.3))}L${P(pt(61.4, a + 1.3))}`;
  };
  let b = "";
  for (let i = 0; i < turns; i++) b += line(turn(i), INK, 4.8);
  for (let i = 0; i < turns; i++) {
    const a = from + i * step;
    b += line(turn(i), C.copperDeep, 2.9);
    b += line(turn(i), C.copper, 2);
    b += line(
      `M${P(pt(56.6, a + 0.2))}L${P(pt(59.8, a + 1))}`,
      C.copperLit,
      1.1,
    );
  }
  return b;
}

/** A charge jumping along the band between two coils. */
function spark(a0, a1, colour, lit) {
  const n = 4;
  const pts = Array.from({ length: n + 1 }, (_, i) =>
    pt(i === 0 || i === n ? 56 : i % 2 ? 60.8 : 53, a0 + ((a1 - a0) * i) / n),
  );
  const d = `M${P(...pts)}`;
  return line(d, INK, 4.2) + line(d, colour, 2.4) + line(d, lit, 0.9);
}

export function coilworksRing() {
  let b = bandBase(C.steelDeep);
  for (let a = -90; a < 270; a += 30) b += plate(a, a + 30);
  for (const s of [-1, 1]) {
    // Angles measured from the top, down each side.
    const at = (deg) => -90 + s * deg;
    const [colour, lit] = s < 0 ? [C.yellow, C.yellowLit] : [C.blue, C.blueLit];
    b += line(
      arc(Math.min(at(6), at(172)), Math.max(at(6), at(172)), 60.6),
      INK,
      2.8,
    );
    b += line(
      arc(Math.min(at(6), at(172)), Math.max(at(6), at(172)), 60.6),
      colour,
      1.3,
    );
    b +=
      spark(at(58), at(82), colour, lit) + spark(at(118), at(142), colour, lit);
    for (const [deg, turns] of [
      [42, 6],
      [100, 7],
      [158, 6],
    ])
      b += coil(at(deg), turns);
  }
  return svg(b);
}

/**
 * The plait: the yellow wire over the blue, then under it, tied in copper,
 * each end flying off as a bolt.
 */
export function coilworksCrest() {
  const CROSSINGS = 2;
  const FOOT = 13;
  const TIE = -9;
  const wireOf = (s) => (s < 0 ? [C.yellow, C.yellowLit] : [C.blue, C.blueLit]);
  const draw = (d, s, ink = 8.4) => {
    const [colour, lit] = wireOf(s);
    return line(d, INK, ink) + line(d, colour, 5.8) + line(d, lit, 1.6);
  };
  /** Where strand `s` is at `t` (0 the foot, 1 the tie). */
  const at = (t, s) => [
    f(s * 5.6 * Math.cos(t * Math.PI * CROSSINGS)),
    f(FOOT + (TIE - FOOT) * t),
  ];
  const strand = (s, from, to) =>
    `M${P(...Array.from({ length: 9 }, (_, i) => at(from + ((to - from) * i) / 8, s)))}`;
  // The feet, from each half of the ring.
  // Dark behind the plait, so its gaps are clean.
  let b = `<path d='M-8 -8H8L8.4 12H-8.4Z' fill='${INK}'/>`;
  for (const s of [-1, 1])
    b += draw(`M${s * 20} 18C${s * 14} 11 ${s * 10} 18 ${s * 5.6} ${FOOT}`, s);
  // One crossing at a time: the strand in front is drawn second.
  for (let k = 0; k < CROSSINGS; k++) {
    const [from, to] = [k / CROSSINGS, (k + 1) / CROSSINGS];
    const front = k % 2 ? 1 : -1;
    b +=
      draw(strand(-front, from, to), -front) +
      draw(strand(front, from, to), front, 10);
  }
  for (const s of [-1, 1])
    b += inked(
      `M${s * 1} -11L${s * 9} -17L${s * 6.6} -20L${s * 18} -28L${s * 14} -20.4L${s * 17} -17.6L${s * 7} -9Z`,
      wireOf(s)[0],
      1.6,
    );
  b += inked("M-9.4 -12.4H9.4V-5.4H-9.4Z", C.copper, 1.6);
  b += line("M-7 -10.6H6.6", C.copperLit, 1.3);
  return svg(b, "-30 -30 60 52");
}
