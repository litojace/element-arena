// The Party Time frame (the Friends section, Legendary): a ring of twisted
// crepe paper, balloons tied to its shoulders with a foil heart on top, two
// poppers going off at the foot.
import {
  arc,
  at,
  f,
  GOLD,
  lit,
  mirror,
  pathOf,
  pt,
  star,
} from "../boss-frames/kit.mjs";
import { pastPortrait } from "../frame-portrait.mjs";
import { svg } from "../story-frames/kit.mjs";
import { box, clipped, ellipse, fill, front, inked, line } from "./kit.mjs";

const PINK = {
  light: "#ffe0ee",
  mid: "#ff86b7",
  dark: "#c23f7f",
  ink: "#4a1230",
};
const CREAM = {
  light: "#ffffff",
  mid: "#fff0d6",
  dark: "#dcb98c",
  ink: "#4a1230",
};
const BALLOONS = {
  blue: { light: "#cfeaff", mid: "#4fb0ff", dark: "#1f6cc4", ink: "#0d2c55" },
  gold: { light: "#fff3b8", mid: "#ffc53d", dark: "#d8851c", ink: "#4a2606" },
  violet: { light: "#eedcff", mid: "#a866ee", dark: "#6a2fb0", ink: "#2a0f4a" },
  mint: { light: "#dcffe9", mid: "#4fd39a", dark: "#1f8a66", ink: "#08392c" },
};
const HEART = {
  light: "#ffd0dc",
  mid: "#ff4f7f",
  dark: "#b81b55",
  ink: "#4a0a24",
};

/** Two strips of crepe paper twisted round each other, all the way round. */
export function heartOfThePartyRing() {
  const turns = 22;
  const step = 360 / turns;
  let b = `<circle r='55.400' fill='none' stroke='${PINK.ink}' stroke-width='13.800'/><circle r='55.400' fill='none' stroke='${PINK.dark}' stroke-width='11'/>`;
  for (let i = 0; i < turns; i++) {
    const a = i * step;
    const m = i % 2 ? CREAM : PINK;
    const up = -Math.sin(((a + step) * Math.PI) / 180);
    const edge = (da) =>
      [
        [50, 0],
        [53, 0.1],
        [57.4, 0.5],
        [60.6, 0.62],
      ].map(([r, k]) => pt(r, a + (k + da) * step));
    b += fill(
      pathOf([...edge(0), ...edge(0.94).reverse()]),
      lit(m, up * 0.3 + 0.05),
    );
    b += fill(pathOf([...edge(0), ...edge(0.24).reverse()]), lit(m, 0.9));
    b += fill(pathOf([...edge(0.74), ...edge(0.94).reverse()]), lit(m, -0.5));
  }
  b += line(arc(50.4, 200, 340), PINK.ink, 1.4, "opacity='.5'");
  return svg(pastPortrait("out", b));
}

/** A balloon whose knot is at 0,0; its string runs on to `tie`. */
function balloon(m, size, tie, id) {
  const [w, h] = [9.2 * size, 11.6 * size];
  const d = `M0 -1C${-w * 0.5} -3.400 ${-w} ${-h * 0.8} ${-w} ${-h * 1.24}C${-w} ${-h * 1.86} ${-w * 0.55} ${-h * 2.1} 0 ${-h * 2.1}C${w * 0.55} ${-h * 2.1} ${w} ${-h * 1.86} ${w} ${-h * 1.24}C${w} ${-h * 0.8} ${w * 0.5} -3.400 0 -1Z`;
  return (
    line(`M0 1Q${tie[0] * 0.2} ${tie[1] * 0.7} ${tie.join(" ")}`, m.ink, 1.3) +
    inked("M0 -1.600L-2.800 2H2.800Z", m.dark, m.ink, 1.3) +
    inked(d, m.mid, m.ink, 1.8) +
    clipped(
      id,
      d,
      fill(
        `M${w * 0.5} ${-h * 2.1}C${w * 1.1} ${-h * 1.2} ${w * 0.5} ${-h * 0.5} ${-w * 0.5} -3L${w} 0L${w * 1.3} ${-h * 2}Z`,
        m.dark,
        0.75,
      ),
    ) +
    ellipse(
      -w * 0.42,
      -h * 1.5,
      w * 0.2,
      h * 0.26,
      m.light,
      `transform='rotate(18 ${f(-w * 0.42)} ${f(-h * 1.5)})'`,
    )
  );
}
/** The foil heart: pillowed, creased along its seam, hung over the top. */
const heart = () => {
  const d =
    "M0 -2C-9 -9 -15.400 -14.600 -14.600 -21.600C-13.800 -28.400 -4.800 -30 0 -23.400C4.800 -30 13.800 -28.400 14.600 -21.600C15.400 -14.600 9 -9 0 -2Z";
  return (
    inked("M0 -3L-3 1.400H3Z", HEART.dark, HEART.ink, 1.3) +
    inked(d, HEART.mid, HEART.ink, 2) +
    clipped(
      "heart",
      d,
      fill("M14 -28C12 -16 6 -9 -6 -6L0 0L18 -12V-28Z", HEART.dark, 0.75),
    ) +
    line(
      "M-10.600 -20.600C-10.400 -24 -7 -25.400 -4.400 -23.800",
      HEART.light,
      2.6,
    ) +
    line(
      "M-9 -15.400L-6.800 -16.400M-6 -11.600L-4.600 -13.400M9.400 -15.400L7.200 -16.400M6 -11.600L4.600 -13.400",
      HEART.dark,
      1.1,
    ) +
    ellipse(-10, -17, 1, 1.4, "#fff")
  );
};

/** A party popper lying with its mouth at 0,0, aimed along -y. */
function popper(id) {
  const d = "M-7.400 0H7.400L2.400 20C1.600 22.400 -1.600 22.400 -2.400 20Z";
  const m = BALLOONS.violet;
  return (
    line("M-3 -2C-9 -7 -2 -11 -8 -16", "#4fb0ff", 2.1) +
    line("M3 -2C9 -6 3 -11 9 -15", "#4fd39a", 2.1) +
    line("M0 -2C-3 -8 4 -10 .6 -18", "#ff5f94", 2.1) +
    inked(d, m.mid, m.ink, 1.7) +
    clipped(
      id,
      d,
      fill("M-8 5L9 1V5L-8 9.400ZM-8 13L9 8.600V12.600L-8 17.400Z", GOLD.mid) +
        fill("M3 0H8V22H1Z", m.dark, 0.55) +
        fill("M-7 0H-4.400L-1.600 20H-3Z", m.light, 0.7),
    ) +
    ellipse(0, 0, 7.8, 2.6, m.dark, `stroke='${m.ink}' stroke-width='1.600'`) +
    line("M-6 -1C-3 -2.200 3 -2.200 6 -1", GOLD.light, 1.3)
  );
}
/** Confetti in the air: small squares, each on its own tilt. */
const confetti = () =>
  [
    [-58, 40, 20, "#ffc53d"],
    [-44, 42, 50, "#4fd39a"],
    [-61, 53, 70, "#4fb0ff"],
    [58, 40, -20, "#ff5f94"],
    [44, 42, 30, "#a866ee"],
    [61, 53, 10, "#ffc53d"],
  ]
    .map(([x, y, turn, c]) =>
      at(x, y, turn, inked(box(-2.3, -1.7, 4.6, 3.4, 0.5), c, "#2a1526", 1)),
    )
    .join("");

export const heartOfThePartyFront = front([-70, -84, 140, 166], () => {
  const b = BALLOONS;
  const tie = (x, y) => [44 * Math.sign(x) - x, -36 - y];
  const shoulder = (x, y, turn, m, size, id) => {
    const rad = (-turn * Math.PI) / 180;
    const [dx, dy] = tie(x, y);
    // The string is drawn in the balloon's own turned frame.
    const own = [
      f(dx * Math.cos(rad) - dy * Math.sin(rad)),
      f(dx * Math.sin(rad) + dy * Math.cos(rad)),
    ];
    return at(x, y, turn, balloon(m, size, own, id));
  };
  const bow = (x) =>
    at(
      x,
      -36,
      0,
      inked(
        "M0 0C-5 -4.400 -8 -3 -7.600 0C-8 3 -5 4.400 0 0C5 -4.400 8 -3 7.600 0C8 3 5 4.400 0 0Z",
        GOLD.mid,
        GOLD.ink,
        1.4,
      ) +
        `<circle r='2' fill='${GOLD.light}' stroke='${GOLD.ink}' stroke-width='1.100'/>`,
    );
  return (
    at(0, -55, 0, heart(), 0.96) +
    shoulder(-54, -43, -18, b.blue, 0.96, "b1") +
    shoulder(54, -43, 18, b.mint, 0.96, "b2") +
    shoulder(-33, -52, -8, b.gold, 1.02, "b3") +
    shoulder(33, -52, 8, b.violet, 1.02, "b4") +
    bow(-44) +
    bow(44) +
    confetti() +
    at(-26, 59, -56, popper("p1"), 1.24) +
    mirror(at(-26, 59, -56, popper("p2"), 1.24)) +
    star(
      0,
      66,
      8.5,
      `fill='${GOLD.mid}' stroke='${GOLD.ink}' stroke-width='1.700' stroke-linejoin='round'`,
    ) +
    star(-0.6, 65.2, 4.7, `fill='${GOLD.light}'`)
  );
});
