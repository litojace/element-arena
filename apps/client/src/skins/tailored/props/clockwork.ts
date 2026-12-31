import { dot, group, line, path } from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/** Brass clockwork, drawn round (0, 0): a toothed wheel and a wind-up key. */
export const BRASS = {
  lit: "#fff3b0",
  base: "#f2b93b",
  deep: "#a5661a",
  ink: "#4d2c0a",
};
const n = (v: number) => +v.toFixed(2);
/** A wheel's outline: its teeth are square, a little narrower at the tip. */
export const toothed = (r: number, teeth: number, tall = r * 0.24) => {
  const step = (Math.PI * 2) / teeth,
    at = (a: number, far: number) =>
      `${n(Math.sin(a) * far)} ${n(-Math.cos(a) * far)}`;
  return `${Array.from({ length: teeth }, (_, i) => {
    const a = i * step;
    return `${i ? "L" : "M"}${at(a - step * 0.27, r - tall)}L${at(a - step * 0.17, r)}L${at(a + step * 0.17, r)}L${at(a + step * 0.27, r - tall)}`;
  }).join("")}Z`;
};
const brass = (k: Kit, name: string, r: number) =>
  k.linear(
    name,
    [n(-r * 0.7), n(-r * 0.8), n(r * 0.6), n(r * 0.8)],
    [
      [0, BRASS.lit],
      [0.45, BRASS.base],
      [1, BRASS.deep],
    ],
  );
/** A wheel with an open middle on a dark hub. */
export const gear = (k: Kit, name: string, r: number, teeth = 8) =>
  path(
    toothed(r, teeth),
    brass(k, name, r),
    ` stroke="${BRASS.ink}" stroke-width="1.6"`,
  ) +
  `<circle r="${n(r * 0.5)}" fill="none" stroke="${BRASS.deep}" stroke-width="1.3"/>` +
  dot(0, 0, n(r * 0.3), n(r * 0.3), BRASS.ink) +
  dot(n(-r * 0.09), n(-r * 0.1), n(r * 0.1), n(r * 0.1), BRASS.lit);

/** The key: two round wings on a stem, `narrow` as it turns away. */
const WING =
  "M1 -2.6Q4.4 -3.4 6 -6.4Q8.4 -9.8 12.6 -9.4Q19.4 -8.4 19.4 0Q19.4 8.4 12.6 9.4Q8.4 9.8 6 6.4Q4.4 3.4 1 2.6Z";
export const windUpKey = (k: Kit, narrow = 1) => {
  const wing = (way: 1 | -1) =>
    group(
      `<path fill-rule="evenodd" d="${WING}M9.4 0A3 3.2 0 1 0 15.4 0A3 3.2 0 1 0 9.4 0Z" fill="${brass(k, "wing", 15)}" stroke="${BRASS.ink}" stroke-width="1.9"/>` +
        line("M7.4 -6Q10 -8.2 14 -7", BRASS.lit, 1.3, 0.95),
      `scale(${way} 1)`,
    );
  return group(
    wing(-1) +
      wing(1) +
      path(
        "M-3.4 -3.6Q0 -5.4 3.4 -3.6V3.6Q0 5.4 -3.4 3.6Z",
        BRASS.base,
        ` stroke="${BRASS.ink}" stroke-width="1.7"`,
      ) +
      line("M-1.4 -2.6V2", BRASS.lit, 1.2),
    `scale(${narrow} 1)`,
  );
};
