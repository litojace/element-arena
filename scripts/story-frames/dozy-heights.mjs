// The Dozy Heights frame (chapter 4, Snoozaku's: docs/story/chapter-4.md):
// a ring of dusk cloud, rosy at the foot and indigo at the top, eight gold
// stars off Snoozaku's nightcap round it, and a gilded crescent on top.
import { INK, f, inked, line, pt, puffs, star, svg } from "./kit.mjs";

/** Dusk round Snoozaku's lilac (RAID_BOSSES.somnara.color), and gilt. */
const C = {
  lit: [
    [200, 184, 255],
    [255, 205, 226],
  ],
  shade: [
    [124, 101, 201],
    [214, 130, 178],
  ],
  gold: "#ffd15c",
  goldDeep: "#b9761f",
  goldLit: "#fff4c6",
};
const mix = ([a, b], t) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(" ")})`;

/**
 * Cloud puffs round the ring: close enough to run into one another, so they
 * read as one long cloud and not as beads. Big and small by turns, dusk by
 * height (`low`: 0 at the top, 1 at the foot).
 */
const COUNT = 40;
const spots = Array.from({ length: COUNT }, (_, i) => {
  const size = [6.2, 5, 5.7, 4.6, 5.4][i % 5];
  const out = [56, 54.6, 56.4, 54.8, 55.6][i % 5];
  const [x, y] = pt(out, (i * 360) / COUNT - 90);
  return { x, y, size };
});
const low = (i) => Math.min(1, Math.max(0, (spots[i].y + 48) / 96));

export function dozyHeightsRing() {
  let b = `<circle cx='1.6' cy='2.2' r='55' fill='none' stroke='${INK}' stroke-width='11' opacity='.5'/>`;
  for (const { x, y, size } of spots)
    b += `<circle cx='${x}' cy='${y}' r='${f(size + 1.3)}' fill='${INK}'/>`;
  spots.forEach(({ x, y, size }, i) => {
    b += `<circle cx='${x}' cy='${y}' r='${size}' fill='${mix(C.shade, low(i))}'/>`;
  });
  // The lit part sits up and to the left of each puff's shade, and runs on
  // into the next.
  spots.forEach(({ x, y, size }, i) => {
    b += `<circle cx='${f(x - 0.5)}' cy='${f(y - 1.3)}' r='${f(size - 0.7)}' fill='${mix(C.lit, low(i))}'/>`;
  });
  // Soft folds in the cloud, as the game's sleeping sheep clouds have.
  for (let i = 1; i < COUNT; i += 5) {
    const { x, y } = spots[i];
    b += line(
      `M${f(x - 2.4)} ${f(y - 0.2)}q2.4 -2.8 4.8 0`,
      mix(C.shade, low(i)),
      1,
    );
  }
  for (let i = 0; i < 8; i++) {
    const a = -67.5 + i * 45;
    const [x, y] = pt(55.8, a);
    b += star(x, y, i % 2 ? 4.6 : 5.6, i % 2 ? 14 : -10, C.gold, C.goldLit);
  }
  return svg(b);
}

/** The gilded crescent, asleep, on its own bit of cloud. */
export function dozyHeightsCrest() {
  const cloud = [
    [-13, 14.5, 5],
    [-6, 12.4, 6],
    [2, 12.8, 6.4],
    [9.4, 13.6, 5.4],
    [15, 15.4, 4],
  ].map(([x, y, size]) => ({ x, y, size }));
  return svg(
    inked(
      "M5.4 -21.4C-9 -20.6 -16.6 -9 -13.4 1.4C-10.2 11.6 2.4 15.2 12.6 8.4C3.4 8.6 -3.2 3 -4 -4.8C-4.6 -11.6 -1 -18 5.4 -21.4Z",
      C.gold,
      1.7,
    ) +
      `<path d='M-13.4 1.4C-10.2 11.6 2.4 15.2 12.6 8.4C1 11 -8.4 6.6 -12.4 -3.4Q-14 -1 -13.4 1.4Z' fill='${C.goldDeep}' opacity='.55'/>` +
      line("M-1.4 -17.6C-8.6 -14 -11.6 -8 -10.6 -1.6", C.goldLit, 1.9) +
      // Its eye, shut, and a small smile.
      line("M-9.4 0.8Q-7.4 3 -5.2 1.4", "#5a3410", 1.3) +
      line("M-4.8 6.6Q-3 8 -1 7", "#5a3410", 1.1) +
      // A star on a thread from its tip.
      line("M4.6 -20.6V-11", INK, 2.2) +
      line("M4.6 -20.6V-11", C.goldLit, 0.9) +
      star(4.6, -7, 4.6, 8, C.gold, C.goldLit) +
      puffs(cloud, { shade: mix(C.shade, 0.25), lit: mix(C.lit, 0.25) }),
    "-30 -30 60 52",
  );
}
