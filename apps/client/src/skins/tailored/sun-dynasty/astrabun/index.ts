import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { sewn, type Drape } from "../../drape";
import { LONG } from "../../hua-yun/middle-jacket";
import { sash } from "../../hua-yun/sash";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { Kit, TailoredCostume } from "../../types";
import { circlet } from "../circlet";
import { CARNELIAN, GILT, GOLD, LINEN, TURQUOISE } from "../metal";
import { lotusSceptre } from "../props/lotus-sceptre";
import { waterLily } from "../props/water-lily";
import { tunic } from "../tunic";
import { collared } from "../worn-collar";
import { INK, LOTUS, SEA } from "./cloth";

const LENGTH = 0.44;
const { front, hold, holdSide } = ARM_POSES.astrabun;
const sleeves = pairOfSleeves(
  {
    fabric: LINEN,
    ink: INK,
    ease: [2.6, 4, 5],
    cuff: { fabric: GILT, share: 0.2, line: TURQUOISE },
  },
  {
    front: endingAt(hold!, LENGTH),
    left: endingAt(front, LENGTH),
    near: endingAt(holdSide!, LENGTH),
  },
);
/** The sceptre stands where its mallet would, in the same closed paw. */
const FRONT = { foot: [130, 169], head: [163, 105] } as const;
const SCEPTRE: Record<RedesignView, { foot: Pt; head: Pt }> = {
  down: FRONT,
  left: { foot: [111, 157.4], head: [38, 129] },
  // Its arm is mirrored from behind.
  up: FRONT,
};
/** A row of open lotus along the hem: petals on an arc, seen from the side. */
const petals = [-58, -30, 0, 30, 58]
  .map(
    (turn) =>
      `<path d="M0 0Q-2.6 -4 0 -8Q2.6 -4 0 0Z" transform="rotate(${turn})"/>`,
  )
  .join("");
const flower = `<g fill="${LOTUS.base}" stroke="${LOTUS.deep}" stroke-width=".9">${petals}</g>${flat("M-4 0Q0 3 4 0Q0 -2.4 -4 0Z", SEA.deep)}`;
const hemRow = (on: Drape) =>
  line(on.level(164.4), SEA.deep, 5) +
  line(on.level(164), SEA.base, 3.4) +
  line(on.level(152.6), GOLD.base, 1.7) +
  [-0.86, -0.52, -0.18, 0.18, 0.52, 0.86]
    .map((u) => sewn(flower, on.spot(u, 161.4), 0.92))
    .join("");
const robe = (dir: RedesignView) => (k: Kit) => {
  let cloth: Drape | undefined;
  const worn = tunic(k, dir, {
    cloth: LINEN,
    ink: INK,
    cut: LONG,
    foot: 166,
    worn: (_, on) => {
      cloth = on;
      return hemRow(on);
    },
  });
  return (
    worn +
    sash(k, cloth!, dir, { cloth: SEA, from: 136, to: 143.4, tip: GOLD.base })
  );
};
/** Lotus on the circlet: an open one on the brow, a bud at each side of it. */
const DIADEM: Record<
  RedesignView,
  readonly (readonly [at: Pt, size: number, turn: number])[]
> = {
  down: [
    [[80, 69], 0.6, -16],
    [[120, 69], 0.6, 16],
    [[100, 68], 0.94, 0],
  ],
  left: [
    [[92, 68], 0.6, 6],
    [[68, 70], 0.86, -12],
  ],
  up: [[[100, 86], 0.6, 0]],
};
/**
 * Astrabun "Lotus Sceptre": the lady of the palace pool in white linen with a
 * hem of lotus, a lotus diadem, and a sceptre with one in full bloom.
 */
export const ASTRABUN: TailoredCostume = {
  heldOff: true,
  onShoulders: true,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view),
      at = SCEPTRE[dir];
    return {
      ...worn,
      armR: {
        ...worn.armR,
        under: (k) =>
          slungProp(
            "lotus-sceptre",
            lotusSceptre(k, { ...at, size: 1.06 }, LOTUS, INK),
          ),
      },
      ...collared(dir, robe(dir), {
        rows: [TURQUOISE, "#fff3d6", LOTUS.base],
        drops: CARNELIAN,
        ink: INK,
        weight: LOTUS.base,
      }),
      head: {
        over: (k) =>
          circlet(k, dir, { ink: INK, inlay: TURQUOISE }) +
          DIADEM[dir]
            .map(([spot, size, turn], i) =>
              waterLily(k, `diadem${i}`, {
                at: spot,
                size,
                turn,
                tones: LOTUS,
                ink: INK,
              }),
            )
            .join(""),
      },
    };
  },
};
