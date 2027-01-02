// The Cloud Nine frame (the Spire section, Legendary): the sun comes up
// behind your picture, over a bank of nine clouds; the Spire's top room
// pokes out of them with its flag up.
import { arc, at, cloud, f, glow, GOLD, pt } from "../boss-frames/kit.mjs";
import { pastPortrait } from "../frame-portrait.mjs";
import { svg } from "../story-frames/kit.mjs";
import { box, fill, front, inked, line } from "./kit.mjs";

const SUN = {
  light: "#fff6c2",
  mid: "#ffc53d",
  dark: "#e9791b",
  ink: "#5a2407",
};
const CLOUD = {
  light: "#ffffff",
  mid: "#dfe9ff",
  dark: "#96a9e0",
  ink: "#2b3566",
};
/** The clouds further back have the dawn on them. */
const ROSY = {
  light: "#fff4f6",
  mid: "#ffd2dc",
  dark: "#d78fb4",
  ink: "#4a2450",
};
const VIOLET = {
  light: "#cdb4ff",
  mid: "#8a56e0",
  dark: "#4c2596",
  ink: "#23104a",
};

/** A ray standing on the ring, pointing up: a fat cut wedge, its left face
    in the light. */
const ray = (len, w) => {
  const edge = (s) =>
    `C${f(s * w * 0.9)} ${f(-len * 0.3)} ${f(s * w * 0.3)} ${f(-len * 0.62)} 0 ${-len}`;
  const face = (s) => `M0 3H${f(s * w)}${edge(s)}Z`;
  const rim = `stroke='${SUN.ink}' stroke-width='3.4' stroke-linejoin='round'`;
  return (
    `<path d='${face(-1)}' ${rim}/><path d='${face(1)}' ${rim}/>` +
    fill(face(-1), SUN.light) +
    fill(face(1), SUN.mid)
  );
};

export function aboveTheCloudsRing() {
  let b = glow("sun", 0, 0, 69.5, "#ffd45c", 0.9);
  // Long rays between short ones, a long one straight up.
  const rays = 11;
  for (let i = 0; i < rays; i++) {
    const a = 194 + (i * 152) / (rays - 1);
    const long = i % 2 === 1;
    b += at(...pt(57.4, a), a + 90, ray(long ? 10.4 : 7.5, long ? 7.4 : 5.6));
  }
  // The sun's rim: gold on top, the dawn's pink where the clouds begin.
  const rim = (w, paint) =>
    `<circle r='54.4' fill='none' stroke='${paint}' stroke-width='${w}'/>`;
  b += `<linearGradient id='dawn' gradientUnits='userSpaceOnUse' x1='0' y1='-58' x2='0' y2='58'><stop offset='0' stop-color='${SUN.light}'/><stop offset='.3' stop-color='${SUN.mid}'/><stop offset='.56' stop-color='#ff9d6b'/><stop offset='.75' stop-color='#e2648f'/></linearGradient>`;
  b += rim(11.4, SUN.ink) + rim(8.6, "url(#dawn)");
  b += line(arc(56.4, 200, 340), "#fffbe6", 1.6);
  b += line(arc(51.4, 190, 350), SUN.dark, 1.2);
  return svg(pastPortrait("out", b));
}

/** The Spire's top room, standing on 0,0: marble, gold, a violet dome. */
function spireTop() {
  const v = VIOLET;
  return (
    line("M0 -38V-31", GOLD.ink, 2.8) +
    line("M0 -38V-31", GOLD.mid, 1.2) +
    inked("M.6 -39L11 -36L.6 -33Z", "#ff6f9f", "#4a1030", 1.3) +
    inked(
      "M-9 -20C-9 -27 -4 -31 0 -32.6C4 -31 9 -27 9 -20Z",
      v.mid,
      v.ink,
      1.7,
    ) +
    fill(
      "M-7.6 -20.6C-7.4 -25.6 -4 -29 -1.6 -30.4C-3.4 -27 -3.8 -24 -3.8 -20.6Z",
      v.light,
    ) +
    fill(
      "M7.6 -20.6C7.4 -25.6 4 -29 1.6 -30.4C3.4 -27 3.8 -24 3.8 -20.6Z",
      v.dark,
    ) +
    inked("M-8 -19H8V2H-8Z", "#eadfe6", "#2c1d40", 1.6) +
    fill("M-7 -18H-3.6V2H-7Z", "#fffdf6") +
    fill("M4 -18H7.2V2H4Z", "#a08bb4") +
    inked("M-2.6 -5V-11A2.6 2.6 0 0 1 2.6 -11V-5Z", "#ffcf5a", GOLD.ink, 1.2) +
    inked(box(-10.4, -20.6, 20.8, 3.4, 1.2), GOLD.mid, GOLD.ink, 1.4)
  );
}

/** One cloud of five puffs on a flat foot, `k` times 30 wide. */
const puff = (k, turn = 0) =>
  [
    [-10, 0, 6],
    [-4, -5, 7.4],
    [4.5, -4, 7],
    [11, 0.5, 5.6],
    [1, 1.5, 7],
  ].map(([x, y, s]) => [(turn ? -x : x) * k, y * k, s * k]);
const placed = (x, y, k, m, turn) =>
  at(x, y, 0, cloud(puff(k, turn), m, 1.5, 0.66));

export const aboveTheCloudsFront = front([-70, -2, 140, 80], () => {
  // Nine clouds, the farthest first.
  const back = placed(-54, 26, 0.92, ROSY) + placed(54, 24, 0.92, ROSY, 1);
  const middle =
    placed(-46, 42, 1.12, CLOUD, 1) +
    placed(47, 41, 1.12, CLOUD) +
    placed(-22, 55, 1, ROSY) +
    placed(20, 55, 1, ROSY, 1);
  const near =
    placed(-33, 61, 1.1, CLOUD) +
    placed(33, 61, 1.1, CLOUD, 1) +
    placed(0, 63, 1.2, CLOUD);
  return back + at(50, 38, 7, spireTop(), 0.98) + middle + near;
});
