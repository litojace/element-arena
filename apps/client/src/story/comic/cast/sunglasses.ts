/**
 * Sunglasses on a figure's face (ComicActor.glasses): a painted pair
 * (scenery/worn-glasses-places.ts) laid right over the eyes its rig draws
 * and moved with them, so it fits every champion, skin and pet from their
 * own measured eyes and nothing here is placed by hand. From behind, the
 * ends of its arms show at the head's two edges.
 */
import type Phaser from "phaser";
import { drawAtShare } from "../../../animation/shrunk-texture";
import { moveRightOver } from "../../../animation/twin-order";
import { facingsOf, type PoseOrder } from "../comic-actors";
import type { WornGlasses } from "../comic-types";
import {
  GLASSES_BOX,
  PAIR_WIDTH,
  glassesPicture,
  glassesViews,
  type GlassesView,
} from "../scenery/worn-glasses-places";
import type { ComicRig, RigMaker, RigPart } from "./guest";

/** A place on a figure this frame, in the container its rig draws in. */
export interface GlassesPlace {
  /** The part's own picture that they lie right over. */
  over: Phaser.GameObjects.Image;
  x: number;
  y: number;
  rotation: number;
  /** Across both eyes as they are seen from the front. */
  width: number;
  /** The picture is turned over. */
  flip: boolean;
}

const VIEW: Record<PoseOrder["facing"], GlassesView> = {
  down: "front",
  left: "side",
  right: "side",
  up: "back",
};
/** How many of its picture each view takes: an arm's end on either side. */
const COUNT: Record<GlassesView, number> = { front: 1, side: 1, back: 2 };

/** How wide a pair is, of the eyes it covers. */
const FIT = 1.02;

/** A champion's art is drawn at half size, so a pair's units are too. */
const PAINTED_PER_RIG_UNIT = 2;

/** The pictures a pair is drawn from. */
export const glassesPictures = ({ pair }: WornGlasses) =>
  glassesViews.map((view) => glassesPicture(pair, view));

/**
 * Where a pair goes: its middle, its scale from the painted units, its turn,
 * and how far down the nose it has slipped, along the turned face.
 */
export function placeGlasses(
  { x, y, rotation, width }: Omit<GlassesPlace, "over" | "flip">,
  { slipped = 0, crooked = 0 }: Pick<WornGlasses, "slipped" | "crooked"> = {},
) {
  const scale = (width * FIT) / PAIR_WIDTH;
  const down = slipped * GLASSES_BOX.front.h * scale;
  return {
    x: x - Math.sin(rotation) * down,
    y: y + Math.cos(rotation) * down,
    rotation: rotation + (crooked * Math.PI) / 180,
    scale,
  };
}

/** A pair as it is seen from one side, on the figure that wears it. */
interface PairInView extends RigPart {
  /** Lay it on its places, `worn` of the way in; with none, away. */
  lay(places: readonly GlassesPlace[], worn?: number): void;
  destroy(): void;
}

function pairInView(
  scene: Phaser.Scene,
  view: GlassesView,
  glasses: WornGlasses,
  picture: HTMLImageElement,
): PairInView {
  const key = `comic-${glassesPicture(glasses.pair, view)}`;
  if (!scene.textures.exists(key)) scene.textures.addImage(key, picture);
  const { w, h, on } = GLASSES_BOX[view];
  const full = {
    image: picture,
    width: picture.naturalWidth,
    height: picture.naturalHeight,
  };
  // Its full size, said here: a pair worn in an earlier panel was shrunk
  // for it (drawAtShare), and an image takes its size, and so where its
  // origin lies, from the texture as it is now.
  const images = Array.from({ length: COUNT[view] }, () =>
    scene.add
      .image(0, 0, key)
      .setSize(full.width, full.height)
      .setOrigin(on.x / w, on.y / h),
  );
  const layOne = (
    image: Phaser.GameObjects.Image,
    place: GlassesPlace | undefined,
    worn: number,
  ) => {
    image.setVisible(!!place);
    if (!place) return;
    const at = placeGlasses(place, view === "back" ? {} : glasses);
    const px = (at.scale * w) / full.width;
    // (Over the part, under what is in front of it: a fringe, a brim.)
    const root = place.over.parentContainer;
    root.add(image);
    moveRightOver(root, image, place.over);
    image
      .setPosition(at.x, at.y)
      .setRotation(at.rotation)
      // Turned over by its scale: setFlipX turns it about the texture's
      // width, which is smaller once it is shrunk.
      .setScale(place.flip ? -px : px, px)
      .setAlpha(worn);
  };
  return {
    key,
    painted: (picture.naturalWidth / w) * PAINTED_PER_RIG_UNIT,
    setShare: (share) => drawAtShare(scene.textures.get(key), full, share),
    lay: (places, worn = 1) =>
      images.forEach((image, i) => layOne(image, places[i], worn)),
    destroy: () => images.forEach((image) => image.destroy()),
  };
}

/**
 * `make`'s figure wearing `glasses`, painted in `pictures`: seen from the
 * front, the side or behind, whichever way it looks this moment.
 */
export const withGlasses =
  (
    make: RigMaker,
    glasses: WornGlasses,
    pictures: ReadonlyMap<string, HTMLImageElement>,
  ): RigMaker =>
  (scene, depth, order): ComicRig => {
    const rig = make(scene, depth, order);
    const pairs = new Map<GlassesView, PairInView>();
    for (const view of new Set(facingsOf(order).map((f) => VIEW[f]))) {
      const picture = pictures.get(glassesPicture(glasses.pair, view));
      // (One that failed is named by its loader, scenery/pictures.ts.)
      if (picture) pairs.set(view, pairInView(scene, view, glasses, picture));
    }
    return {
      ...rig,
      parts: [...(rig.parts ?? []), ...pairs.values()],
      trigger: (move, now, ms) => rig.trigger(move, now, ms),
      render(frame, x, y, now, scale, alpha) {
        rig.render(frame, x, y, now, scale, alpha);
        const seen = VIEW[frame.order.facing];
        for (const [view, pair] of pairs)
          pair.lay(view === seen ? (rig.glassesOn?.() ?? []) : [], frame.worn);
      },
      destroy() {
        for (const pair of pairs.values()) pair.destroy();
        rig.destroy();
      },
    };
  };
