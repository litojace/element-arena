import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { pyrandaSweat } from "../../../pyranda-sweat";
import { foldedSleeves } from "../../folded-sleeves";
import { checkedScarf } from "../../props/checked-scarf";
import { seatOf, trousersOf } from "../../trousers";
import type { TailoredCostume, TailoredLayers } from "../../types";
import { jeogori } from "../jeogori";
import { chestnutBag } from "../props/chestnut-bag";
import { BROWN, DARK, FLEECE, INK, RED, SHADE, SPAN } from "./cloth";
import { earFlapHat } from "./ear-flap-hat";

/** Rows of stitches down the padding, every one catching a little light. */
const ROWS = [-0.88, -0.7, -0.5, -0.3, -0.1, 0.1, 0.3, 0.5, 0.7, 0.88];
const coat = jeogori({
  cloth: BROWN,
  collar: FLEECE,
  ink: INK,
  shade: SHADE,
  foot: 160,
  woven: (_, on) => {
    const at = (shift: number) =>
      ROWS.map((u) => smooth(on.down(u + shift, 106, 172), false)).join("");
    return (
      line(at(0.03), BROWN.light, 1.4, 0.55) + line(at(0), BROWN.deep, 1.2, 0.8)
    );
  },
  over: (_, on) =>
    line(on.level(158), FLEECE.base, 4) + line(on.level(155.8), BROWN.deep, 1),
});
const sleeves = foldedSleeves({
  cut: {
    fabric: BROWN,
    ink: INK,
    ease: [2.8, 4, 4.4],
    cuff: { fabric: FLEECE, share: 0.2, line: FLEECE.light },
    crush: 0.9,
  },
  wrist: 0.6,
  span: SPAN,
  shade: SHADE,
});
const { scarf, scarfEnds } = checkedScarf({ cloth: RED, check: FLEECE.base });
const BAG = {
  down: { at: [98, 135], turn: -5, size: 1 },
  left: { at: [73, 135], turn: -9, size: 0.96 },
} as const;
/** Hugged by the paw that does not strike; from behind it is out of sight. */
const bag = (dir: RedesignView): TailoredLayers =>
  dir === "up"
    ? {}
    : {
        armR: {
          under: (k) =>
            heldUp(
              slungProp(
                "chestnut-bag",
                chestnutBag(k, { ...BAG[dir], at: [...BAG[dir].at], ink: INK }),
              ),
            ),
        },
      };
/** Its bead of worry (pyranda-sweat.ts) once more, on the hat that hides it. */
const WORRY_AT: Record<"down" | "left", Pt> = {
  down: [136, 84],
  left: [121, 84],
};
const worry = (dir: "down" | "left") =>
  pyrandaSweat(
    ...WORRY_AT[dir],
    {
      light: FLEECE.light,
      mid: BROWN.base,
      dark: INK,
      glow: "none",
      accent: FLEECE.base,
    },
    "pyranda-arirang",
  );
/**
 * Pyranda "Gunbam": the seller of roast chestnuts on a winter street corner, in
 * a quilted coat and a hat with ear flaps, hugging a warm paper bag of them.
 */
export const PYRANDA: TailoredCostume = {
  overTail: { hem: [160, 164], longer: 4 },
  headdress: true,
  heldOff: true,
  ownRight: true,
  dress(view) {
    const { dir } = view,
      worn = sleeves(view),
      held = bag(dir).armR;
    return {
      ...worn,
      ...trousersOf(dir, DARK),
      armR: {
        ...worn.armR,
        under: (k) => (held?.under?.(k) ?? "") + (worn.armR?.under?.(k) ?? ""),
      },
      body: {
        over: (k) =>
          seatOf(k, dir, DARK, 160) +
          coat(view)(k) +
          scarfEnds(k, dir) +
          scarf(k, dir),
      },
      head: {
        over: earFlapHat(dir),
        leftSide: () => (dir === "up" ? "" : worry(dir)),
      },
    };
  },
};
