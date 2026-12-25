import { type Pt } from "../../../../champion-redesign/kit";
import {
  bambooRod,
  starLantern,
  type LanternPlace,
} from "../../props/star-lantern";
import { type Kit, type TailoredLayers, type TailorView } from "../../types";

const POLE: Record<TailorView["dir"], { lantern: LanternPlace; foot: Pt }> = {
  down: { lantern: { x: 14, y: 76, r: 21, lean: -10 }, foot: [90, 156] },
  left: {
    lantern: { x: 180, y: 50, r: 21, facing: 0.9, lean: 12 },
    foot: [100, 150],
  },
  up: { lantern: { x: 186, y: 76, r: 21, lean: 10 }, foot: [100, 164] },
};
/** The lantern on its rod, slung over the shoulder that the tail leaves free. */
export const slung = (dir: TailorView["dir"]) => (k: Kit) => {
  const { lantern, foot } = POLE[dir];
  return (
    bambooRod(foot, [lantern.x, lantern.y], 3.6) +
    starLantern(k, "star", lantern)
  );
};

/**
 * The lantern carried out in front in the arm the tail and the casts leave
 * free: where the paw is, where the star hangs from there, and how far the
 * drawing is turned back on an arm drawn to be raised.
 */
interface Carried {
  paw: Pt;
  star: Pt;
  r: number;
  turn?: number;
  facing?: number;
}
const carried =
  ({ paw, star, r, turn = 0, facing = 1 }: Carried) =>
  (k: Kit) => {
    const [x, y] = star,
      long = Math.hypot(x, y);
    const grip: Pt = [(-x / long) * 12, (-y / long) * 12];
    return `<g transform="translate(${paw[0]} ${paw[1]})${turn ? ` rotate(${turn})` : ""}">${
      bambooRod(grip, star, 4) + starLantern(k, "star", { x, y, r, facing })
    }</g>`;
  };
/** Where the slung lantern's candle burns in the picture (creature-design.ts, FRAME). */
export const slungCandle = (dir: "down" | "left") => {
  const { x, y } = POLE[dir].lantern;
  return { x: 100 + (x - 100) * 0.86, y: 172 + (y - 172) * 0.86 };
};
/**
 * In profile the far arm would swing the star up behind the head in a cast:
 * the rod is stuck through the sash instead, and goes with the body.
 */
export const tuckedLantern = carried({
  paw: [71, 151],
  star: [-54, -20],
  r: 24,
  facing: 0.92,
});
/** How far a raised arm is turned back (IN_PAWS, raised-arm.ts). */
const RAISED_TURN = 95;
/** From the front and from behind: in the paw. */
export const lanternArm = ({ dir, arms }: TailorView): TailoredLayers => {
  if (dir === "left") return {};
  const way = dir === "up" ? 1 : -1,
    raised = arms === "raised";
  return {
    [dir === "up" ? "armR" : "armL"]: {
      under: carried({
        paw: [100 + way * (raised ? 16 : 32), 151],
        star: [way * 48, -50],
        r: 25,
        turn: raised ? way * RAISED_TURN : 0,
      }),
    },
  };
};
