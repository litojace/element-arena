/** The four as this film dresses them, from any side, in the game's drawing. */
import type { CharacterId } from "@arena/shared";
import type { Facing } from "../../../../../apps/client/src/animation/controller";
import { creatureSvg } from "../../../../../apps/client/src/creature-design";
import { rasterize, type Picture } from "../../../engine/paint";

export const LOOKS = {
  voltkit: "voltkit-rainy-day",
  pyranda: "pyranda-rainy-day",
  mossloth: "mossloth-rainy-day",
  coilemur: null,
} as const satisfies Partial<Record<CharacterId, string | null>>;
export type Who = keyof typeof LOOKS;
/** Room above for a hat; the feet stand at the box's foot. */
export const BOX = { x: -30, y: -52, w: 260, h: 246 } as const;

/** `dense` pixels a unit of the drawing; `over` is laid on top of it. */
export function dressed(
  who: Who,
  facing: Facing,
  dense: number,
  { skin = LOOKS[who] as string | null, over = "" } = {},
): Promise<Picture> {
  const view = `${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`,
    look = skin ? { skin, stage: 1 as const } : null;
  const svg = creatureSvg(who, facing, undefined, view, "normal", look).replace(
    /^<svg/,
    `<svg x="${BOX.x}" y="${BOX.y}" width="${BOX.w}" height="${BOX.h}"`,
  );
  return rasterize(`${who} ${facing}`, svg + over, BOX, dense);
}
