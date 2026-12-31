// The Promenade frame (chapter 5, Prismell's: docs/story/chapter-5.md):
// pale marble edged in gold with the photo arch's bulbs, the sun fan of the
// promenade's doors at its foot, and Prismell out for a stroll on top, in
// sunglasses from the stall.
import {
  INK,
  P,
  arc,
  arcBlock,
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

/**
 * Marble, gold, and Prismell's own materials: pearl skin, violet glass
 * feelers and the opal shell's chambers, lit side first
 * (apps/client/src/boss-redesign/prismell/palette.ts).
 */
const C = {
  marble: ["#fffaf0", "#f3e6d2"],
  marbleDeep: "#c3a888",
  vein: "#c9ab84",
  gold: "#ffd65b",
  goldMid: "#e6a535",
  goldDeep: "#8a5516",
  goldLit: "#fff3b8",
  bulb: "#fff6cf",
  glass: "#a5d8f6",
  skin: "#eadcf7",
  skinLit: "#fffafc",
  skinDeep: "#a98bd0",
  blush: "#ff9da6",
  bead: "#7d3ccc",
  beadLit: "#e6ccff",
  lens: "#32214d",
  opal: ["#e9b8f2", "#c9a2f6", "#9be3d8", "#a9c6fb", "#f7b0dc", "#ffdf9c"],
  opalDeep: "#5a35a8",
};

/** Slabs of marble, two veins in each: few, so none is noise when small. */
function marble() {
  const cuts = [-90, -38, 14, 63, 117, 166, 218, 270];
  let b = "";
  for (let i = 0; i < cuts.length - 1; i++) {
    const [a0, a1] = [cuts[i] + 0.7, cuts[i + 1] - 0.7];
    const m = (a0 + a1) / 2;
    b +=
      inked(arcBlock(a0, a1, 51.6, 59.4), C.marble[i % 2], 0.9) +
      line(
        `M${P(pt(52, m - 9), pt(54.6, m - 4), pt(55, m + 3), pt(59, m + 8))}`,
        C.vein,
        0.7,
        "opacity='.6'",
      ) +
      line(arc(a0 + 2.5, a1 - 2.5, 58), "#fff", 1);
  }
  return b;
}

function bulb() {
  return (
    `<circle r='4.4' fill='${C.goldMid}' stroke='${INK}' stroke-width='1.2'/>` +
    `<circle r='2.6' fill='${C.bulb}'/><circle cx='-.7' cy='-.8' r='.9' fill='#fff'/>`
  );
}

/** The sun of the promenade's doors: rays of gold and glass by turns. */
function sunFan() {
  let b = "";
  for (let i = 0; i < 5; i++) {
    const a = 90 + (i - 2) * 30;
    b += inked(
      `M0 0L${P(pt(10.4, a - 13), pt(13, a), pt(10.4, a + 13))}Z`,
      i % 2 ? C.glass : C.gold,
      1.2,
    );
  }
  return b + inked("M-5 -.6A5 5 0 0 0 5 -.6Z", C.goldMid, 1.2);
}

export function promenadeRing() {
  let b = bandBase(C.marbleDeep) + marble() + bandShade(0.24);
  b +=
    `<circle r='51' fill='none' stroke='${C.goldMid}' stroke-width='1.6'/>` +
    `<circle r='60.4' fill='none' stroke='${INK}' stroke-width='3.8'/>` +
    `<circle r='60.4' fill='none' stroke='${C.goldMid}' stroke-width='2.2'/>` +
    line(arc(186, 262, 60.8), C.goldLit, 1);
  for (const a of [-12, 26, 61, 119, 154, 192])
    b += placed(...pt(55.6, a), bulb());
  return svg(b + placed(0, 54.4, sunFan()));
}

/**
 * The shell: six chambers of opal swept round one gold spiral, the light on
 * its upper left.
 */
function shell(r) {
  const points = (n, at) => Array.from({ length: n + 1 }, (_, i) => at(i / n));
  const sweep = (t) => 190 * (1 - t) ** 1.2;
  const seam = (k) => (t) => pt(r * t, k * 60 - 30 - sweep(t));
  let b = `<circle r='${f(r + 1.4)}' fill='${INK}'/>`;
  for (let k = 0; k < 6; k++) {
    const [out, back] = [
      points(8, seam(k)),
      points(8, (t) => seam(k + 1)(1 - t)),
    ];
    b += `<path d='M${P(...out)}A${r} ${r} 0 0 1 ${P(back[0])}L${P(...back.slice(1))}Z' fill='${C.opal[k]}' stroke='${C.opal[k]}' stroke-width='.4'/>`;
  }
  b +=
    `<defs><radialGradient id='opal' cx='.3' cy='.24' r='.9'><stop offset='0' stop-color='#fff' stop-opacity='.7'/><stop offset='.4' stop-color='#fff' stop-opacity='0'/><stop offset='1' stop-color='${C.opalDeep}' stop-opacity='.7'/></radialGradient></defs>` +
    `<circle r='${r}' fill='url(#opal)'/>`;
  // Two and a quarter turns, closing on the middle.
  const coil = `M${P(...points(72, (t) => pt(f(r * (1 - t) ** 1.15), 40 - t * 810)))}`;
  return (
    b +
    line(coil, C.goldDeep, 2.3) +
    line(coil, C.gold, 1.3) +
    `<circle r='${r}' fill='none' stroke='${C.goldMid}' stroke-width='1.1'/>` +
    line(
      `M${P(pt(r - 2.6, -160))}A${f(r - 2.6)} ${f(r - 2.6)} 0 0 1 ${P(pt(r - 2.6, -118))}`,
      "#fff",
      1.7,
    )
  );
}

/** One feeler: a stalk with a bead of violet glass. */
function feeler(x0, x1) {
  const stalk = `M${x0} -72L${x1} -76.8`;
  return (
    line(stalk, INK, 3.8) +
    line(stalk, C.skin, 1.8) +
    `<circle cx='${x1}' cy='-77' r='2.1' fill='${C.bead}' stroke='${INK}' stroke-width='1'/>` +
    `<circle cx='${f(x1 - 0.6)}' cy='-77.7' r='.7' fill='${C.beadLit}'/>`
  );
}

/** Prismell, a foot along the ring, its shell behind a round, pleased face. */
export function promenadeCrest() {
  // The foot's ruffled hem, then a slim neck.
  const body =
    "M-29.6 -51.6C-25 -56.6 -19 -58 -8 -58.8C2 -59.2 9 -58.6 11.6 -62C13 -64 13 -66 14 -68H25C25.6 -64 24.6 -61 25 -58C25.2 -55.6 26.4 -53.6 24.6 -52Q22.6 -50.4 20.4 -52.4Q18 -50.8 15.4 -53.4Q12.4 -52 9.6 -54.4Q6.4 -53 3.4 -55Q0 -53.6 -3.4 -55Q-6.6 -53.2 -9.8 -54.4Q-13 -52.2 -16 -53.2Q-19 -50.6 -22 -51.4Q-26 -49.6 -29.6 -51.6Z";
  let b = feeler(17.2, 14.4) + feeler(22.8, 26);
  b +=
    inked(body, C.skin, 1.5) +
    clipped(
      "body",
      body,
      `<path d='M-30 -51Q-10 -57.6 0 -57.6Q12 -57.6 26 -53V-46H-30Z' fill='${C.skinDeep}' opacity='.55'/>` +
        `<path d='M13 -66H26V-62.6Q19 -60.4 13 -63Z' fill='${C.skinDeep}' opacity='.6'/>` +
        `<path d='M22.6 -64H26V-50H22Q23.6 -57 22.6 -64Z' fill='${C.skinDeep}' opacity='.5'/>`,
    ) +
    line("M15 -61.6C14.4 -59.4 12.6 -57.8 10 -57", C.skinLit, 1.2) +
    inked(body, "none", 1.5);
  b += placed(-6.4, -65.2, shell(12.4));
  // The head: round, fuller at the cheeks.
  const head =
    "M20 -74.6C24.8 -74.6 27.6 -71.4 27.8 -68C28 -64.6 24.8 -62.4 20 -62.4C15.2 -62.4 12 -64.6 12.2 -68C12.4 -71.4 15.2 -74.6 20 -74.6Z";
  b +=
    inked(head, C.skinLit, 1.4) +
    clipped(
      "head",
      head,
      `<path d='M12 -66Q20 -61.4 28 -66.6V-60H12Z' fill='${C.skinDeep}' opacity='.45'/>` +
        `<circle cx='14.6' cy='-65.4' r='1.9' fill='${C.blush}'/><circle cx='25.6' cy='-65.4' r='1.9' fill='${C.blush}'/>`,
    ) +
    line("M18.2 -64.8Q20.1 -63.2 22 -64.8", INK, 1);
  // The sunglasses: two dark lenses winged at the corners, a gold brow.
  b +=
    inked(
      "M12 -71.4L19.6 -70.8Q19.6 -66.4 16.4 -66.4Q13 -66.6 12 -71.4ZM28 -71.4L20.4 -70.8Q20.4 -66.4 23.6 -66.4Q27 -66.6 28 -71.4Z",
      C.lens,
      1.3,
    ) +
    line("M12.2 -71.5L20 -70.9L27.8 -71.5", C.gold, 1.3) +
    line("M14.6 -69.4L16 -69.2M22.4 -69.3L23.8 -69.4", "#fff", 1);
  return svg(b, "-32 -80 64 34");
}
