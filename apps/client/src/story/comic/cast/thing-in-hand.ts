/**
 * Something a figure has with it in a panel (a scroll under its arm, a
 * bottle it holds up): a painted picture drawn with its rig, so it goes
 * where the figure goes and stands in its still picture too.
 */
import type Phaser from "phaser";
import { leant } from "../../../animation/acting";
import { addCanvasTexture } from "../../../canvas-texture";
import { drawAtShare } from "../../../animation/shrunk-texture";
import { inHand } from "../comic-timing";
import type { ThingInHand } from "../comic-types";
import type { ComicRig, RigFrame, RigMaker } from "./guest";

/** Over all of its own figure or behind it, and under the next one (comic-rig-game.ts). */
const OVER_FIGURE = 4;
const BEHIND_FIGURE = -0.5;

/** Phaser.BlendModes.SOURCE_ATOP (Phaser itself is only a type here). */
const SOURCE_ATOP = 20;

const keyOf = (thing: ThingInHand) => `comic-thing-${thing.picture}`;

function thingTexture(
  scene: Phaser.Scene,
  thing: ThingInHand,
  picture: HTMLCanvasElement,
) {
  const key = keyOf(thing);
  if (!scene.textures.exists(key))
    addCanvasTexture(scene.textures, key, picture);
  return key;
}

/** Where its middle is as its figure walks, and how far it has turned,
 *  radians (ThingInHand.swings). Standing, and in a still, it hangs at rest. */
export function swungTo(
  { x, up, swings }: ThingInHand,
  { speed, ms }: Pick<RigFrame, "speed" | "ms">,
) {
  if (!swings || !speed || ms === undefined) return { x, up, turned: 0 };
  const { degrees, about, every } = swings;
  const turned = ((degrees * Math.PI) / 180) * Math.sin((Math.PI * ms) / every);
  const [c, s] = [Math.cos(turned), Math.sin(turned)],
    [dx, dy] = [x - about.x, about.up - up];
  return {
    x: about.x + dx * c - dy * s,
    up: about.up - (dx * s + dy * c),
    turned,
  };
}

/** `make`'s figure with `thing` in hand, `picture` its painted picture. */
export const withThing =
  (make: RigMaker, thing: ThingInHand, picture: HTMLCanvasElement): RigMaker =>
  (scene, depth, order): ComicRig => {
    const rig = make(scene, depth, order);
    const key = thingTexture(scene, thing, picture);
    const image = scene.add
      .image(0, 0, key)
      // Its picture's own size, and its middle by that: the texture may be a
      // smaller copy by now (setShare, when its panel played before).
      .setSize(picture.width, picture.height)
      // One that grows does it from its foot, the picture's lower left.
      .setOrigin(thing.grows ? 0 : 0.5, thing.grows ? 1 : 0.5)
      .setDepth(
        depth + (thing.tucked || thing.behind ? BEHIND_FIGURE : OVER_FIGURE),
      );
    if (thing.clings) image.setBlendMode(SOURCE_ATOP);
    const full = {
      image: picture,
      width: picture.width,
      height: picture.height,
    };
    return {
      parts: [
        ...(rig.parts ?? []),
        {
          key,
          painted: picture.width / thing.width,
          setShare: (share) =>
            drawAtShare(scene.textures.get(key), full, share),
        },
      ],
      // Its head is where it was: what lies on it still finds it.
      glassesOn: () => rig.glassesOn?.() ?? [],
      crownOn: () => rig.crownOn?.(),
      get lift() {
        return rig.lift;
      },
      trigger: (move, now, ms) => rig.trigger(move, now, ms),
      render(frame, x, y, now, scale, alpha) {
        rig.render(frame, x, y, now, scale, alpha);
        // It changes sides with the figure; mirrored itself only if it points.
        const side = frame.order.facing === "left" ? -1 : 1;
        image.setRotation((side * (thing.tilt ?? 0) * Math.PI) / 180);
        image.setVisible(inHand(thing, frame.ms));
        const grown = thing.grows ? frame.changed : 1;
        const size = (thing.width / picture.width) * grown;
        // By its scale, not setFlipX: that one shifts a smaller copy (setShare).
        const turned = thing.points ? side : 1;
        if ((thing.tucked || thing.hugged) && rig.underArm?.(image)) {
          const at = { x: side * thing.x, y: -thing.up },
            { acting, order } = frame,
            held = acting
              ? leant(acting, order.facing, at)
              : { ...at, turned: 0 };
          image.setPosition(held.x, held.y).setScale(turned * size, size);
          image.rotation += held.turned;
        } else {
          const swung = swungTo(thing, frame);
          image
            .setPosition(x + side * swung.x * scale, y - swung.up * scale)
            .setScale(turned * size * scale, size * scale)
            .setAlpha(alpha);
          image.rotation += side * swung.turned;
        }
      },
      destroy() {
        rig.destroy();
        image.destroy();
      },
    };
  };
