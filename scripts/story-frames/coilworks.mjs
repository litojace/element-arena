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

/** The plait: the yellow wire over the blue and under again, tied in copper. */
export function coilworksCrest() {
  // Two strands swap sides; the one in front changes at each crossing.
  const x = (t, s) => s * 5.4 * Math.cos(t * Math.PI * 3);
  const y = (t) => 13 - t * 27;
  const strand = (s, from, to) => {
    const p = [];
    for (let i = 0; i <= 8; i++) {
      const t = from + ((to - from) * i) / 8;
      p.push([f(x(t, s)), f(y(t))]);
    }
    return `M${P(...p)}`;
  };
  const wire = (s, from, to) => {
    const [colour, lit] = s < 0 ? [C.yellow, C.yellowLit] : [C.blue, C.blueLit];
    const d = strand(s, from, to);
    return line(d, INK, 7) + line(d, colour, 4.6) + line(d, lit, 1.3);
  };
  let b = "";
  // Ends come in from each half of the ring, and part at the top as sparks.
  const lead = (s, colour, lit) => {
    const d = `M${s * 19} 18C${s * 13} 11 ${s * 9} 17 ${s * 5.4} 13`;
    return line(d, INK, 7) + line(d, colour, 4.6) + line(d, lit, 1.3);
  };
  b += lead(-1, C.yellow, C.yellowLit) + lead(1, C.blue, C.blueLit);
  for (let k = 0; k < 6; k++) {
    const [from, to] = [k / 6, (k + 1) / 6];
    const front = Math.floor((k + 1) / 2) % 2 ? 1 : -1;
    b += wire(-front, from, to) + wire(front, from, to);
  }
  // After three half-turns the yellow end is on the right: each ends in a bolt.
  const bolt = (s, colour) =>
    inked(
      `M${s * 3.4} -13L${s * 9} -16.4L${s * 8} -19L${s * 16} -25L${s * 12.4} -18.6L${s * 14} -16.4L${s * 6.6} -11Z`,
      colour,
      1.4,
    );
  b += bolt(1, C.yellow) + bolt(-1, C.blue);
  b +=
    inked("M-7.6 -14.6H7.6V-10H-7.6Z", C.copper, 1.4) +
    line("M-5.6 -13H5.4", C.copperLit, 1.1);
  return svg(b, "-30 -30 60 52");
}
