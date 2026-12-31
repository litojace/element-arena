import {
  PYRANDA_TAIL,
  PYRANDA_TAIL_BEHIND,
} from "../../../../champion-redesign/plush/pyranda";
import { dressedChest } from "../../chest";
import { PYRANDA_ARMS } from "../../folded-arms";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { rings, ringsBehind } from "../../vestment/rings";
import { slipper } from "../../vestment/slipper";
import { headgear } from "./lid";
import { plates } from "./plates";
import { BOW_END, cape, collar, hostRobe } from "./robe";
import { everwarm } from "./teapot";
import { CREAM, INK, PERSIMMON, WARE, MITT } from "./ware";

const SLEEVE: SleeveCut = {
  fabric: CREAM,
  ink: INK,
  ease: [1.6, 2, 3.4],
  cuff: { fabric: PERSIMMON, share: 0.36, line: "#ffdf7e" },
};
/**
 * Pyranda "Emberkiln": the host of the hearth. It wears a teapot's lid with a
 * quilted cozy under it, the glaze has run down over its shoulders, and it
 * goes from guest to guest with Everwarm, a pot with a small fire inside.
 *
 * - Stage I: the lid, the robe with its bow, the pot.
 * - Stage II: its halo, a saucer on each shoulder, a cup at each side of the
 *   lid, long ends on the bow.
 * - Stage III: the good plates, fanned out behind it.
 */
export const EMBERKILN: TailoredCostume = {
  overTail: BOW_END,
  whole: true,
  headdress: true,
  earThrough: true,
  sidesAlike: true,
  heldOff: true,
  onShoulders: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...vestedArms(view, {
        poses: PYRANDA_ARMS,
        sleeve: SLEEVE,
        thing: everwarm(view),
        mitt: MITT,
      }),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 88 : 83, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 112 : 117, WARE) },
      tail: {
        over: () =>
          view.dir === "up"
            ? ringsBehind(
                { own: PYRANDA_TAIL.front, behind: PYRANDA_TAIL_BEHIND },
                1 + view.stage,
                INK,
                WARE,
              )
            : rings(
                PYRANDA_TAIL[side ? "side" : "front"],
                1 + view.stage,
                INK,
                WARE,
              ),
      },
      ...dressedChest(view, {
        garment: hostRobe(view),
        shoulders: cape(view),
        neck: collar(view),
        armsOver: true,
        ...(view.stage > 2 && {
          back: plates(view),
          backOn: "wings",
          backTurned: true,
        }),
      }),
    };
  },
};
