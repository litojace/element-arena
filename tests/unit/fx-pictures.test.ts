import type Phaser from "phaser";
import { beforeEach, describe, expect, it } from "vitest";
import {
  FxPictures,
  type PicturePlace,
} from "../../apps/client/src/battle/fx-pictures";

/** An image that knows only whether it is shown. */
const shownOnly = () => {
  const own = { visible: true };
  const image: any = new Proxy(own, {
    get: (_t, key) =>
      key === "visible"
        ? own.visible
        : key === "setVisible"
          ? (visible: boolean) => ((own.visible = visible), image)
          : () => image,
  });
  return image;
};
const place: PicturePlace = {
  ...{ texture: "fire", frame: "tail", x: 0, y: 0, depth: 1 },
  ...{ originX: 0.5, originY: 1, scaleX: 1, scaleY: 1 },
};

describe("the pictures an effect is made of", () => {
  let images: { visible: boolean }[], pictures: FxPictures;
  const shown = () => images.filter((image) => image.visible).length;
  const frame = (count: number) => {
    pictures.begin();
    for (let i = 0; i < count; i++) pictures.draw(place);
    pictures.end();
  };
  beforeEach(() => {
    images = [];
    const scene = {
      textures: { exists: () => true },
      add: {
        image: () => {
          const image = shownOnly();
          images.push(image);
          return image;
        },
      },
    };
    pictures = new FxPictures(scene as unknown as Phaser.Scene);
    pictures.prepare(8);
  });

  it("are shown for the frame they were placed in", () => {
    expect(shown()).toBe(0);
    frame(3);
    expect(shown()).toBe(3);
    frame(1);
    expect(shown()).toBe(1);
    frame(0);
    expect(shown()).toBe(0);
  });

  // A hit comes with a snapshot, between two frames, and its effect draws its
  // first moment at once: a flame of Lantern Wisp's then stayed for good.
  it("are gone in the next frame when placed between two", () => {
    frame(1);
    for (let i = 0; i < 5; i++) pictures.draw(place);
    frame(0);
    expect(shown()).toBe(0);
  });
});
