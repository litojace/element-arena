/**
 * A bundle of letters tied with string: what a short courier stands on to be
 * as high as a box. Drawn about the middle of its foot's front (0, 0), in den
 * units.
 */
import { INK, K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { paintProp } from "../engine/paint";

/** The letters from the top down: how far each sticks out, left and right,
 *  how thick it is, and its paper. Nobody has put them straight. */
const LETTERS = [
  { left: 0, right: -1, thick: 3.2, paper: "#f4ead5" },
  { left: 2.4, right: -1.6, thick: 3.4, paper: "#e7d3ab" },
  { left: -1.4, right: 1.8, thick: 3, paper: "#f1e2c4" },
  { left: 0.6, right: 0.6, thick: 6, paper: "#cf9f68" },
  { left: -2, right: 3, thick: 3.2, paper: "#f4ead5" },
  { left: 1.6, right: 0.2, thick: 3, paper: "#dcc393" },
  { left: 3, right: -1.4, thick: 3.2, paper: "#f1e2c4" },
  { left: 0.8, right: 2.2, thick: 3, paper: "#e7d3ab" },
] as const;
/** Half as wide as its top is, how high, and how much of its top is seen. */
export const POST = {
  ...{ half: 33, depth: 8 },
  tall: LETTERS.reduce((sum, { thick }) => sum + thick, 0),
} as const;

/** Each letter's right end, so much of it, turns from the lamp. */
const TURNS_FROM_LAMP = 9;

const letterArt = (
  { left, right, thick, paper }: (typeof LETTERS)[number],
  i: number,
) => {
  const y =
      LETTERS.slice(0, i).reduce((sum, over) => sum + over.thick, 0) -
      POST.tall,
    [from, to] = [-POST.half - left, POST.half + right];
  return `<path d="M${from} ${y}H${to}L${to + 0.4} ${y + thick}H${from + 0.4}Z" fill="${paper}" ${K} stroke-width="2.2" stroke-linejoin="round"/>
<path d="M${from + 2} ${y + 1.1}H${to - 2}" stroke="#fff" stroke-opacity=".45" stroke-width="0.9"/>
<path d="M${POST.half - TURNS_FROM_LAMP} ${y}H${to}L${to + 0.4} ${y + thick}H${POST.half - TURNS_FROM_LAMP}Z" fill="${INK}" opacity=".12"/>`;
};
const topArt = () => {
  const { half, tall, depth } = POST,
    back = half - 4;
  return `<path d="M${-half} ${-tall}L${-back} ${-tall - depth}H${back}L${half - 1} ${-tall}Z" fill="#fbf4e4" ${K} stroke-width="2.6" stroke-linejoin="round"/>
<path d="M${-back + 1} ${-tall - depth + 1}L-2 ${-tall - 3}L${back - 1} ${-tall - depth + 1}" fill="none" ${K} stroke-width="1.8" stroke-opacity=".5" stroke-linejoin="round"/>`;
};
const cord = (d: string) =>
  `<path d="${d}" fill="none" ${K} stroke-width="5"/><path d="${d}" fill="none" stroke="#c98a5a" stroke-width="2.6"/>`;
const stringArt = () => {
  const { tall, depth } = POST;
  return `${cord(`M17 0V${-tall}L15 ${-tall - depth}`)}
<g transform="translate(17 ${-tall + 5})"><path d="M0 0c-7-6-10-1-7 2s5 0 7-2c7-6 10-1 7 2s-5 0-7-2Z" fill="#c98a5a" ${K} stroke-width="1.8" stroke-linejoin="round"/>${cord("M0 1l-3 6M0 1l4 5")}</g>`;
};
export const paintPostBundle = () =>
  paintProp(
    "post-bundle",
    thinInk(LETTERS.map(letterArt).reverse().join("") + topArt() + stringArt()),
    10,
  );
