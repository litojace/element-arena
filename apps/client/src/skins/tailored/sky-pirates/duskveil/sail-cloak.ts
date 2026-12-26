import { DRESS_SLEEVES } from "../../../../champion-redesign/duskveil-dress";
import {
  dot,
  flat,
  group,
  line,
  mirrored,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { fadedOut } from "../../armhole";
import { shoulderCloth } from "../../bodice";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, headShade, seam, stitches } from "../../folds";
import { lit } from "../../glow";
import { FRONT } from "../../nova-vanguard/kit/cuts";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { GOLD } from "../kit/gold";
import { GHOST, INK, PATCH, ROPE, SAIL } from "./cloth";

/** As wide as the wraith's own skirts, and wider at the floor. */
const ROUND: Record<"front" | "side", Drape> = {
  front: drape([
    [106, 80, 120, 4],
    [121, 73, 127, 5],
    [140, 67, 133, 5.6],
    [163, 53, 147, 6.4],
  ]),
  side: drape([
    [106, 83, 116, 4],
    [121, 77.6, 122.6, 5],
    [140, 71, 131, 5.6],
    [163, 60, 147, 6.4],
  ]),
};
const TOP = 105;
/** Where the hem is torn: how low it hangs, round the body. */
const TORN: readonly Pt[] = [
  [-1, 156],
  [-0.84, 164],
  [-0.7, 155],
  [-0.5, 165],
  [-0.36, 159],
  [-0.2, 166],
  [-0.02, 156],
  [0.18, 165],
  [0.32, 158],
  [0.5, 166],
  [0.66, 156],
  [0.84, 164],
  [1, 157],
];
const at = (on: Drape, [u, v]: Pt): Pt => {
  const { x, y } = on.spot(Math.max(-1, Math.min(1, u)), v);
  return [x, y];
};
const f = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
/** A square of other cloth sewn over a hole. */
const patch = (on: Drape, u: number, v: number, turn: number) =>
  sewn(
    group(
      path("M-6 -5L5 -6L6 5L-5 6Z", PATCH.base, ' stroke-width="1.7"') +
        line("M-4 -3L3.6 -4", PATCH.light, 1.2, 0.8) +
        line(
          "M-6 -2H-8.6M-5.6 2H-8M6 -2H8.4M6 2H8.6M-2 -5.4V-8M2 -5.8V-8.4M-1.6 6V8.4M2 5.6V8",
          ROPE.deep,
          1.3,
        ),
      `rotate(${turn})`,
    ),
    on.spot(u, v),
  );
/** Eyelets round the neck, the rope it is hung by run through them. */
const bolted = (on: Drape, dir: RedesignView, c: number) => {
  const at = dir === "left" ? 110.6 : 119,
    run = on.level(at);
  return (
    line(run, INK, 7) +
    line(run, ROPE.base, 4.4) +
    `<path d="${run}" fill="none" stroke="${ROPE.deep}" stroke-width="4.4" stroke-linecap="butt" stroke-dasharray="1 3.4"/>` +
    (dir === "up"
      ? ""
      : sewn(
          line("M-2 2Q-6 9 -4 17M2 2Q6 8 5 14", INK, 5.6) +
            line("M-2 2Q-6 9 -4 17M2 2Q6 8 5 14", ROPE.base, 3.2) +
            dot(-4, 18, 2.8, 2.8, INK) +
            dot(-4, 18, 1.7, 1.7, ROPE.light) +
            dot(5, 15, 2.8, 2.8, INK) +
            dot(5, 15, 1.7, 1.7, ROPE.light) +
            dot(0, 0, 6.4, 6.4, INK) +
            dot(0, 0, 4.9, 4.9, GOLD.mid) +
            lit(
              flat(
                "M1.6 -3.2A3.4 3.4 0 1 0 3 1.8A2.8 2.8 0 0 1 1.6 -3.2Z",
                GHOST,
              ),
              GHOST,
            ),
          on.spot(c, at),
        ))
  );
};
export const sailCloak = (k: Kit, dir: RedesignView) => {
  const on = ROUND[dir === "left" ? "side" : "front"],
    c = FRONT[dir];
  const hem = TORN.map((spot) => at(on, spot)),
    edge = `M${hem.map(f).join("L")}`,
    top = smooth(on.along(TOP), false);
  return k.form(
    `${top}L${[...hem].reverse().map(f).join("L")}Z`,
    clothFill(k, "sail", SAIL, [60, 116, 140, 160]),
    [-0.7, -0.3, 0.34, 0.74]
      .map((u, i) =>
        fold(k, `s${i}`, on.down(u, 136, 170), 7, SAIL, { depth: 0.75 }),
      )
      .join("") +
      // The sail's own seams, cloth sewn to cloth.
      [-0.52, 0.02, 0.54]
        .map((u) => seam(on.down(u, 122, 160), SAIL, 1.3))
        .join("") +
      stitches(on.level(140), SAIL.deep, 1.2, 2.6) +
      // Another two behind, where a sail tears as well.
      (dir === "up"
        ? patch(on, 0.36, 137, -8) + patch(on, -0.3, 149, 14)
        : patch(on, c + 0.5, 145, 10) + patch(on, c - 0.42, 133, -12)) +
      lit(
        line(edge, GHOST, 6.4, 0.55) + line(edge, "#eafff6", 3.2, 0.95),
        GHOST,
      ) +
      headShade(k, SAIL, [108, 122]) +
      bolted(on, dir, c),
  );
};
type Cut = (typeof DRESS_SLEEVES)[keyof typeof DRESS_SLEEVES];
/** On the wraith's own wide sleeves, tied with rope at the end. */
const sleeve = (
  k: Kit,
  name: string,
  { cloth, edge, ends, cuff, light }: Cut,
) =>
  group(
    k.form(
      cloth,
      clothFill(k, name, SAIL, light),
      shoulderCloth(k, SAIL) +
        // Bright, but not lit: each lit part is one more layer to draw.
        line(cuff, GHOST, 6, 0.6) +
        line(cuff, "#eafff6", 3) +
        headShade(k, SAIL, [108, 122]),
      { outline: edge },
    ) + (ends?.map((run) => fadedOut(run, INK)).join("") ?? ""),
    "matrix(1 0 0 .95 0 5.9)",
  );
export const sailSleeves = ({ dir }: TailorView): TailoredLayers =>
  dir === "left"
    ? {
        armR: {
          keep: "M40 149H122V200H40Z",
          over: (k) => sleeve(k, "near", DRESS_SLEEVES.side),
        },
      }
    : {
        armR: {
          keep: "M100 149H180V200H100Z",
          over: (k) => sleeve(k, "r", DRESS_SLEEVES.front),
        },
        armL: {
          keep: "M100 149L20 149L20 200L100 200Z",
          over: (k) => mirrored(sleeve(k, "l", DRESS_SLEEVES.front)),
        },
      };
