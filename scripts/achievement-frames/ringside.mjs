// The Ringside frame (the Battle section, Legendary): a prize ring from
// above. Three twisted ropes between four padded posts (a red corner, a blue
// one, two white), the brass bell on top, the champion's gloves hung in front.
import {
  arc,
  at,
  f,
  GOLD,
  lit,
  mirror,
  polar,
  pathOf,
  pt,
  star,
} from "../boss-frames/kit.mjs";
import { svg } from "../story-frames/kit.mjs";
import {
  box,
  clipped,
  ellipse,
  fill,
  front,
  inked,
  line,
  SILVER,
} from "./kit.mjs";

const RED = {
  light: "#ff9a86",
  mid: "#e0362f",
  dark: "#8c1420",
  ink: "#3b0710",
};
const BLUE = {
  light: "#a9d2ff",
  mid: "#2f78e0",
  dark: "#173f91",
  ink: "#0a1a3f",
};
const WHITE = {
  light: "#ffffff",
  mid: "#ece5da",
  dark: "#a69a8c",
  ink: "#2c251f",
};
const ROPE_INK = "#2a140c";

/** A rope round the portrait at radius `r`: its strands laid at a slant. */
function rope(r, w, m) {
  const n = Math.round((2 * Math.PI * r) / 5.6);
  let b = `<circle r='${r}' fill='none' stroke='${ROPE_INK}' stroke-width='${f(w + 2)}'/><circle r='${r}' fill='none' stroke='${m.dark}' stroke-width='${w}'/>`;
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n;
    const step = 360 / n;
    const up = -Math.sin(((a + step / 2) * Math.PI) / 180);
    const d = pathOf([
      pt(r - w / 2 + 0.2, a),
      pt(r, a + step * 0.16),
      pt(r + w / 2 - 0.2, a + step * 0.62),
      pt(r + w / 2 - 0.2, a + step * 1.34),
      pt(r, a + step * 0.9),
      pt(r - w / 2 + 0.2, a + step * 0.72),
    ]);
    b += fill(d, lit(m, 0.15 + up * 0.5));
  }
  return b;
}

/** A corner post from above and its pad, pointing out along +x. */
const post = (m) =>
  // Turnbuckles hold each rope to the post.
  [52.6, 58.4, 64.2]
    .map((x) =>
      inked(box(x - 1.9, -11.4, 3.8, 22.8, 1.4), SILVER.mid, SILVER.ink, 1.2),
    )
    .join("") +
  inked(box(48.6, -7.4, 21, 14.8, 3.4), m.mid, m.ink, 1.9) +
  fill(box(50, -6.2, 18, 3.6, 1.6), m.light) +
  fill(box(50, 3, 18, 3.2, 1.6), m.dark) +
  line("M55.4 -5.6V5.4M62 -5.6V5.4", m.dark, 1.3);

export function ringsideRing() {
  let b = `<circle r='58.4' fill='none' stroke='#1d1420' stroke-width='17'/>`;
  b += rope(52.6, 4, WHITE) + rope(58.4, 4, RED) + rope(64.2, 4, WHITE);
  // Light falls on every pad from above, whichever way its post points.
  for (const [a, m] of [
    [225, RED],
    [315, WHITE],
  ])
    b += at(0, 0, a, post(m).replace(/^/, ""));
  for (const [a, m] of [
    [135, WHITE],
    [45, BLUE],
  ])
    b += at(0, 0, a, `<g transform='scale(1 -1)'>${post(m)}</g>`);
  return svg(b);
}

/** The bell: a brass dome on its board, the striker beside it. */
const bell = () => {
  const dome = "M-14 -60C-14 -72 -8 -78.4 0 -78.4C8 -78.4 14 -72 14 -60Z";
  return (
    inked(box(-20, -62, 40, 8, 2.4), "#7a4622", "#2b1408", 1.8) +
    fill(box(-18.6, -61, 37.2, 2.2, 1), "#c98a52") +
    inked(dome, GOLD.mid, GOLD.ink, 2) +
    clipped(
      "bell",
      dome,
      fill("M4 -80C10 -74 10 -66 9 -58H16V-80Z", GOLD.dark) +
        fill(
          "M-12 -60C-12 -69 -8 -75 -3 -76.6C-6.4 -71 -7.4 -66 -7.4 -60Z",
          GOLD.light,
        ),
    ) +
    inked(box(-16.4, -62.6, 32.8, 4.2, 2), lit(GOLD, 0.35), GOLD.ink, 1.6) +
    `<circle cy='-79' r='3.2' fill='${GOLD.mid}' stroke='${GOLD.ink}' stroke-width='1.6'/><circle cx='-.8' cy='-79.9' r='1.1' fill='${GOLD.light}'/>`
  );
};

/** A left glove hanging by its laces from 0,0: cuff up, fist down. */
function glove() {
  const r = RED;
  const fist =
    "M-9 11C-14 13 -17 19 -16 26C-15 35 -7 38 1 37C10 36 14 29 13 21C12.6 15 11 12 8 10Z";
  const thumb =
    "M8.4 13C14 12 17.6 16 16.6 21.6C15.8 25.6 11.6 27 8.6 24.4C10.6 21 10.4 17 8.4 13Z";
  return (
    inked(fist, r.mid, r.ink, 2) +
    clipped(
      "fist",
      fist,
      fill("M-16 31C-8 36 6 35 14 26V40H-18Z", r.dark) +
        ellipse(-7, 19, 5, 6.4, r.light, "transform='rotate(24 -7 19)'"),
    ) +
    ellipse(
      -8.4,
      17,
      2,
      2.9,
      "#fff",
      "transform='rotate(24 -8.4 17)' opacity='.9'",
    ) +
    inked(thumb, r.mid, r.ink, 1.7) +
    line("M11.4 15.4C13.8 16 14.6 18.6 13.8 21", r.light, 1.3) +
    inked(box(-9.4, 1, 18, 11.4, 2.4), WHITE.mid, WHITE.ink, 1.8) +
    fill(box(-8.2, 2.1, 15.6, 2.6, 1.2), WHITE.light) +
    fill(box(-8.2, 9, 15.6, 2.3, 1), WHITE.dark) +
    line("M-4 5L4 8.4M4 5L-4 8.4", RED.dark, 1.3)
  );
}

export const ringsideFront = front([-35, -84, 70, 171], () => {
  const one = at(-14.4, 43, 9, glove(), 0.98);
  return (
    bell() +
    // The laces go over the lowest rope in a knot.
    line("M-13 46C-9 40 -4 41 0 46C4 41 9 40 13 46", "#2c251f", 4) +
    line("M-13 46C-9 40 -4 41 0 46C4 41 9 40 13 46", "#fff6e2", 2) +
    mirror(one).replaceAll("fist'", "fist2'").replaceAll("#fist)", "#fist2)") +
    one
  );
});
