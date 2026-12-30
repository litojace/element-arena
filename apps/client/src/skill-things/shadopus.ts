/** Shadopus's skills, each the arm or the ink its fight draws
 * (skill-fx/shadopus, ultimate-fx/kraken-grasp). */
import { CHARACTERS } from "@arena/shared";
import { TAU } from "../fx-kits";
import { INK } from "../skill-fx/shadopus/ink";
import { blotAt } from "../skill-fx/shadopus/ink-jet";
import { krakenArm, type ArmPose } from "../ultimate-fx/kraken-arm";
import { egg, sign } from "./emblems";
import { fought } from "./fight-pen";
import type { Thing } from "./kit";
import { at, far, glow, lin, oval, path, sky, stroke, within } from "./paint";

/** Its deep: violet, a paler light far off. */
const deep = (x = 14, y = 4, strength = 0.6) =>
  sky(["#7a5bd0", "#4b3099", "#1f1052"], "#d9b8ff", x, y, strength);
const bed = (y: number, top: string, foot: string) =>
  far(`M-2 ${y}Q12 ${y - 5} 26 ${y - 1}T66 ${y - 2}V66H-2Z`, top, foot);

const COLOR = CHARACTERS.shadopus.color;
const ARM_EDGE = "#140a28";

const REST: ArmPose = {
  x: 0,
  y: 0,
  toward: 0,
  long: 100,
  wide: 11,
  rise: 0,
  bend: 0,
  sway: 0,
  sunk: 0,
};
const arm = (pose: Partial<ArmPose>) =>
  fought(ARM_EDGE, (g) => krakenArm(g, { ...REST, ...pose }, COLOR, 1, true));

/** A cloud of ink, billow on billow. */
const CLOUD =
  egg(22, 21, 10.5, 9.5) +
  egg(40, 18, 12, 11) +
  egg(13, 33, 9, 8.5) +
  egg(52, 32, 9, 9) +
  egg(32, 32, 16, 14) +
  egg(20, 44, 11, 9) +
  egg(44, 44, 11.5, 9.5) +
  egg(32, 47, 10, 8.5);
/** Light from above on the shoulder of each, and the billow under it. */
const SHOULDERS = [
  [22, 21, 10.5, 9.5],
  [40, 18, 12, 11],
  [13, 33, 9, 8.5],
  [52, 32, 9, 9],
  [32, 32, 15, 13],
  [20, 45, 10.5, 8],
  [44, 45, 11, 8.5],
] as const;
const billow = ([x, y, rx, ry]: (typeof SHOULDERS)[number]) =>
  path(egg(x - 0.4, y - 0.6, rx * 0.88, ry * 0.86), "#6a4bc0") +
  path(egg(x + 0.6, y + 2, rx * 0.88, ry * 0.8), "#2f1a60");

/** A blot of ink thrown up to the right, `grow` past its edge. */
const blot = (grow: number) =>
  Array.from({ length: 120 }, (_, i) => {
    const a = (i / 120) * TAU,
      far = blotAt(a, 2) * 9.4 + grow;
    return {
      x: 24 + Math.cos(a - Math.PI / 4) * far,
      y: 40 + Math.sin(a - Math.PI / 4) * far,
    };
  });
/** Drops that came off it: where, and how big. */
const DROPS = [
  [52, 17, 2.6],
  [36, 11, 1.8],
  [55, 33, 2],
] as const;

/** A pool of its ink on the floor. */
const inkPool = (x: number, y: number, rx: number, ry: number) =>
  path(oval(x, y, rx, ry), "#8f78e6") +
  path(oval(x, y + 0.4, rx - 1, ry - 0.9), "#1c1038");
/** What comes up out of such a pool: its near side lies over their feet. */
const outOf = (
  [x, y, rx, ry]: readonly [number, number, number, number],
  arms: string,
) =>
  inkPool(x, y, rx, ry) +
  arms +
  within(
    oval(x, y + 0.4, rx - 1, ry - 0.9),
    path(
      `M${x - rx} ${y}Q${x} ${y + ry * 0.8} ${x + rx} ${y}V${y + 12}H${x - rx}Z`,
      "#1c1038",
    ),
  );

/** The fan of Ink Strike: where it opens from, how far, and each arm's way. */
const FROM = { x: 17, y: 52 },
  SPREAD = 46;
const FAN = [-1.8, -1.42, -1.03, -0.64, -0.26];
/** The web between them, drawn in from arm to arm. */
const onFan = (way: number, out: number) =>
  `${(FROM.x + Math.cos(way) * SPREAD * out).toFixed(1)} ${(FROM.y + Math.sin(way) * SPREAD * out).toFixed(1)}`;
const WEB = `M${FROM.x} ${FROM.y}L${onFan(FAN[0]!, 0.86)}${FAN.slice(1)
  .map((way, i) => `Q${onFan((way + FAN[i]!) / 2, 0.62)} ${onFan(way, 0.86)}`)
  .join("")}Z`;

export const SHADOPUS: Record<string, Thing> = {
  // One thick arm cracking like a whip, its tip in a curl.
  "Tentacle Lash": {
    el: "shadow",
    scene: () => deep(46, 8, 0.65) + bed(52, "#5a3cae", "#23125a"),
    draw: () =>
      outOf(
        [18, 55, 15, 5],
        at(
          17.5,
          53,
          0,
          0.3,
          arm({ toward: -1.8, long: 385, wide: 32, curl: 6.3, suckers: 1 }),
        ),
      ),
  },
  // The jet where it bursts: a glossy blot thrown onward, drops past its drips.
  "Ink Jet": {
    el: "shadow",
    scene: () => deep(50, 8, 0.8) + bed(50, "#6a4bc0", "#2a1766"),
    draw: () =>
      fought(ARM_EDGE, (g) => {
        g.fillStyle(0xb9a2ff).fillPoints(blot(1), true);
        g.fillStyle(INK.body).fillPoints(blot(0), true);
        for (const [x, y, r] of DROPS)
          g.fillStyle(0xb9a2ff)
            .fillCircle(x, y, r + 0.8)
            .fillStyle(INK.body)
            .fillCircle(x, y, r);
      }) +
      // Wet: the light lying along it.
      stroke("M14.500 42C14 35 19 30 26 29", "#5a3fae", 3) +
      stroke(
        "M15.500 37C17 33.500 19.500 31.500 22.500 30.700",
        "#e6dcff",
        1.4,
      ),
  },
  // Its arms thrown out in a fan, its dark web stretched between them.
  "Ink Strike": {
    el: "shadow",
    size: 0.92,
    scene: () => deep(52, 6, 0.7) + bed(54, "#5a3cae", "#23125a"),
    draw: () =>
      outOf(
        [18, 52, 15.5, 8],
        path(
          WEB,
          lin(["#5b3bb4", "#331b78"], [1, 0, 0, 1]),
          `stroke="${ARM_EDGE}" stroke-width="1.3" stroke-linejoin="round"`,
        ) +
          FAN.map((toward, i) =>
            at(
              FROM.x,
              FROM.y,
              0,
              0.27,
              arm({
                toward,
                long: SPREAD / 0.27,
                wide: 23,
                bend: Math.abs(i - 2) * -0.1,
                suckers: i < 2 ? 1 : -1,
              }),
            ),
          ).join(""),
      ),
  },
  // A cloud of ink, two eyes alight in it.
  "Ink Cloud": {
    el: "shadow",
    scene: () => deep(32, 26, 0.9) + bed(52, "#6a4bc0", "#2a1766"),
    draw: () =>
      sign(
        CLOUD,
        lin(["#3a2470", "#241446", "#160b30"], [0.2, 0, 0.5, 1]),
        "#120824",
        SHOULDERS.map(billow).join(""),
      ) +
      [23, 41]
        .map(
          (x) =>
            glow(x, 35, 9, "#a98bff", 0.7, 8) +
            path(oval(x, 35, 5.6, 5), "#e6dcff") +
            path(oval(x, 35, 3.6, 3.2), "#ffffff"),
        )
        .join(""),
  },
  // Great arms up out of the ink, closing like a fist.
  "Kraken Grasp": {
    el: "shadow",
    scene: () => deep(32, 14, 0.75) + bed(46, "#5f41b4", "#23125a"),
    draw: () =>
      outOf(
        [32, 51, 28, 7],
        [
          { x: 23, y: 48, s: -1, long: 290, wide: 22 },
          { x: 41, y: 48, s: 1, long: 290, wide: 22 },
          { x: 14, y: 50, s: -1, long: 325, wide: 26 },
          { x: 50, y: 50, s: 1, long: 325, wide: 26 },
        ]
          .map(({ x, y, s, long, wide }) =>
            at(
              x,
              y,
              0,
              0.21,
              arm({
                toward: s < 0 ? 0 : Math.PI,
                long,
                wide,
                rise: 1.98,
                bend: 3.3,
              }),
            ),
          )
          .join(""),
      ),
  },
};
