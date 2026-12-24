// The Pearlwater frame (chapter 2, Tidelotl's: docs/story/chapter-2.md):
// wet reef stone with the sea lapping at its foot, three pearls in their
// shells, and one small brass tea bell on top (Captain Barnacle's, which
// calls the tide).
import { INK, P, arc, bandBase, f, inked, line, pt, svg } from "./kit.mjs";

/** Reef in Tidelotl's colour (RAID_BOSSES.tidewyrm.color), sea, pearl, brass. */
const C = {
  reef: ["#3fa39b", "#58beb3", "#348a87"],
  reefDeep: "#1d5a63",
  wet: "#c8fff4",
  sea: "#4fd6c8",
  foam: "#f2fffb",
  shell: "#ff9fa6",
  shellLit: "#ffd6cf",
  pearl: "#fff6fb",
  pearlShade: "#c5b3df",
  brass: "#e0a63c",
  brassDeep: "#94611c",
  brassLit: "#fff0b8",
};

/** One faceted rock: a lit face, a shaded one, a wet glint on its rim. */
function rock(a0, a1, out, fill) {
  const g = 0.7;
  const mid = a0 + (a1 - a0) * 0.45;
  const [p0, p1] = [pt(50.9, a0 + g), pt(50.9, a1 - g)];
  const [q0, q1] = [pt(out - 1.4, a0 + g), pt(out - 1, a1 - g)];
  const top = pt(out, mid);
  const heart = pt(55, mid + (a1 - a0) * 0.1);
  return (
    inked(`M${P(p0, q0, top, q1, p1)}Z`, fill) +
    `<path d='M${P(heart, q1, p1)}Z' fill='${C.reefDeep}' opacity='.5'/>` +
    `<path d='M${P(heart, p1, p0)}Z' fill='${C.reefDeep}' opacity='.28'/>` +
    line(
      `M${P(pt(out - 2.2, a0 + g + 1.4))}L${P(pt(out - 1.3, mid))}`,
      C.wet,
      1.2,
      "opacity='.9'",
    )
  );
}

/** A pearl in a half shell that opens outward at angle `a`. */
function pearl(a) {
  const [x, y] = pt(56.5, a);
  let fan = "";
  for (let i = -2; i <= 2; i++) {
    const [tx, ty] = pt(9.4, -90 + i * 33);
    fan += `<circle cx='${f(tx * 0.82)}' cy='${f(ty * 0.82)}' r='3.5' fill='#' />`;
  }
  const ink = fan.replace(/r='3.5' fill='#'/g, `r='4.6' fill='${INK}'`);
  const lit = fan.replace(/fill='#'/g, `fill='${C.shell}'`);
  let ribs = "";
  for (let i = -2; i <= 2; i++)
    ribs += line(`M0 0L${P(pt(9.4, -90 + i * 33))}`, C.shellLit, 0.9);
  return (
    `<g transform='translate(${x} ${y}) rotate(${a + 90})'>` +
    ink +
    `<circle r='6.6' fill='${INK}'/>` +
    lit +
    `<circle r='5.5' fill='${C.shell}'/>` +
    ribs +
    `</g>` +
    `<circle cx='${x}' cy='${y}' r='5.4' fill='${C.pearl}' stroke='${INK}' stroke-width='1.1'/>` +
    `<path d='M${f(x + 4.4)} ${f(y - 1.4)}A4.7 4.7 0 0 1 ${f(x - 3.4)} ${f(y + 3.2)}A6.4 6.4 0 0 0 ${f(x + 4.4)} ${f(y - 1.4)}Z' fill='${C.pearlShade}'/>` +
    `<circle cx='${f(x - 1.7)}' cy='${f(y - 1.9)}' r='1.5' fill='#fff'/>`
  );
}

/** The sea up over the foot of the ring, with a line of foam. */
function sea() {
  const top = [];
  for (let a = 28; a <= 152; a += 2)
    top.push(pt(55.2 + 1.7 * Math.sin(((a - 28) / 124) * Math.PI * 9), a));
  const foot = [];
  for (let a = 150; a >= 30; a -= 3) foot.push(pt(61.2, a));
  return (
    inked(`M${P(...top, ...foot)}Z`, C.sea) +
    line(`M${P(...top)}`, C.foam, 1.7) +
    line(arc(44, 66, 59), C.foam, 0.9, "opacity='.7'") +
    line(arc(108, 128, 59), C.foam, 0.9, "opacity='.7'")
  );
}

export function pearlwaterRing() {
  let b = bandBase(C.reefDeep);
  const cuts = [-80, -58, -40, -17, 4, 24, 156, 177, 197, 220, 239, 262, 280];
  for (let i = 0; i < cuts.length - 1; i++)
    if (cuts[i] !== 24)
      b += rock(cuts[i], cuts[i + 1], 60.4 + (i % 3) * 0.9, C.reef[i % 3]);
  b += sea();
  for (const a of [90, 208, 332]) b += pearl(a);
  return svg(b);
}

/** The brass tea bell on a rock, two blades of kelp beside it. */
export function pearlwaterCrest() {
  const kelp = (s) =>
    inked(
      `M${s * 9} 15C${s * 17} 11 ${s * 14} 5 ${s * 19} 0C${s * 21} 7 ${s * 20} 13 ${s * 13} 17Z`,
      "#6fc95a",
      1.2,
    );
  return svg(
    kelp(-1) +
      kelp(1) +
      inked(
        "M-15 18L-11 11L-3 9.5L6 10L13 13L15 18Q0 21 -15 18Z",
        C.reef[1],
        1.5,
      ) +
      `<path d='M6 10L13 13L15 18L3 19Z' fill='${C.reefDeep}' opacity='.45'/>` +
      // The handle's ring, the bell's shoulders and lip, the clapper.
      `<circle cy='-14.5' r='3.4' fill='none' stroke='${INK}' stroke-width='4.2'/>` +
      `<circle cy='-14.5' r='3.4' fill='none' stroke='${C.brass}' stroke-width='2'/>` +
      `<circle cy='11.4' r='2.6' fill='${C.brassDeep}' stroke='${INK}' stroke-width='1.2'/>` +
      inked(
        "M-2.6 -11.2H2.6C8 -9.6 7.4 -1 9 3.6L12 8.4Q0 12 -12 8.4L-9 3.6C-7.4 -1 -8 -9.6 -2.6 -11.2Z",
        C.brass,
        1.6,
      ) +
      `<path d='M2.6 -10.4C8 -9 6.6 -1 8.2 4L10.8 8Q6.6 9.6 2.4 9.9C4.6 2 4.4 -5 2.6 -10.4Z' fill='${C.brassDeep}' opacity='.6'/>` +
      line("M-9.6 4.6Q0 7.6 9.6 4.6", C.brassDeep, 1.2) +
      line("M-4.6 -7.4C-6.2 -4 -5.8 -0.6 -6.6 2.2", C.brassLit, 1.8),
    "-30 -30 60 52",
  );
}
