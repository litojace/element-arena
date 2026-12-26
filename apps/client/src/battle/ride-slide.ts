import type Phaser from "phaser";
import type { Vec } from "../../../../packages/shared/src/index";
import type { ArenaScene } from "./arena-scene";

/** A word stays with its fighter's slide this long: the slide, begun late. */
const RIDE_MS = 500;

/**
 * How far a push has slid the fighter `id` since now, read live: what was
 * put on the body where a hit landed leaves from there with it. Undefined
 * for one that nothing has pushed.
 */
export function slideOf(
  scene: ArenaScene,
  id: string | undefined,
): (() => Vec) | undefined {
  const slid = id === undefined ? undefined : scene.slidBy(id);
  if (!slid) return undefined;
  const from = { ...slid };
  return () => ({ x: slid.x - from.x, y: slid.y - from.y });
}

/**
 * Keeps a word (a damage number, a combo's name) over the fighter `id` while
 * a push slides it away. It moves the word's origin, so it adds to whatever
 * tween moves or scales the word.
 */
export function rideSlide(
  scene: ArenaScene,
  id: string | undefined,
  label: Phaser.GameObjects.Text,
) {
  const slid = slideOf(scene, id);
  if (!slid) return;
  const origin = { x: label.originX, y: label.originY },
    until = scene.feelClock + RIDE_MS;
  const ride = () => {
    if (!label.active || scene.feelClock > until) {
      scene.events.off("postupdate", ride);
      return;
    }
    const by = slid();
    label.setOrigin(
      origin.x - by.x / label.displayWidth,
      origin.y - by.y / label.displayHeight,
    );
  };
  scene.events.on("postupdate", ride);
}
