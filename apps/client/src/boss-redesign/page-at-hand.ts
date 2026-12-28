import type Phaser from "phaser";
import type { DesignPage } from "./kit/page";
import { pictureNow } from "./stand-in/late-page";

/**
 * A design's page for a scene that has no loading screen of its own (a story
 * comic): what it resolves to puts the picture in the scene, whole from the
 * first frame. A picture that fails is asked for again there. (Not in kit/:
 * the shipped pictures are painted again when a file there changes.)
 */
export async function pageAtHand(page: DesignPage | undefined) {
  const { key, picture } = page ?? {};
  const image = key && picture && (await pictureNow(key, picture.url));
  return (scene: Phaser.Scene) => {
    if (image && !scene.textures.exists(key))
      scene.textures.addImage(key, image);
  };
}
