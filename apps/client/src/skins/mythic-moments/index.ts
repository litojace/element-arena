import { VOID_KNIGHTS } from "../mythic-art";
import { hexToNumber, type SkinArt } from "../skin-art";
import {
  ELEMENT_LIGHT,
  GOLDMEND_LOOK,
  type GoldmendLook,
} from "../goldmend-look";
import type { G } from "../signature/shapes";
import { MENDED_PLATE } from "./mended-plate";
import { MOON_JAR } from "./moon-jar";
import type { GoldTone } from "./porcelain";
import type { MythicScene } from "./scene";
import { VOID_GATE } from "./void-gate";
import { IRON, STEEL } from "./void-stone";
import { VOID_SWORD } from "./void-sword";
import type { VoidTone } from "./void-tone";

type Slot = "entrance" | "victory";
/** A Void Knight's scene as it arrives and as it wins. */
export const voidScene = (slot: Slot): MythicScene<VoidTone> =>
  slot === "entrance" ? VOID_GATE : VOID_SWORD;
/** A Goldmend's. */
export const goldScene = (slot: Slot): MythicScene<GoldTone> =>
  slot === "entrance" ? MOON_JAR : MENDED_PLATE;

/** What a Mythical plays as it arrives and as it wins. */
export function mythicScene(
  slot: Slot,
  art: SkinArt | undefined,
): PlayedScene | undefined {
  const rune = art && voidTone(art),
    look = art?.goldmend && GOLDMEND_LOOK[art.goldmend];
  if (rune) return played(voidScene(slot), rune);
  if (look) return played(goldScene(slot), goldTone(look));
  return undefined;
}
/** A scene in its champion's own colours. */
export type PlayedScene = Pick<
  MythicScene<never>,
  "length" | "still" | "picture" | "reach"
> & {
  /** It stands past its wearer's name (`MythicScene.plate`). */
  overPlate?: boolean;
  draw: (under: G, front: G, t: number, flat: number, plain: boolean) => void;
};
const played = <Tone>(scene: MythicScene<Tone>, tone: Tone): PlayedScene => ({
  length: scene.length,
  still: scene.still,
  picture: scene.picture,
  reach: scene.reach,
  overPlate: !!scene.plate,
  draw: (under, front, t, flat, plain) =>
    scene.draw(under, front, 0, 0, 1, t, flat, plain, tone),
});

/** A Void Knight's colours and crest, if the skin is one. */
export function voidTone(art: SkinArt): VoidTone | undefined {
  const knight = art.mythic && VOID_KNIGHTS[art.mythic];
  return knight
    ? {
        rune: art.skill ?? 0xffffff,
        hot: hexToNumber(knight.hot),
        crest: knight.crest,
        metal: knight.crest === "flames" ? IRON : STEEL,
      }
    : undefined;
}
/** The light in a Goldmend's gold: its element's. */
export function goldTone(look: GoldmendLook): GoldTone {
  const { light, hot } = ELEMENT_LIGHT[look.element];
  return { light: hexToNumber(light), hot: hexToNumber(hot) };
}
