import type Phaser from "phaser";
import type { ArenaScene } from "./arena-scene";

/** A word stays with its fighter's slide this long: the slide, begun late. */
const RIDE_MS = 500;

/**
 * Keeps a word (a damage number, a combo's name) over the fighter `id` while
 * a push slides it away: the word was put where the hit landed, and the body
 * leaves from there. It moves the word's origin, so it adds to whatever tween
 * moves or scales the word. Nobody pushed: nothing to do.
 */
export function rideSlide(
  scene: ArenaScene,
  id: string | undefined,
  label: Phaser.GameObjects.Text,
) {
  const slid = id === undefined ? undefined : scene.slidBy(id);
  if (!slid) return;
  const from = { ...slid },
    origin = { x: label.originX, y: label.originY },
    until = scene.feelClock + RIDE_MS;
  const ride = () => {
    if (!label.active || scene.feelClock > until) {
      scene.events.off("postupdate", ride);
      return;
    }
    label.setOrigin(
      origin.x - (slid.x - from.x) / label.displayWidth,
      origin.y - (slid.y - from.y) / label.displayHeight,
    );
  };
  scene.events.on("postupdate", ride);
}
