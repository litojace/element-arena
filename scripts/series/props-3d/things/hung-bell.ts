/** The ship's bell beside the last door of episode 4: on a bracket on its left
 *  post, rung by the cord at its clapper. In the door's own cm. */
import { along, ball, lathe, rod, turned, type Spot } from "../engine/mesh";
import type { Look, Mark, Piece } from "../engine/thing";
import { BRASS } from "./roof-set";
import { snowOn } from "./snow";

const STEEL: Look = {
    ...{ flat: "#59617a", light: "#7c86a2", shade: "#3e4458" },
    ...{ shadeAt: 0.02, lightAt: 0.66, soft: 0.14 },
  },
  CORD: Look = {
    ...{ flat: "#dcc48f", shade: "#ab8a55", light: "#f1e0b6" },
    ...{ shadeAt: 0, lightAt: 0.7, soft: 0.2 },
  },
  BELL: Look = {
    ...{ flat: "#d99b35", shade: "#865616", light: "#ffe9a6" },
    ...{ shadeAt: 0.06, lightAt: 0.7, soft: 0.24, inside: "#4c300c" },
  };
/** The post's outer side, which holds its bracket. */
const WALL = -46;
/** The bell hangs from this hook. */
const HOOK: Spot = [WALL - 20, 138, -4];
/** What it does now. */
export interface BellNow {
  /** About its hook, in degrees: its mouth to our left. */
  swings?: number;
  /** Its cord hangs, or a mitt has it and the film draws it from the clapper
   *  (the grip `clapper`) to that mitt. */
  cord?: "hangs" | "held";
}
/** About the hook, `down` from it, swung so far. */
const swung = (swings: number) => {
  const turn = turned({ z: swings });
  return (spot: Spot): Spot => {
    const [x, y, z] = turn(spot);
    return [HOOK[0] + x, HOOK[1] + y, HOOK[2] + z];
  };
};
/** Its outline, from its middle: up its inside, then down its outside. */
type Outline = readonly (readonly [out: number, up: number])[];
const INSIDE: Outline = [
    [0, -4.4],
    [3, -4.8],
    [7.4, -9],
    [9.4, -20],
    [12, -25.6],
  ],
  /** Its lip, its waist, and round its shoulder to the top. */
  OUTSIDE: Outline = [
    [13.4, -25.6],
    ...along(12, (k): readonly [number, number] => [
      9.3 + 4.1 * (1 - k) ** 2.2,
      -25.6 + 14 * k,
    ]),
    ...along(14, (k): readonly [number, number] => {
      const a = (k * Math.PI) / 2;
      return [9.3 * Math.cos(a) ** 0.9, -11.6 + 9.3 * Math.sin(a)];
    }),
  ];
const CLAPPER = 28,
  CORD_ENDS = 78;
export function bell({ swings = 0, cord = "hangs" }: BellNow): Piece[] {
  const swing = swung(swings),
    // (The clapper is a little behind, and the cord's end hardly swings.)
    lags = swung(swings * 0.7),
    top = lags([0, -CLAPPER - 2, 0]),
    end = swung(swings * 0.18)([0, -CORD_ENDS, 0]);
  const [x, y, z] = HOOK;
  const strut = (name: string, line: readonly Spot[]): Piece => ({
    ...{ name, body: "bracket", look: STEEL, mesh: rod(line, 1.5) },
  });
  return [
    strut("arm", [
      [x - 4, y + 1.6, z],
      [WALL, y + 1.6, z],
    ]),
    strut("brace", [
      [x + 4, y + 1.6, z],
      [WALL, y - 11, z],
    ]),
    snowOn("snow on the bracket", [x - 2, x + 15], [z - 1.5, z + 1.5], y + 3, {
      ...{ high: 3.4, hangs: 1, past: 0.8 },
    }),
    {
      ...{ name: "hook", look: STEEL, place: swing },
      mesh: rod(
        Array.from({ length: 20 }, (_, i): Spot => {
          const a = (i / 20) * 2 * Math.PI;
          return [2 * Math.sin(a), 2 * Math.cos(a) - 1, 0];
        }),
        0.7,
        { ring: true, round: 8 },
      ),
    },
    {
      ...{ name: "bell", look: BELL, place: swing },
      mesh: lathe([...INSIDE, ...OUTSIDE]),
    },
    {
      ...{
        name: "clapper",
        look: { ...BRASS, flat: "#7a5018", shade: "#4c300c" },
      },
      ...{ place: lags, mesh: ball([3.2, 3.2, 3.2], [0, -CLAPPER, 0]) },
    },
    ...(cord === "hangs"
      ? [
          {
            ...{ name: "cord", look: CORD },
            mesh: rod(
              along(26, (k): Spot => {
                const sags = 1.2 * Math.sin(k * 2 * Math.PI);
                return [
                  top[0] + (end[0] - top[0]) * k ** 1.3 + sags,
                  top[1] + (end[1] - top[1]) * k,
                  top[2],
                ];
              }),
              (k) => (k > 0.93 ? 1.7 : 1),
              { round: 10 },
            ),
          },
        ]
      : []),
  ];
}
export const bellMarks = ({ swings = 0 }: BellNow): Mark[] =>
  (
    [
      [10.35, -18.6],
      [9.8, -14.4],
    ] as const
  ).map(([half, y]) => ({
    ...{ on: "bell", color: "#7a4a12", wide: 0.9, much: 0.75 },
    line: along(49, (k) => {
      const a = k * 2 * Math.PI;
      return swung(swings)([half * Math.sin(a), y, half * Math.cos(a)]);
    }),
  }));

/** Where a mitt or the film takes hold of it. */
export const bellGrips = ({ swings = 0 }: BellNow) => ({
  ...{ bell: HOOK, clapper: swung(swings * 0.7)([0, -CLAPPER - 2, 0]) },
  cord: swung(swings * 0.18)([0, -CORD_ENDS + 6, 0]),
});
