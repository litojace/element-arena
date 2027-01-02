/** The flock of sparrows that crosses the Plaza now and then. */
import { W } from "../plaza-scene-layout";

export function makeSparrowFlock() {
  let birds: { x: number; y: number; o: number }[] = [];
  /** `time`: the scene's own clock (s), for their bob. */
  function step(dt: number, time: number) {
    if (!birds.length && Math.random() < dt * 0.04) {
      const y = 200 + Math.random() * 900;
      birds = Array.from({ length: 6 }, (_, i) => ({
        x: -60 - (i % 3) * 40 - i * 12,
        y: y + ((i * 37) % 60) - 30,
        o: i * 0.7,
      }));
    }
    for (const b of birds) {
      b.x += 240 * dt;
      b.y += Math.sin(time * 2 + b.o) * 0.3;
    }
    if (birds.every((b) => b.x > W + 100)) birds = [];
  }
  return {
    get birds() {
      return birds;
    },
    clear: () => void (birds = []),
    step,
  };
}
