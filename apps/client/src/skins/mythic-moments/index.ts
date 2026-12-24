import { VOID_KNIGHTS } from "../mythic-art";
import { hexToNumber, type SkinArt } from "../skin-art";
import { ELEMENT_LIGHT, GOLDMEND_LOOK } from "../goldmend-look";
import type { G } from "../signature/shapes";
import { MENDED_PLATE } from "./mended-plate";
import { MOON_JAR } from "./moon-jar";
import type { GoldTone } from "./porcelain";
import type { MythicScene } from "./scene";
import { VOID_GATE } from "./void-gate";
import { VOID_SWORD } from "./void-sword";
import type { VoidTone } from "./void-tone";

/** What a Mythical plays as it arrives and as it wins. */
export function mythicScene(
  slot: "entrance" | "victory",
  art: SkinArt | undefined,
): PlayedScene | undefined {
  const rune = art && voidTone(art),
    gold = art && goldTone(art);
  if (rune) return played(slot === "entrance" ? VOID_GATE : VOID_SWORD, rune);
  if (gold) return played(slot === "entrance" ? MOON_JAR : MENDED_PLATE, gold);
  return undefined;
}
/** A scene in its champion's own colours. */
export type PlayedScene = Pick<
  MythicScene<never>,
  "length" | "still" | "front"
> & {
  draw: (g: G, t: number, flat: number, plain: boolean) => void;
};
const played = <Tone>(scene: MythicScene<Tone>, tone: Tone): PlayedScene => ({
  length: scene.length,
  still: scene.still,
  front: scene.front,
  draw: (g, t, flat, plain) => scene.draw(g, 0, 0, 1, t, flat, plain, tone),
});

/** A Void Knight's colours and crest, if the skin is one. */
export function voidTone(art: SkinArt): VoidTone | undefined {
  const knight = art.mythic && VOID_KNIGHTS[art.mythic];
  return knight
    ? {
        rune: art.skill ?? 0xffffff,
        hot: hexToNumber(knight.hot),
        crest: knight.crest,
      }
    : undefined;
}
/** The light in a Goldmend's gold, if the skin is one. */
export function goldTone(art: SkinArt): GoldTone | undefined {
  const look = art.goldmend && GOLDMEND_LOOK[art.goldmend];
  if (!look) return undefined;
  const { light, hot } = ELEMENT_LIGHT[look.element];
  return { light: hexToNumber(light), hot: hexToNumber(hot) };
}
