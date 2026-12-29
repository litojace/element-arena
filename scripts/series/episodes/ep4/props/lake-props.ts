/** What the cast carries over the lake, painted once. */
import { rasterize, type Picture } from "../../../engine/paint";
import { paintChestnuts } from "../../../props/chestnuts";
import { partyHat } from "../../ep3/cast/party-hat";
import { bagOnIce, bagUnderArm } from "./bag-under-arm";
import { hatRests } from "./hat-rests";
import { paintIceBlock } from "./ice-block";

/** All of the hat, in a champion's own art units about its brim's middle. */
const HAT = { x: -24, y: -50, w: 48, h: 62 } as const;
/** From the side it sits before the ears, tipped back with the crown. */
const FROM_SIDE = { x: 1, up: 30.5, turn: -2 } as const;

/** From us above the goggles, between its ears. */
const FROM_US = { x: 2, up: 28.5, turn: 7 } as const;

export async function createLakeProps() {
  const [bag, hat] = await Promise.all([
    paintChestnuts(),
    rasterize(
      "birthday hat",
      partyHat({ x: 0, y: 0, turned: 0 }),
      { ...HAT },
      8,
    ),
  ]);
  let iceBlock: Picture | undefined;
  return {
    bag: bagUnderArm(bag),
    bagOnIce: bagOnIce(bag),
    /** Painted when a shot first asks for it. */
    get iceBlock() {
      return (iceBlock ??= paintIceBlock());
    },
    hat: {
      front: hatRests(hat, FROM_US),
      right: hatRests(hat, FROM_SIDE),
      left: hatRests(hat, {
        ...FROM_SIDE,
        ...{ x: -FROM_SIDE.x, turn: -FROM_SIDE.turn },
      }),
    },
  };
}
export type LakeProps = Awaited<ReturnType<typeof createLakeProps>>;
