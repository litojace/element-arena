/**
 * Sunglasses on a figure's face (ComicActor.glasses): a painted pair
 * (scenery/worn-glasses-places.ts) laid right over the eyes its rig draws
 * and moved with them, so it fits every champion, skin and pet from their
 * own measured eyes and nothing here is placed by hand.
 */
import type Phaser from "phaser";
import { drawAtShare } from "../../../animation/shrunk-texture";
import type { WornGlasses } from "../comic-types";
import {
  GLASSES_BOX,
  PAIR_WIDTH,
  glassesPicture,
  glassesViews,
  type GlassesView,
} from "../scenery/worn-glasses-places";
import type { ComicRig, RigMaker } from "./guest";

/** Where a figure's eyes are this frame, in the container its rig draws in. */
export interface EyesPlace {
  /** The eyes' own picture: a pair lies right over it. */
  image: Phaser.GameObjects.Image;
  /** The middle of the eyes it shows. */
  x: number;
  y: number;
  rotation: number;
  /** Across both eyes as they are seen from the front. */
  width: number;
  view: GlassesView;
  /** It looks to the right: the picture is turned over. */
  flip: boolean;
}

/** How wide a pair is, of the eyes it covers. */
const FIT = 1.02;

/** A champion's art is drawn at half size, so a pair's units are too. */
const PAINTED_PER_RIG_UNIT = 2;

/** The pictures a pair is drawn from. */
export const glassesPictures = ({ pair }: WornGlasses) =>
  glassesViews.map((view) => glassesPicture(pair, view));

/**
 * Where a pair goes: its middle, its scale from the painted units, and how
 * far down the nose it has slipped, along the turned face.
 */
export function placeGlasses(
  { x, y, rotation, width }: Omit<EyesPlace, "image" | "view" | "flip">,
  slipped = 0,
) {
  const scale = (width * FIT) / PAIR_WIDTH;
  const down = slipped * GLASSES_BOX.front.h * scale;
  return {
    x: x - Math.sin(rotation) * down,
    y: y + Math.cos(rotation) * down,
    scale,
  };
}

/** `make`'s figure wearing `glasses`, painted in `pictures`. */
export const withGlasses =
  (
    make: RigMaker,
    glasses: WornGlasses,
    pictures: ReadonlyMap<string, HTMLImageElement>,
  ): RigMaker =>
  (scene, depth, order): ComicRig => {
    const rig = make(scene, depth, order);
    const view: GlassesView = order.facing === "down" ? "front" : "side";
    const name = glassesPicture(glasses.pair, view);
    const picture = pictures.get(name);
    // Seen from behind there are none; a picture that failed is named by
    // its loader (scenery/pictures.ts).
    if (!picture || order.facing === "up") return rig;
    const key = `comic-${name}`;
    if (!scene.textures.exists(key)) scene.textures.addImage(key, picture);
    const { w, h, eyes: middle } = GLASSES_BOX[view];
    const full = {
      image: picture,
      width: picture.naturalWidth,
      height: picture.naturalHeight,
    };
    // Its full size, said here: a pair worn in an earlier panel was shrunk
    // for it (drawAtShare), and an image takes its size, and so where its
    // origin lies, from the texture as it is now.
    const image = scene.add
      .image(0, 0, key)
      .setSize(full.width, full.height)
      .setOrigin(middle.x / w, middle.y / h);
    return {
      ...rig,
      parts: [
        ...(rig.parts ?? []),
        {
          key,
          painted: (picture.naturalWidth / w) * PAINTED_PER_RIG_UNIT,
          setShare: (share) =>
            drawAtShare(scene.textures.get(key), full, share),
        },
      ],
      trigger: (move, now, ms) => rig.trigger(move, now, ms),
      render(frame, x, y, now, scale, alpha) {
        rig.render(frame, x, y, now, scale, alpha);
        const eyes = rig.eyes?.();
        image.setVisible(!!eyes);
        if (!eyes) return;
        const at = placeGlasses(eyes, glasses.slipped);
        const px = (at.scale * w) / full.width;
        // (Over the eyes, under what is in front of them: a fringe, a brim.)
        const root = eyes.image.parentContainer;
        root.add(image);
        root.moveTo(image, root.getIndex(eyes.image) + 1);
        image
          .setPosition(at.x, at.y)
          .setRotation(eyes.rotation)
          // Turned over by its scale: setFlipX turns it about the texture's
          // width, which is smaller once it is shrunk.
          .setScale(eyes.flip ? -px : px, px)
          .setAlpha(frame.worn ?? 1);
      },
      destroy() {
        image.destroy();
        rig.destroy();
      },
    };
  };
