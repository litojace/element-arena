// The Trophy Shelf frame (milestone 30, Rare): a round oak window over one
// plank shelf, a gold cup and a silver star standing on it, a bronze medal
// hung from the front. Three things, each big enough to name at 40 px.
import { arc, at, block, f, GOLD, lit, star } from "../boss-frames/kit.mjs";
import { svg } from "../story-frames/kit.mjs";
import {
  box,
  ellipse,
  fill,
  front,
  inked,
  line,
  OAK,
  SILVER,
  slice,
} from "./kit.mjs";

const BRONZE = {
  light: "#ffd0a0",
  mid: "#cf7f43",
  dark: "#7c3f1c",
  ink: "#33160a",
};
const RIBBON = { light: "#8fd0ff", mid: "#3f8fe0", dark: "#1f4f9e" };
/** The shelf's top edge, where everything stands. */
const SHELF = 52;

/** Eight bent staves with pegs at their joints, and the grain in each. */
export function trophyShelfRing() {
  const o = OAK;
  let b = "";
  for (let i = 0; i < 8; i++) {
    const a = -90 - 22.5 + i * 45;
    b += block(a, a + 45, 49.2, 62, o, 2);
    b += line(arc(54, a + 6, a + 27), lit(o, -0.45), 0.8);
    b += line(arc(57.4, a + 17, a + 39), lit(o, -0.45), 0.8);
  }
  for (let i = 0; i < 8; i++) {
    const a = ((-90 - 22.5 + i * 45) * Math.PI) / 180;
    const [x, y] = [Math.cos(a) * 55.6, Math.sin(a) * 55.6];
    b += `<circle cx='${f(x)}' cy='${f(y)}' r='2.1' fill='${GOLD.mid}' stroke='${o.ink}' stroke-width='1.1'/><circle cx='${f(x - 0.5)}' cy='${f(y - 0.6)}' r='.8' fill='${GOLD.light}'/>`;
  }
  // The portrait sits back in the wood.
  b += fill(slice(195, 345, 49.2, 50.8), o.ink, 0.45);
  return svg(b);
}

/** A two-handled cup standing on 0,0, 35 tall. */
function cup() {
  const g = GOLD;
  const bowl =
    "M-12 -34H12C12 -22 8 -14.6 2.6 -12.6L3 -7H-3L-2.6 -12.6C-8 -14.6 -12 -22 -12 -34Z";
  const handle = (s) =>
    line(
      `M${s * 11} -30.6C${s * 20} -32 ${s * 19} -19.5 ${s * 8} -19`,
      g.ink,
      4.8,
    ) +
    line(
      `M${s * 11} -30.6C${s * 20} -32 ${s * 19} -19.5 ${s * 8} -19`,
      s < 0 ? g.mid : g.dark,
      2.3,
    );
  return (
    handle(-1) +
    handle(1) +
    inked(bowl, g.mid, g.ink, 1.8) +
    fill("M4 -33.2H11.2C11 -23 8 -16.4 3.4 -14C5 -20 5 -26 4 -33.2Z", g.dark) +
    fill(
      "M-10.6 -32H-6.4C-6.4 -25 -5.4 -20 -3.6 -16.6C-8 -19.6 -10.4 -25 -10.6 -32Z",
      g.light,
    ) +
    inked(box(-13.4, -36.6, 26.8, 4.4, 1.8), g.light, g.ink, 1.5) +
    fill(box(2, -35.8, 10, 2.8, 1), g.mid) +
    star(0, -24.4, 5.4, `fill='#fff8dc' stroke='${g.dark}' stroke-width='1'`) +
    inked("M-5.6 -7.6H5.6L8.6 -4H-8.6Z", g.mid, g.ink, 1.4) +
    inked(box(-9.6, -4.4, 19.2, 4.6, 1), OAK.dark, OAK.ink, 1.4) +
    line("M-8 -3H8", lit(OAK, 0.1), 1)
  );
}

/** A silver star on a stem, 33 tall. */
function starTrophy() {
  const s = SILVER;
  const points = (r, k = 0.5) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = ((-90 + i * 36) * Math.PI) / 180;
      const d = i % 2 ? r * k : r;
      return [f(Math.cos(a) * d), f(Math.sin(a) * d)];
    });
  const p = points(13);
  // Each arm is a ridge: its left face takes the light, its right is shaded.
  const facets = p
    .map((q, i) => {
      if (i % 2) return "";
      const [l, r] = [p[(i + 9) % 10], p[(i + 1) % 10]];
      return (
        fill(`M0 0L${l.join(" ")}L${q.join(" ")}Z`, i === 4 ? s.mid : s.light) +
        fill(`M0 0L${r.join(" ")}L${q.join(" ")}Z`, i > 5 ? s.mid : s.dark)
      );
    })
    .join("");
  return (
    inked("M-2 -12H2L3.4 -4H-3.4Z", s.mid, s.ink, 1.4) +
    at(
      0,
      -20.5,
      0,
      `<path d='M${p.map((q) => q.join(" ")).join("L")}Z' fill='${s.mid}' stroke='${s.ink}' stroke-width='3' stroke-linejoin='round'/>` +
        facets,
    ) +
    inked(box(-9, -4.6, 18, 4.8, 1), "#3f4b66", s.ink, 1.4) +
    line("M-7.4 -3.2H7.4", "#8795b5", 1)
  );
}

/** A bronze medal hanging from 0,0 by a folded ribbon. */
const medal = () =>
  inked("M-6.6 -1H6.6L2.8 9H-2.8Z", RIBBON.mid, "#10264d", 1.4) +
  fill("M-5.6 -.4H-1.8L-.8 8.4H-2.4Z", RIBBON.light) +
  fill("M2.6 -.4H5.6L2.4 8.4H1.4Z", RIBBON.dark) +
  `<circle cy='14.6' r='8' fill='${BRONZE.dark}' stroke='${BRONZE.ink}' stroke-width='1.6'/><circle cy='14' r='6.6' fill='${BRONZE.mid}'/>` +
  line("M-4.8 11.6A5.6 5.6 0 0 1 1.6 8.8", BRONZE.light, 1.5) +
  star(
    0,
    14.4,
    4,
    `fill='${BRONZE.light}' stroke='${BRONZE.dark}' stroke-width='.8'`,
  );

function shelf() {
  const o = OAK;
  const bracket = (s) =>
    inked(
      `M${s * 43} ${SHELF + 9}H${s * 32}C${s * 33} ${SHELF + 15} ${s * 37} ${SHELF + 19} ${s * 43} ${SHELF + 20}Z`,
      s < 0 ? lit(o, -0.35) : lit(o, -0.7),
      o.ink,
      1.5,
    );
  let b = bracket(-1) + bracket(1);
  b += inked(box(-65, SHELF, 130, 10, 2), lit(o, -0.1), o.ink, 1.8);
  // The worn top edge in the light, the front in two boards, its lower shade.
  b += fill(box(-64, SHELF + 0.9, 128, 2.6, 1.2), o.light);
  b += fill(box(-64, SHELF + 7.2, 128, 2, 1), lit(o, -0.65));
  b += line(
    `M-58 ${SHELF + 5.4}h24M-22 ${SHELF + 6}h16M14 ${SHELF + 5.2}h20M44 ${SHELF + 6}h14`,
    lit(o, -0.5),
    0.9,
  );
  return b;
}

export const trophyShelfFront = front([-67, 12, 134, 66], () => {
  const shade = (x, w) =>
    ellipse(x, SHELF + 1.6, w, 1.5, OAK.ink, "opacity='.45'");
  return (
    shelf() +
    shade(-41, 13) +
    shade(44, 12) +
    at(-43, SHELF + 1, 0, cup(), 1.04) +
    at(44, SHELF + 1, 0, starTrophy(), 1.06) +
    at(0, SHELF + 2.6, 0, medal(), 0.96)
  );
});
