import { wornHalo } from "./goldmend-fx";
import { drawLegendProp } from "./legend-props";
import { VOID_KNIGHTS } from "./mythic-art";
import { runeSeal } from "./rune-seal";
import { hexToNumber, type SkinArt } from "./skin-art";
import type { FxContext } from "./skin-fx";

/**
 * Of a skin's moving effects, only the pieces of the costume (a story comic,
 * AnimationPose.wornOnly): a Mythical's halo or rune seal on its back at
 * Stage III, and the flame in a lantern it holds. No aura, floor ring, motes,
 * trail, glints or scene (owner, 31 Dec: dots turned round the feet at the
 * wrong angle to a comic's ground). What a new skin wears that moves goes
 * here too.
 */
export function drawWornFx(ctx: FxContext, art: SkinArt, stage: number) {
  if (ctx.defeated) return;
  if (art.goldmend) wornHalo(ctx, art.goldmend, stage);
  const knight = art.mythic && VOID_KNIGHTS[art.mythic];
  if (knight && stage >= 3)
    runeSeal(ctx, art.skill ?? 0xffffff, hexToNumber(knight.hot));
  if (art.signature) drawLegendProp(ctx, art.signature);
}
