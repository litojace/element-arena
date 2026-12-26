import { group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { rivets } from "../../armor/steel";
import { MALLET } from "../../stars-stripes/props/mallet-paw";
import { stood } from "../../alma-mexicana/held";
import { CHROME, INK, RUBBER } from "../props/paint";
import { LILAC, PINK } from "./cloth";

const R = 12.6;
const circle = (r: number) =>
  `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;
/** The ring it steps through, small and open: a pink light runs round inside. */
const RING =
  line(circle(R), INK, 11.6) +
  line(circle(R), CHROME.deep, 8.6) +
  line(circle(R), CHROME.base, 6.6) +
  line(circle(R + 1.6), CHROME.edge, 1.3, 0.9) +
  line(circle(R - 4.4), INK, 3.6) +
  line(circle(R - 4.4), PINK, 8, 0.4) +
  line(circle(R - 4.4), PINK, 2.4) +
  rivets(
    CHROME,
    [45, 135, 225, 315].map((a) => {
      const turn = (a * Math.PI) / 180;
      return [Math.cos(turn) * R, Math.sin(turn) * R] as const;
    }),
    1.5,
  );
export const ringStaff = (dir: RedesignView) => () =>
  stood(MALLET[dir], (long) => {
    const pole = `M0 0V${-long + R}`;
    return (
      line(pole, INK, 8.4) +
      line(pole, LILAC.base, 5.6) +
      line(`M-1.3 -4V${-long + R + 4}`, LILAC.edge, 1.3, 0.9) +
      line("M0 1V-6M0 -13V-24", INK, 10.4) +
      line("M0 .6V-5.6M0 -13.6V-23.4", RUBBER.base, 7.4) +
      line(`M0 ${-long + R + 5}V${-long + R + 1}`, INK, 12) +
      line(`M0 ${-long + R + 4.6}V${-long + R + 1}`, CHROME.base, 8.8) +
      group(RING, `translate(0 ${-long})`)
    );
  });
