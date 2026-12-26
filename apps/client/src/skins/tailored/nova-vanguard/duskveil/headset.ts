import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { corpsStar } from "../kit/light";
import { CHANNEL, DUSK, ECHO, INK, SILVER } from "./cloth";

/** The band over the hood, from cup to cup. */
const OVER: Record<RedesignView, string> = {
  down: "M55.6 90Q57 70 72 59Q86 52.6 100 52.6Q114 52.6 128 59Q143 70 144.4 90",
  left: "M114 90Q113.6 62 109.4 43.8",
  up: "M55.6 90Q57 70 72 59Q86 52.6 100 52.6Q114 52.6 128 59Q143 70 144.4 90",
};
const band = (d: string) =>
  [
    [INK, 9.4],
    [SILVER.mid, 6.4],
    [SILVER.lit, 1.5],
  ]
    // Its ends are cut square: over the hood's ridge it goes on out of sight.
    .map(
      ([color, wide]) =>
        `<path d="${d}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="butt"/>`,
    )
    .join("");
/** An ear cup with the corps star on it, seen `wide`. */
const cup = (wide: number) =>
  group(
    path(
      "M-11 -13Q0 -18 11 -13Q14 0 11 13Q0 18 -11 13Q-14 0 -11 -13Z",
      DUSK.base,
      "",
    ) +
      line("M-8 -10.6Q0 -14 8 -10.6", DUSK.light, 1.6) +
      lit(
        `<circle r="8.4" fill="none" stroke="${ECHO}" stroke-width="1.9"/>`,
        ECHO,
      ) +
      corpsStar(6, ECHO, CHANNEL),
    `scale(${wide} 1)`,
  );
/** The ring aerial on one cup: it hears what the beacon hears back. */
const aerial = (wide: number) =>
  line("M0 -12V-24", INK, 5.4) +
  line("M0 -12V-24", SILVER.mid, 2.8) +
  group(
    `<circle r="9" fill="none" stroke="${INK}" stroke-width="6.4"/><circle r="9" fill="none" stroke="${SILVER.mid}" stroke-width="3.4"/>` +
      line("M-7.8 -4.4A9 9 0 0 1 -1 -9", SILVER.lit, 1.3) +
      lit(dot(0, 0, 3, 3, ECHO), ECHO),
    `translate(0 -33) scale(${wide} 1)`,
  );
export const headset = (_: Kit, dir: RedesignView) => {
  if (dir === "left")
    return (
      band(OVER.left) + group(aerial(0.7) + cup(0.92), "translate(114 94)")
    );
  // The aerial is on its left ear: the viewer's right in front.
  const on = (x: number, tall: boolean) =>
    group((tall ? aerial(0.9) : "") + cup(0.6), `translate(${x} 94)`);
  return band(OVER[dir]) + on(53, dir === "up") + on(147, dir === "down");
};
