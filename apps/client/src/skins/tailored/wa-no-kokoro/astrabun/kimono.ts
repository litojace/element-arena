import {
  dot,
  flat,
  group,
  line,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { paintedPampas } from "../../props/pampas-grass";
import type { Kit } from "../../types";
import type { Side } from "../haori";
import { kimono } from "../kimono";
import { bunko } from "../obi";
import { EVENING, INK, MOONLIT, PLUME, SHADE, STALK, VERMILION } from "./cloth";

/**
 * A kimono for the harvest moon: the full moon itself low on the skirt, with
 * pampas grass standing before it in the evening's blue.
 */
const CUT: Record<Side, string> = {
  front:
    "M84 106Q77 111 74.4 119.6Q71.4 133 71.4 148L66.6 167Q84 172.4 100 172.4Q116 172.4 133.4 167L128.6 148Q128.6 133 125.6 119.6Q123 111 116 106Z",
  side: "M87 106Q80 111 77 119.6Q73.6 133 73.6 148L69 167Q86 172.4 101.4 172.4Q117 172.4 134 167L129 148Q128.6 133 122.8 119.6Q120 111 113 106Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 80, 120, 5],
    [119.6, 74.4, 125.6, 6],
    [148, 71.4, 128.6, 6],
    [167, 66.6, 133.4, 5.4],
  ]),
  side: drape([
    [108, 84, 116, 5],
    [119.6, 77, 122.8, 6],
    [148, 73.6, 129, 6],
    [167, 69, 134, 5.4],
  ]),
};
/** The dusk that rises from the hem, as the dyer grades it. */
const dusk = (k: Kit) =>
  flat(
    "M20 146H180V180H20Z",
    k.linear(
      "dusk",
      [0, 148, 0, 171],
      [
        [0, "#aeb6ea", 0],
        [0.55, "#9aa5e2", 0.75],
        [1, "#6b79c8", 1],
      ],
    ),
  );
/** Where the moon stands, how far round. */
const MOON: Record<RedesignView, number> = { down: 0.4, left: 0.34, up: -0.44 };
const moon = (on: Drape, dir: RedesignView) => {
  const { x, y } = on.spot(MOON[dir], 159),
    at = [+x.toFixed(1), +y.toFixed(1)] as const;
  return (
    dot(...at, 9.6, 9.8, "#fff6cf", 0.5) +
    dot(...at, 7.6, 7.8, "#fff3b8") +
    dot(at[0] - 2, at[1] - 2.4, 1.6, 1.3, "#f1d98a") +
    dot(at[0] + 2.4, at[1] + 1.8, 1.2, 1, "#f1d98a")
  );
};
/** Each stem: how far round, how tall, which way it bows. */
const GRASS: Record<
  RedesignView,
  readonly (readonly [u: number, tall: number, way: 1 | -1])[]
> = {
  down: [
    [-0.84, 21, 1],
    [-0.66, 15, 1],
    [0.12, 19, 1],
    [0.8, 24, -1],
    [0.9, 15, -1],
  ],
  left: [
    [-0.86, 18, 1],
    [0.02, 19, 1],
    [0.7, 24, -1],
    [0.84, 15, -1],
  ],
  up: [
    [-0.86, 24, 1],
    [-0.72, 15, 1],
    [0.18, 16, 1],
    [0.5, 24, 1],
    [0.88, 18, -1],
  ],
};
const COLORS = { ...PLUME, stalk: STALK };
const grass = (on: Drape, dir: RedesignView) =>
  GRASS[dir]
    .map(([u, tall, way]) => {
      const { x, y } = on.spot(u, 170);
      return paintedPampas([x, y] as Pt, tall, way, COLORS);
    })
    .join("");
export const robe = kimono({
  cloth: MOONLIT,
  cut: CUT,
  on: ROUND,
  waist: 145,
  foot: 168,
  lining: VERMILION.base,
  neck: "#ffffff",
  ink: INK,
  shade: SHADE,
  collar: {
    cloth: EVENING,
    worked: (lineAt) => line(lineAt(0.42), VERMILION.base, 1.3),
  },
  obi: {
    cloth: EVENING,
    cord: [VERMILION.base, VERMILION.light, INK],
    ink: INK,
    from: 131.6,
    to: 144.8,
    woven: (on) =>
      line(on.level(134.4) + on.level(143.6), EVENING.light, 1, 0.7),
  },
  dyed: (k, on, dir) => dusk(k) + moon(on, dir) + grass(on, dir),
  edged: (on) => line(on.level(167.4), VERMILION.base, 2.2),
});
export const bow = (dir: "left" | "up") => (k: Kit) =>
  group(
    bunko(k, {
      cloth: EVENING,
      lining: VERMILION.base,
      at: [0, 0],
      wide: dir === "left" ? 0.5 : 0.8,
    }),
    dir === "left"
      ? "translate(128 135) scale(.72)"
      : "translate(100 135) scale(.8)",
  );
