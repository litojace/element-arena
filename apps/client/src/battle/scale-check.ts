import { afterLayout } from "../after-layout";

/** As often as Phaser looks by itself (its `resizeInterval`). */
export const SCALE_CHECK_MS = 500;

/** The parts of Phaser's game and its ScaleManager this needs. */
export interface ScaledGame {
  scale: {
    resizeInterval: number;
    dirty: boolean;
    step(time: number, delta: number): void;
  };
  events: { once(event: "destroy", run: () => void): unknown };
}

/**
 * Twice a second Phaser measures its canvas and what holds it, in case either
 * moved with no event, and it did so in the middle of a frame, where a
 * measure costs a whole layout of the page. It looks as often from here, by
 * its own code, but after the browser's layout (after-layout.ts). A resized
 * window is still looked at in the next frame (Phaser sets `dirty`).
 */
export function checkScaleAfterLayout(game: ScaledGame) {
  const { scale } = game;
  let gone = false;
  scale.resizeInterval = Infinity;
  const timer = setInterval(
    () =>
      afterLayout(() => {
        if (gone) return;
        scale.dirty = true;
        scale.step(0, 0);
      }),
    SCALE_CHECK_MS,
  );
  game.events.once("destroy", () => {
    gone = true;
    clearInterval(timer);
  });
}
