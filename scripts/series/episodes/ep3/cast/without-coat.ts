/**
 * A costume of Rainy Day without its coat: the film draws that itself, soft
 * (props/soft-coat.ts). Hat, sleeves and the rest stay the game's own. Only for
 * a page that asks for it: the game's skin stays as it is.
 */
import {
  offerTailored,
  tailoredFor,
} from "../../../../../apps/client/src/skins/tailored/preview";

export function takeOffCoat(skin: string) {
  const costume = tailoredFor(skin);
  if (!costume) throw new Error(`Cast: the game has no ${skin} coat`);
  offerTailored(skin, {
    ...costume,
    overTail: undefined,
    dress(view) {
      const { body: _coat, ...rest } = costume.dress(view);
      return rest;
    },
  });
}
