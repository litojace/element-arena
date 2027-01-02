import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import type { TailoredCostume, TailoredLayers } from "../../types";
import { wraithCrook, wraithSleeves } from "../../wraith";
import { crescent } from "../crescent";
import { moonLamp } from "../props/moon-lamp";
import { starPath } from "../star";
import { tallCap, type CapFit } from "../tall-cap";
import { collared } from "../worn-collar";
import { DUSK, INK, MOONLIGHT, SILVER, WOOD } from "./cloth";
import { robe, sleeve } from "./robe";

const silver = { lit: SILVER.light, base: SILVER.base };
const lamp = (dir: RedesignView): TailoredLayers => {
  const crook = wraithCrook(dir);
  return {
    tail: {
      keep: "",
      over: (k) =>
        line(crook, INK, 7.4) +
        line(crook, WOOD.base, 4.2) +
        line("M155 124Q159 101 169 95", WOOD.lit, 1.6) +
        slungProp(
          "moon-lamp",
          moonLamp(k, [179, 99], INK, { silver, light: MOONLIGHT }),
        ),
    },
  };
};
/** The cap stands over the hood's tip, which it takes in. */
const FIT: CapFit = {
  shape: {
    down: "M70 60C70.6 47 75.4 35 78 28Q80.4 22.4 87.4 21.6Q102 20 116.6 21.8Q123 22.8 124.8 28.4C127.4 36 131.8 47 132.4 59",
    left: "M65.6 62C66.6 48 72.4 35 75.6 27.6Q78.4 22 85 21.6Q100 20.4 115 23.4Q121 24.8 122 30C124 41 128.6 50 130 62",
    up: "M67.6 59C68.2 47 72.6 36 75.2 28.4Q77 22.8 83.4 21.8Q98 20 112.6 21.6Q119.6 22.4 122 28C124.6 35 129.4 47 130 60",
  },
  foot: (dir) =>
    dir === "left"
      ? [
          [56, 63],
          [80, 57],
          [98, 56.6],
          [116, 59],
          [138, 66],
        ]
      : dir === "up"
        ? [
            [60, 59],
            [82, 65],
            [100, 66.4],
            [118, 65],
            [140, 60],
          ]
        : [
            [60, 64],
            [82, 57.4],
            [100, 56],
            [118, 57],
            [140, 63],
          ],
};
const SKY: Record<RedesignView, string> = {
  down: starPath([84, 42], 3) + starPath([117, 43], 3) + starPath([92, 28], 2),
  left: starPath([107, 34], 2.8) + starPath([116, 48], 2.6),
  up:
    starPath([98, 37], 4) + starPath([82, 48], 2.6) + starPath([116, 47], 2.6),
};
const MOON = { down: [101, 38, 0.8], left: [82, 41, 0.6] } as const;
/**
 * Duskveil "Moon Vizier": the king's vizier for the hours of the night, in the
 * long robe of that office, a tall cap and a lamp like the young moon.
 */
export const DUSKVEIL: TailoredCostume = {
  heldOff: true,
  onShoulders: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...lamp(dir),
      ...wraithSleeves(view, sleeve, INK),
      ...collared(
        dir,
        robe(dir),
        {
          rows: ["#7fc0ff", "#ffffff", "#8f7fe8"],
          drops: MOONLIGHT,
          ink: INK,
          weight: MOONLIGHT,
        },
        true,
      ),
      head: {
        keep: "M-20 50H220V220H-20Z",
        over: (k) =>
          tallCap(k, dir, {
            cloth: DUSK,
            band: SILVER,
            ink: INK,
            fit: FIT,
            worn: () => flat(SKY[dir], MOONLIGHT),
          }) +
          (dir === "up"
            ? ""
            : `<g transform="translate(${MOON[dir][0]} ${MOON[dir][1]}) scale(${MOON[dir][2]} .86)">${crescent(INK, silver)}</g>`),
      },
    };
  },
};
