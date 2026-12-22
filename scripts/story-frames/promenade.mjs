// The Promenade frame (chapter 5, Prismell's: docs/story/chapter-5.md): cut
// glass with gold seams, a stained-glass sunburst on top, and at one corner
// a thumb-sized rainbow, six bright bands and one gray (the one Prismell
// keeps).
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
  puffs,
  svg,
} from "./kit.mjs";

/** Glass, gold (Prismell's yellow, RAID_BOSSES.prismatail.color), the bands. */
const C = {
  glass: ["#cfeeff", "#a5d8f6", "#e6f7ff", "#8fc7ee"],
  glassDeep: "#4a86bd",
  shine: "#ffffff",
  gold: "#ffd65b",
  goldDeep: "#a86e1c",
  goldLit: "#fff3b8",
  bands: [
    "#ff5b6e",
    "#ff9f43",
    "#ffe066",
    "#58d68d",
    "#4fb6ff",
    "#a77bff",
    "#a3a6ad",
  ],
};

/** One pane: two facets meeting on a slant, a glint across the corner. */
function pane(a0, a1, i) {
  const mid = a0 + (a1 - a0) * (i % 2 ? 0.36 : 0.64);
  return (
    `<path d='${arcBlock(a0, a1, 50.4, 59.6)}' fill='${C.glass[i % 4]}'/>` +
    `<path d='M${P(pt(50.4, a0), pt(59.6, mid), pt(50.4, a1))}Z' fill='${C.glassDeep}' opacity='${i % 2 ? 0.42 : 0.26}'/>` +
    line(
      `M${P(pt(58, a0 + 3.4))}L${P(pt(58, mid - 2))}`,
      C.shine,
      1.3,
      "opacity='.95'",
    )
  );
}
const seam = (d, w) => line(d, INK, w + 1.5) + line(d, C.gold, w);

export function promenadeRing() {
  const PANES = 20;
  const step = 360 / PANES;
  let b = bandBase(C.glassDeep);
  for (let i = 0; i < PANES; i++)
    b += pane(i * step - 90, (i + 1) * step - 90, i);
  for (let i = 0; i < PANES; i++) {
    const a = i * step - 90;
    b += seam(`M${P(pt(51, a))}L${P(pt(59.4, a))}`, 1.1);
  }
  b += `<circle r='50.6' fill='none' stroke='${C.gold}' stroke-width='1.4'/>`;
  b += `<circle r='60' fill='none' stroke='${INK}' stroke-width='3'/><circle r='60' fill='none' stroke='${C.gold}' stroke-width='1.6'/>`;
  b += line(arc(196, 244, 60), C.goldLit, 1);
  // A brilliant-cut stone in a gold claw where the frame's quarters meet.
  for (const a of [0, 90, 180]) {
    const [x, y] = pt(56, a);
    b +=
      `<g transform='translate(${x} ${y}) rotate(${a + 90})'>` +
      inked("M-10 0L-4 -6.8H4L10 0L4 6.8H-4Z", C.gold, 1.3) +
      inked("M-7 0L-3 -4.6H3L7 0L3 4.6H-3Z", C.glass[1], 0.9) +
      `<path d='M-7 0L-3 -4.6L0 0L-3 4.6Z' fill='#fff'/>` +
      `<path d='M-3 -4.6H3L0 0Z' fill='${C.glass[2]}'/>` +
      `<path d='M7 0L3 4.6L0 0Z' fill='${C.glassDeep}' opacity='.6'/></g>`;
  }
  // The rainbow stands on the ring at the upper right corner, all of it
  // outside the portrait's edge (which is drawn over anything inside r = 50).
  const [x, y] = pt(62.5, -42);
  b += `<g transform='translate(${x} ${y}) rotate(42) scale(.76)'>${rainbow()}</g>`;
  return svg(b);
}

/** The stained-glass sunburst over the top. */
export function promenadeCrest() {
  let b = "";
  // A fan of seven panes, glass and gold by turns, long and short.
  const at = (r, a) => {
    const [x, y] = pt(r, a);
    return [x, f(y + 14)];
  };
  // The lit half stops short of the ink, so the outline stays whole.
  const inset = ([x, y]) => [f(x * 0.93), f(14 + (y - 14) * 0.93)];
  for (let i = 0; i < 7; i++) {
    const a = -165 + i * 25;
    const long = i % 2 ? 35 : 25;
    const [left, tip, right] = [
      at(long * 0.72, a - 12.5),
      at(long, a),
      at(long * 0.72, a + 12.5),
    ];
    b += inked(
      `M${P([0, 14], left, tip, right)}Z`,
      i % 2 ? C.gold : C.glass[1],
      1.4,
    );
    b += `<path d='M${P([0, 13], inset(left), inset(tip))}Z' fill='${i % 2 ? C.goldLit : "#fff"}' opacity='.6'/>`;
  }
  // The half sun: its foot follows the ring and covers where the panes meet.
  b += inked(
    "M-10.5 15.4A10.5 11.9 0 0 1 10.5 15.4Q0 13.9 -10.5 15.4Z",
    C.gold,
    1.6,
  );
  b += line("M-7 9.6A8.6 8.6 0 0 1 -1 5.6", C.goldLit, 1.4);
  return svg(b, "-30 -30 60 52");
}

/** The rainbow: six bright bands and, innermost, the gray one. */
function rainbow() {
  let b = `<path d='M-17 9A17 17 0 0 1 17 9L4.4 9A4.4 4.4 0 0 0 -4.4 9Z' fill='${INK}' stroke='${INK}' stroke-width='3' stroke-linejoin='round'/>`;
  C.bands.forEach((colour, i) => {
    const r = 16.1 - i * 1.8;
    b += `<path d='M${f(-r)} 9A${f(r)} ${f(r)} 0 0 1 ${f(r)} 9' fill='none' stroke='${colour}' stroke-width='1.9'/>`;
  });
  // A puff of cloud at each foot.
  for (const x of [-10.3, 10.3])
    b += puffs(
      [
        { x: x - 4.4, y: 9.6, size: 3.4 },
        { x: x + 4.4, y: 9.6, size: 3.4 },
        { x, y: 8, size: 4.4 },
      ],
      { shade: "#b9cbe6", lit: "#ffffff" },
    );
  return b;
}
