// The Mayor's Chain frame (the Plaza section, Legendary): a mayor's chain of
// office round your picture, gold plates of green enamel between pairs of
// links, the key to the Plaza on its badge, and the mayor's top hat.
import { at, bead, f, GOLD, lit, pt, star } from "../boss-frames/kit.mjs";
import { svg } from "../story-frames/kit.mjs";
import { clipped, ellipse, fill, front, inked, line } from "./kit.mjs";

const GREEN = {
  light: "#8fe6a8",
  mid: "#2f9a5c",
  dark: "#14532f",
  ink: "#08261a",
};
const FELT = {
  light: "#5d6488",
  mid: "#31364f",
  dark: "#1a1d2e",
  ink: "#0b0c14",
};
const RADIUS = 58.6;
const PLATES = 9;

/** A plate of the chain: a gold lozenge, an enamel field, a gold star. */
function plate(a) {
  const g = GOLD;
  // Lit by where its own top edge looks on the finished ring.
  const up = -Math.sin((a * Math.PI) / 180);
  return (
    inked(
      "M-11 0C-8 -8.6 -4 -10 0 -10C4 -10 8 -8.6 11 0C8 8.6 4 10 0 10C-4 10 -8 8.6 -11 0Z",
      lit(g, up * 0.35),
      g.ink,
      1.9,
    ) +
    line(
      "M-8.4 -2.4C-6.4 -7 -3.4 -8.4 0 -8.4C3.4 -8.4 6.4 -7 8.4 -2.4",
      up >= 0 ? g.light : g.dark,
      1.4,
    ) +
    line(
      "M-8.4 2.4C-6.4 7 -3.4 8.4 0 8.4C3.4 8.4 6.4 7 8.4 2.4",
      up >= 0 ? g.dark : g.light,
      1.4,
    ) +
    ellipse(0, 0, 6.6, 6, GREEN.mid, `stroke='${g.ink}' stroke-width='1.2'`) +
    `<g transform='rotate(${f(-a - 90)})'>${ellipse(-1.2, -2.6, 3.4, 1.8, GREEN.light, "opacity='.8'")}${star(0, 0.4, 3.9, `fill='${g.light}' stroke='${g.ink}' stroke-width='.8'`)}</g>`
  );
}
/** A link of the chain: an open oval of round wire. */
const link = (up) =>
  `<ellipse rx='4.8' ry='3.6' fill='none' stroke='${GOLD.ink}' stroke-width='4.6'/><ellipse rx='4.8' ry='3.6' fill='none' stroke='${lit(GOLD, up * 0.5 - 0.1)}' stroke-width='2.5'/>` +
  line(
    "M-3.6 -2.8A4.8 3.6 0 0 1 3.6 -2.8",
    up >= 0 ? GOLD.light : GOLD.dark,
    1,
  );

export function plazaMayorRing() {
  const step = 360 / PLATES;
  // The ribbon the chain is sewn on.
  let b = `<circle r='55.4' fill='none' stroke='${GREEN.ink}' stroke-width='12.4'/><circle r='55.4' fill='none' stroke='${GREEN.mid}' stroke-width='9.6'/><path d='M-54 -12.4A55.4 55.4 0 0 1 54 -12.4' fill='none' stroke='${GREEN.light}' stroke-width='1.6' opacity='.7' transform='scale(1.05)'/><circle r='51.6' fill='none' stroke='${GREEN.dark}' stroke-width='2.4'/>`;
  for (let i = 0; i < PLATES; i++)
    for (const at3 of [0.37, 0.63]) {
      const a = 90 + (i + at3) * step;
      b += at(...pt(RADIUS, a), a + 90, link(-Math.sin((a * Math.PI) / 180)));
    }
  // The badge hangs where the lowest plate would be.
  for (let i = 1; i < PLATES; i++) {
    const a = 90 + i * step;
    b += at(...pt(RADIUS, a), a + 90, plate(a));
  }
  return svg(b);
}

/** The badge: a scalloped gold sun, green enamel, the key to the Plaza. */
function badge() {
  const g = GOLD;
  let b = "";
  for (let i = 0; i < 12; i++) {
    const [x, y] = pt(15.6, i * 30);
    b += `<circle cx='${x}' cy='${y}' r='4.7' fill='${g.ink}'/>`;
  }
  for (let i = 0; i < 12; i++) {
    const [x, y] = pt(15.4, i * 30);
    b += `<circle cx='${x}' cy='${y}' r='3.4' fill='${lit(g, -Math.sin((i * 30 * Math.PI) / 180) * 0.8)}'/>`;
  }
  b += `<circle r='15.6' fill='${g.mid}' stroke='${g.dark}' stroke-width='1.2'/>`;
  b += line("M-13 -6.6A14.6 14.6 0 0 1 8 -12.2", g.light, 2);
  b += `<circle r='12' fill='${GREEN.dark}' stroke='${g.ink}' stroke-width='1.5'/><circle cy='-.6' r='10.6' fill='${GREEN.mid}'/>`;
  b += ellipse(
    -3,
    -6.4,
    5.4,
    2.6,
    GREEN.light,
    "opacity='.75' transform='rotate(-20 -3 -6.4)'",
  );
  // The key: a round bow, a shaft, two teeth.
  const key = "M0 -2V8.6M0 4.2H3.6M0 7.8H4.4";
  b +=
    line(key, g.ink, 5) +
    `<circle cy='-5' r='3.6' fill='none' stroke='${g.ink}' stroke-width='5'/>`;
  b +=
    line(key, "#ffe08a", 2.5) +
    `<circle cy='-5' r='3.6' fill='none' stroke='#ffe08a' stroke-width='2.5'/>`;
  return b;
}

/** The top hat, its brim on 0,0. */
function hat() {
  const m = FELT;
  const crown = "M-13 -2L-15.5 -23C-9 -26.6 9 -26.6 15.5 -23L13 -2Z";
  return (
    ellipse(0, 0, 24, 6, m.mid, `stroke='${m.ink}' stroke-width='2'`) +
    line("M-21.6 -1C-17 -4 -14 -4.6 -12 -4.8", m.light, 1.6) +
    inked(crown, m.mid, m.ink, 2) +
    clipped(
      "hat",
      crown,
      fill("M-15 -25H-9L-7.4 0H-14Z", m.light) +
        fill("M8 -26H16L14 0H6.6Z", m.dark) +
        fill(
          "M-16 -10.6C-8 -7.6 8 -7.6 16 -10.6V-2.6C8 .6 -8 .6 -16 -2.6Z",
          GREEN.mid,
        ) +
        fill(
          "M-16 -10.6C-8 -7.6 8 -7.6 16 -10.6V-8.8C8 -5.8 -8 -5.8 -16 -8.8Z",
          GREEN.light,
        ),
    ) +
    ellipse(
      0,
      -23.6,
      15.2,
      3,
      m.light,
      `stroke='${m.ink}' stroke-width='1.5'`,
    ) +
    at(7, -5.4, 0, bead({ ...GOLD }, 3.4))
  );
}

export const plazaMayorFront = front(
  [-28, -84, 84, 168],
  () =>
    at(
      0,
      62,
      0,
      line("M0 -18V-12", GOLD.ink, 6) +
        line("M0 -18V-12", GOLD.mid, 3) +
        badge(),
    ) + at(24, -52.5, 21, hat(), 0.98),
);
