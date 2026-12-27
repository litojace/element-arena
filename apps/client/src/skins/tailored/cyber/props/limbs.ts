import {
  bars,
  group,
  line,
  type Pt,
  type SpinePoint,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate, type Steel } from "../../armor/steel";
import type { SleevedArm } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { CHROME, enamel, INK, RUBBER } from "./paint";

const n = (v: number) => +v.toFixed(1);
/** The hose of an arm between its joints, as far down as its cuff begins. */
const ribsTo = (share: number) => (spots: readonly SpinePoint[]) => {
  const cuffFrom = (spots.length - 1) * (1 - share);
  const rounds = bars(
    spots.filter((_, i) => i > 1 && i % 2 === 0 && i < cuffFrom - 1),
  );
  return line(rounds, RUBBER.deep, 2.2) + line(rounds, RUBBER.light, 0.7, 0.7);
};
/** The chrome ring its paw turns in. */
const wristRing = ({ x, y, half, dx, dy }: SpinePoint) => {
  const [mx, my] = [x - dx * 0.6, y - dy * 0.6];
  const d = `M${n(mx - dy * half)} ${n(my + dx * half)}Q${n(x + dx * 3)} ${n(y + dy * 3)} ${n(mx + dy * half)} ${n(my - dx * half)}`;
  return (
    line(d, INK, 6) + line(d, CHROME.base, 3.6) + line(d, CHROME.edge, 1.1)
  );
};
/** A hose of an arm that ends in a wide painted cuff. */
export const robotSleeve = (
  paint: Steel,
  { share = 0.42, trim = CHROME.base }: { share?: number; trim?: string } = {},
): SleeveCut => ({
  fabric: RUBBER,
  ink: INK,
  ease: [2.4, 2.4, 4],
  crush: 0,
  worn: ribsTo(share),
  cuff: { fabric: enamel(paint), share, line: trim, worn: wristRing },
});
/** Where the near arm turns in profile: at rest, and raised to strike. */
const RAISED_SHOULDER: Pt = [105, 122];
/**
 * A robot's arms: the sleeves, with a painted cap over the joint of the near
 * one in profile, where they are not under the shell.
 */
export const jointed =
  (
    sleeves: (view: TailorView) => TailoredLayers,
    paint: Steel,
    side: SleevedArm,
  ) =>
  (view: TailorView): TailoredLayers => {
    const sewn = sleeves(view);
    if (view.dir !== "left") return sewn;
    const [x, y] = view.arms === "raised" ? RAISED_SHOULDER : side.spine[0];
    return {
      ...sewn,
      armR: {
        ...sewn.armR,
        over: (k) =>
          (sewn.armR?.over?.(k) ?? "") +
          group(
            plate(
              k,
              "shoulder",
              "M-12.4 6Q-14 -9.4 0 -10Q14 -9.4 12.4 6Q0 10.4 -12.4 6Z",
              paint,
              { span: [-11, -8, 11, 7], rim: 1.2 },
            ),
            `translate(${n(x)} ${n(y + 6)})`,
          ),
      },
    };
  };
/** A round-toed boot on a rubber sole. */
const boot = (k: Kit, x: number, paint: Steel) => {
  const across = (y: number, sag: number, half = 17) =>
    `M${n(x - half)} ${y}Q${x} ${y + sag} ${n(x + half)} ${y}`;
  return plate(
    k,
    "boot",
    `M${n(x - 12)} 151H${n(x + 12)}Q${n(x + 13)} 160 ${n(x + 15.6)} 166Q${n(x + 17)} 175 ${n(x + 12)} 177.4Q${x} 179 ${n(x - 12)} 177.4Q${n(x - 17)} 175 ${n(x - 15.6)} 166Q${n(x - 13)} 160 ${n(x - 12)} 151Z`,
    paint,
    {
      span: [n(x - 15), 158, n(x + 13), 176],
      rim: 1.2,
      inner:
        line(across(176, 2), INK, 5) +
        line(across(172.8, 2.4), RUBBER.light, 1.1, 0.9) +
        line(across(165, 4), paint.deep, 1.8) +
        line(across(166.4, 4), paint.edge, 1, 0.7),
    },
  );
};
export const boots = (dir: RedesignView, paint: Steel): TailoredLayers => {
  const [left, right] = dir === "left" ? [88, 112] : [83, 117];
  return {
    legL: { over: (k) => boot(k, left, paint) },
    legR: { over: (k) => boot(k, right, paint) },
  };
};
