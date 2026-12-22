// The Besties frame's pictures (wins with a friend on 7 different days:
// docs/party-wins.md), in two directions for the owner to choose from.
//
//  A "bracelet": a woven friendship bracelet, teal and coral stripes in V's,
//    gold beads on it, and two charms cheek to cheek on top: a little bear
//    and a little cat.
//  B "twin stars": a night band wound with a ribbon, small studs between its
//    turns, and two stars leaning on each other, tied with one bow.
//
// scripts/frame-art.mjs writes the chosen one to
// frames/collection-besties-*.svg. Still, like every frame. Frame art:
// viewBox -70 -70 140 140, the portrait disc is r = 50.

/** The two friends' colors, and what holds them together. */
export const BESTIES = {
  teal: "#5eead4",
  tealDeep: "#1f9c8b",
  coral: "#ff8fa8",
  coralDeep: "#d14c6d",
  cream: "#fff4dc",
  creamDeep: "#e0c79a",
  gold: "#ffd65b",
  goldDeep: "#c98a1e",
  sky: "#8fd3ff",
  skyDeep: "#3f8fd0",
  night: "#2f3b73",
  nightLit: "#5263b0",
};
const INK = "#0d0d0f";
const R = (d) => (d * Math.PI) / 180;
const f = (n) => +n.toFixed(2);
const pt = (r, a) => [f(Math.cos(R(a)) * r), f(Math.sin(R(a)) * r)];
const at = (r, a) => pt(r, a).join(" ");
const svg = (body, vb = "-70 -70 140 140") =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}'>${body}</svg>`;
const CREST_BOX = "-30 -30 60 52";

/** The band every frame shares: a hard shadow, then ink. */
const band = (width) =>
  `<circle cx='1.6' cy='2.2' r='55' fill='none' stroke='${INK}' stroke-width='${width}' opacity='.55'/>` +
  `<circle r='55' fill='none' stroke='${INK}' stroke-width='${width}'/>`;

/** A polished bead on the band: its shade, a lit side and a glint. */
function bead(r, a, size, c, deep) {
  const [x, y] = pt(r, a);
  return (
    `<circle cx='${x}' cy='${y}' r='${size}' fill='${deep}' stroke='${INK}' stroke-width='1.3'/>` +
    `<circle cx='${f(x - size * 0.12)}' cy='${f(y - size * 0.16)}' r='${f(size * 0.74)}' fill='${c}'/>` +
    `<circle cx='${f(x - size * 0.34)}' cy='${f(y - size * 0.4)}' r='${f(size * 0.22)}' fill='#fff'/>`
  );
}

// ------------------------------------------------------------ A: bracelet

/**
 * One woven stitch: a slanted lozenge from the band's middle to its edge.
 * The outer and inner rows lean the same way along the ring, so each pair
 * makes a V, as the threads of a friendship bracelet do.
 */
function stitch(a, step, outer, fill, lit) {
  const mid = 55,
    edge = outer ? 61 : 49,
    lean = step * 0.95;
  const p = [
    at(mid, a),
    at(edge, a + lean),
    at(edge, a + lean + step),
    at(mid, a + step),
  ];
  const sheen = (k) => at(mid + (edge - mid) * k, a + lean * k + step * 0.32);
  return (
    `<path d='M${p[0]}L${p[1]}L${p[2]}L${p[3]}Z' fill='${fill}' stroke='${INK}' stroke-width='.8' stroke-linejoin='round'/>` +
    `<path d='M${sheen(0.22)}L${sheen(0.8)}' stroke='${lit}' stroke-width='1' stroke-linecap='round' opacity='.75'/>`
  );
}

export function braceletRing(c = BESTIES) {
  const threads = [
    [c.teal, "#d6fff6"],
    [c.tealDeep, c.teal],
    [c.cream, "#fff"],
    [c.coral, "#ffe0e7"],
    [c.coralDeep, c.coral],
    [c.cream, "#fff"],
  ];
  const n = 48,
    step = 360 / n;
  let b = band(14);
  for (let i = 0; i < n; i++) {
    const [fill, lit] = threads[i % threads.length];
    b += stitch(i * step, step, true, fill, lit);
    b += stitch(i * step, step, false, fill, lit);
  }
  // Gold beads threaded on: one at the foot between two pearls, one each side.
  for (const a of [0, 90, 180]) {
    b += bead(55, a - 9, 3.6, c.cream, c.creamDeep);
    b += bead(55, a + 9, 3.6, c.cream, c.creamDeep);
    b += bead(55, a, 6, c.gold, c.goldDeep);
  }
  return svg(b);
}

/** A charm's face: two eyes, a smile and warm cheeks. */
const face = (x, y, cheek) =>
  `<g transform='translate(${x} ${y})'>` +
  `<ellipse cx='-3.6' cy='-.4' rx='1.35' ry='1.8' fill='${INK}'/><ellipse cx='3.6' cy='-.4' rx='1.35' ry='1.8' fill='${INK}'/>` +
  `<circle cx='-3.2' cy='-1.1' r='.5' fill='#fff'/><circle cx='4' cy='-1.1' r='.5' fill='#fff'/>` +
  `<path d='M-1.9 1.7Q0 3.7 1.9 1.7' fill='none' stroke='${INK}' stroke-width='1.1' stroke-linecap='round'/>` +
  `<ellipse cx='-6' cy='2.1' rx='1.5' ry='1' fill='${cheek}'/><ellipse cx='6' cy='2.1' rx='1.5' ry='1' fill='${cheek}'/></g>`;

/** A round charm with its ears behind it, leaning by `turn`. */
const charm = (x, turn, ears, fill, deep, cheek) =>
  `<g transform='translate(${x} -3) rotate(${turn})'>${ears}` +
  `<circle r='11' fill='${deep}' stroke='${INK}' stroke-width='1.8'/>` +
  `<circle cx='-.6' cy='-.9' r='9.2' fill='${fill}'/>` +
  `<path d='M-7 -4.6Q-4.8 -8 -1 -8.4' fill='none' stroke='#fff' stroke-width='1.7' stroke-linecap='round' opacity='.85'/>` +
  `${face(0, 1, cheek)}</g>`;

export function braceletCrest(c = BESTIES) {
  const bearEars = [-7.6, 7.6]
    .map(
      (x) =>
        `<circle cx='${x}' cy='-8.6' r='4.4' fill='${c.tealDeep}' stroke='${INK}' stroke-width='1.8'/><circle cx='${x}' cy='-8.8' r='2' fill='${c.cream}'/>`,
    )
    .join("");
  const catEars = [-1, 1]
    .map(
      (s) =>
        `<path d='M${s * 10} -4L${s * 9.4} -15.4L${s * 1.6} -10Z' fill='${c.coralDeep}' stroke='${INK}' stroke-width='1.8' stroke-linejoin='round'/><path d='M${s * 8.2} -8.4L${s * 8} -12.4L${s * 5} -10Z' fill='${c.cream}'/>`,
    )
    .join("");
  // The cord they hang on: a loop over the band and a small knot between.
  let b = `<path d='M-24 9Q-12 14 0 12Q12 14 24 9' fill='none' stroke='${INK}' stroke-width='6.4' stroke-linecap='round'/><path d='M-24 9Q-12 14 0 12Q12 14 24 9' fill='none' stroke='${c.cream}' stroke-width='3' stroke-linecap='round'/>`;
  b += charm(-10.4, 7, bearEars, c.teal, c.tealDeep, "#ff8fa8");
  b += charm(10.4, -7, catEars, c.coral, c.coralDeep, "#e2446a");
  b += `<circle cy='11.6' r='4.6' fill='${c.goldDeep}' stroke='${INK}' stroke-width='1.6'/><circle cx='-.5' cy='11' r='3.2' fill='${c.gold}'/><circle cx='-1.5' cy='9.9' r='.9' fill='#fff'/>`;
  return svg(b, CREST_BOX);
}

// ---------------------------------------------------------- B: twin stars

/** A plump star: its five points rounded, r the tip. */
function star(r, inner = 0.56) {
  const p = Array.from({ length: 10 }, (_, i) =>
    pt(i % 2 ? r * inner : r, -90 + i * 36),
  );
  const mid = (a, b, k) => [
    f(a[0] + (b[0] - a[0]) * k),
    f(a[1] + (b[1] - a[1]) * k),
  ];
  let d = "";
  for (let i = 0; i < 10; i += 2) {
    const tip = p[i],
      before = p[(i + 9) % 10],
      after = p[i + 1];
    d += `${i ? "L" : "M"}${mid(tip, before, 0.34).join(" ")}Q${tip.join(" ")} ${mid(tip, after, 0.34).join(" ")}L${after.join(" ")}`;
  }
  return d + "Z";
}

export function twinStarsRing(c = BESTIES) {
  let b =
    band(12.6) +
    `<circle r='55' fill='none' stroke='${c.night}' stroke-width='9.6'/>` +
    `<circle r='58.4' fill='none' stroke='${c.nightLit}' stroke-width='1.3' opacity='.9'/>`;
  // One ribbon wound round the band, coral outside and its shade folding under.
  const turns = 12,
    step = 360 / turns;
  for (let i = 0; i < turns; i++) {
    const a = i * step + 6,
      w = 9.5,
      lean = 7;
    b +=
      `<path d='M${at(48.4, a)}L${at(61.6, a + lean)}A61.6 61.6 0 0 1 ${at(61.6, a + lean + w)}L${at(48.4, a + w)}A48.4 48.4 0 0 0 ${at(48.4, a)}Z' fill='${c.coral}' stroke='${INK}' stroke-width='1.1' stroke-linejoin='round'/>` +
      `<path d='M${at(49.6, a + w * 0.75)}L${at(60.4, a + lean + w * 0.75)}' stroke='${c.coralDeep}' stroke-width='1.8'/>` +
      `<path d='M${at(50, a + w * 0.28)}L${at(60, a + lean + w * 0.28)}' stroke='#ffe0e7' stroke-width='1.1' stroke-linecap='round'/>`;
    // A stud in the night between two turns, gold and sky in turn.
    const [x, y] = pt(55, a + lean / 2 + w / 2 + step / 2);
    b += `<path transform='translate(${x} ${y}) rotate(${f(a + step / 2 + 98)})' d='${star(3.9)}' fill='${i % 2 ? c.gold : c.sky}' stroke='${INK}' stroke-width='.8' stroke-linejoin='round'/>`;
  }
  return svg(b);
}

export function twinStarsCrest(c = BESTIES) {
  const one = (x, turn, fill, deep, cheek) =>
    `<g transform='translate(${x} -5) rotate(${turn})'>` +
    `<path d='${star(16)}' fill='${deep}' stroke='${INK}' stroke-width='1.9' stroke-linejoin='round'/>` +
    `<path transform='translate(-.5 -.9)' d='${star(13)}' fill='${fill}'/>` +
    `<path d='M-2.6 -9.4L-1 -12' stroke='#fff' stroke-width='1.6' stroke-linecap='round'/>` +
    `${face(0, 0.6, cheek)}</g>`;
  let b =
    one(-11.6, -10, c.sky, c.skyDeep, "#ff8fa8") +
    one(11.6, 10, c.gold, c.goldDeep, "#ff8f6b");
  // The bow that ties them: two loops, two tails, a knot.
  for (const s of [-1, 1])
    b +=
      `<path d='M${s} 12L${s * 9} 20.6L${s * 4.4} 20.4L${s * 2} 14Z' fill='${c.coralDeep}' stroke='${INK}' stroke-width='1.3' stroke-linejoin='round'/>` +
      `<path d='M0 11.4Q${s * 5} 4.4 ${s * 12} 6.6Q${s * 14} 11.6 ${s * 12} 15.6Q${s * 5} 17.6 0 11.4Z' fill='${c.coral}' stroke='${INK}' stroke-width='1.5' stroke-linejoin='round'/>` +
      `<path d='M${s * 4} 11.2L${s * 9} 9.8' stroke='#ffe0e7' stroke-width='1.2' stroke-linecap='round'/>`;
  b += `<rect x='-3.1' y='8.2' width='6.2' height='6.8' rx='2.4' fill='${c.coral}' stroke='${INK}' stroke-width='1.5'/>`;
  return svg(b, CREST_BOX);
}
