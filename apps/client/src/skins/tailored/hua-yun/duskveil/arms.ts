import {
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import { heldUp } from "../../../free-paw";
import { closedOn, type ClosedPaw, type HandOf } from "../../closed-paw";
import type { Kit, Piece, TailoredLayers, TailorView } from "../../types";
import { wraithCrook, wraithSleeves } from "../../wraith";
import { oilLamp } from "../props/oil-lamp";
import { shadowPuppet } from "../props/shadow-puppet";
import { INK, PAW, WOOD } from "./cloth";
import { sleeve } from "./gown";

/** Its lamp hangs from its own crook, in its own lamp's place. */
export const lamp = ({ dir }: TailorView): TailoredLayers => {
  const crook = wraithCrook(dir);
  return {
    tail: {
      keep: "",
      over: (k) =>
        line(crook, INK, 7.4) +
        line(crook, WOOD.base, 4.2) +
        line("M155 124Q159 101 169 95", WOOD.lit, 1.6) +
        oilLamp(k, [179, 99], INK),
    },
  };
};
/** The puppet, up beside it on its rods: the other hand is closed on them. */
interface Puppet {
  neck: Pt;
  grip: Pt;
  paw: Pt;
  wrist: Pt;
}
const FRONT: Puppet = {
  neck: [33, 121],
  grip: [55, 164],
  paw: [52, 157.6],
  wrist: [60, 151],
};
const FAR: Puppet = {
  neck: [38, 124],
  grip: [61, 164],
  paw: [58, 157.6],
  wrist: [67, 151],
};
const over = ([x, y]: Pt): Pt => [200 - x, y];
const heldPuppet = (p: Puppet, dir: HandOf["dir"]) => {
  // It faces the way the hand is held out.
  const way = dir === "up" ? -1 : 1;
  const paw: ClosedPaw = {
    fur: PAW,
    at: p.paw,
    lean: way * -24,
    wrist: p.wrist,
    size: 0.9,
  };
  return closedOn({ dir, arm: dir === "up" ? "armR" : "armL" }, paw, (k) =>
    heldUp(
      slungProp(
        "shadow-puppet",
        shadowPuppet(k, { neck: p.neck, grip: p.grip, ink: INK, way }),
      ),
    ),
  );
};
/** The hand under a sleeve that hangs over its wrist. */
const underSleeve = (
  held: ReturnType<typeof heldPuppet>,
  cloth?: Piece,
): { keep: string; over: Piece } => ({
  keep: "",
  over: (k) =>
    (held.under?.(k) ?? "") + (cloth?.(k) ?? "") + (held.over?.(k) ?? ""),
});
/** Of its other arm only the hand stays, on the crook. */
const HAND = {
  near: "M40 146H122V200H40Z",
  right: "M100 146H180V200H100Z",
  left: "M100 146H20V200H100Z",
};
/** In profile the far sleeve shows past its front, under the robe. */
const farSleeve = (k: Kit) => group(mirrored(sleeve(k)), "translate(8 0)");
export const arms = (view: TailorView): TailoredLayers => {
  const { armL, armR } = wraithSleeves(view, sleeve);
  if (view.dir === "left") {
    return { armR: { ...armR, keep: HAND.near } };
  }
  if (view.dir === "up")
    return {
      armL: { ...armL, keep: HAND.left },
      armR: underSleeve(
        heldPuppet(
          {
            neck: over(FRONT.neck),
            grip: over(FRONT.grip),
            paw: over(FRONT.paw),
            wrist: over(FRONT.wrist),
          },
          "up",
        ),
        armR?.over,
      ),
    };
  return {
    armR: { ...armR, keep: HAND.right },
    armL: underSleeve(heldPuppet(FRONT, "down"), armL?.over),
  };
};
export const farArm: Piece = underSleeve(
  heldPuppet(FAR, "left"),
  farSleeve,
).over;
