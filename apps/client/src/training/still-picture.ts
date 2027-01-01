/**
 * The battle's picture while time stands still: the scene takes a moment to
 * draw the last snapshot, then it is paused (its effects hang in the air),
 * until time runs again. Input has its own clock and goes on.
 */
import { battlePerf, battleQuality, netMeter } from "../battle/scene-deps";
import type { ArenaScene } from "../battle/arena-scene";

/** Long enough to draw where everyone stopped (interpolation's delay). */
const SETTLE_MS = 160;

let settling: ReturnType<typeof setTimeout> | undefined;
let paused: ArenaScene | undefined;

export function holdPicture(scene: ArenaScene | undefined) {
  if (!scene || settling || paused === scene) return;
  settling = setTimeout(() => {
    settling = undefined;
    paused = scene;
    // A wait is no slow frame: Auto must not go down a level for it.
    battleQuality.pause();
    battlePerf.frame(performance.now(), false);
    netMeter.pauseInput();
    scene.scene.pause();
  }, SETTLE_MS);
}
export function runPicture() {
  clearTimeout(settling);
  settling = undefined;
  const was = paused;
  paused = undefined;
  // (A scene that was shut down meanwhile has no plugin to resume.)
  if (was?.scene?.isPaused()) was.scene.resume();
}
/** The screen changed size: draw it once more, then hold it again. */
export function redrawPicture(scene: ArenaScene | undefined) {
  if (!paused) return;
  runPicture();
  holdPicture(scene);
}
