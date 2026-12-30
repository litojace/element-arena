/** What the cast carries over the lake, painted once. */
import { rasterize, type Picture } from "../../../engine/paint";
import { RIG_TALL } from "../../../engine/studio";
import { loadFire } from "../../../props/fire/flames";
import { paintChestnuts } from "../../../props/chestnuts";
import { partyHat } from "../../ep3/cast/party-hat";
import type { DrawsOn } from "../../ep3/cast/roof-actors";
import { bagOnIce, bagUnderArm } from "./bag-under-arm";
import { paintBobbleHat } from "./bobble-hat";
import { paintRewrittenBox } from "../../../props/box-rewritten";
import { emberCurtain } from "./ember-curtain";
import { HAT_SIZE, hatRests } from "./hat-rests";
import { paintIceBlock, paintSandwich } from "./ice-block";

/** All of the hat, in a champion's own art units about its brim's middle. */
const HAT = { x: -24, y: -50, w: 48, h: 62 } as const;
/** From the side it sits before the ears, tipped back with the crown. */
const FROM_SIDE = { x: 1, up: 30.5, turn: -2 } as const;

/** From us above the goggles, between its ears. */
const FROM_US = { x: 2, up: 28.5, turn: 7 } as const;

/** One of its units in cm, as large as on Voltkit's head. */
const HAT_CM = (HAT_SIZE * 100) / RIG_TALL;

const NOTHING: DrawsOn = () => {};
/** The same names, and nothing drawn. */
const leftOff = <T extends Record<string, DrawsOn>>(worn: T): T =>
  Object.fromEntries(Object.keys(worn).map((it) => [it, NOTHING])) as T;

/** `plain`: what they wear or hug is left off, to see the arms under it. */
export async function createLakeProps({ plain = false } = {}) {
  const [bag, hat, bobbleHat, fire, rewrittenBox] = await Promise.all([
    paintChestnuts(),
    rasterize(
      "birthday hat",
      partyHat({ x: 0, y: 0, turned: 0 }),
      { ...HAT },
      8,
    ),
    paintBobbleHat(),
    loadFire(),
    paintRewrittenBox(7, 6),
  ]);
  const worn = plain ? leftOff : <T>(it: T) => it;
  /** That hat where nobody wears it, in cm. */
  const { canvas, x, y, w, h } = hat;
  const hatArt: Picture = {
    ...{ canvas, x: x * HAT_CM, y: y * HAT_CM },
    ...{ w: w * HAT_CM, h: h * HAT_CM },
  };
  let iceBlock: Picture | undefined,
    sandwich: Picture | undefined,
    sandwichBitten: Picture | undefined;
  return {
    bag: worn(bagUnderArm(bag)),
    bagOnIce: bagOnIce(bag),
    /** Painted when a shot first asks for it. */
    get iceBlock() {
      return (iceBlock ??= paintIceBlock());
    },
    get sandwich() {
      return (sandwich ??= paintSandwich());
    },
    /** With Glacelle's second bite out of it. */
    get sandwichBitten() {
      return (sandwichBitten ??= paintSandwich(2));
    },
    hatArt,
    bobbleHat,
    /** While its number goes down by one. */
    rewrittenBox,
    emberCurtain: emberCurtain(fire),
    hat: worn({
      front: hatRests(hat, FROM_US),
      right: hatRests(hat, FROM_SIDE),
      left: hatRests(hat, {
        ...FROM_SIDE,
        ...{ x: -FROM_SIDE.x, turn: -FROM_SIDE.turn },
      }),
    }),
  };
}
export type LakeProps = Awaited<ReturnType<typeof createLakeProps>>;
