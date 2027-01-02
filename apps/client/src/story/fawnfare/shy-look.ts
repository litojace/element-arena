// What Fawnfare looks like in the first seconds of "Shh" (docs/story/
// finale.md, section 7; the steps are the server's, shared
// story/shy-start.ts): hooves over its mouth, one coming down, its walk to
// you, and at your heel; and its light, which your steps put out and your
// stillness brings back.
import type {
  ShySnapshot,
  ShyStep,
} from "../../../../../packages/shared/src/story/shy-start";
import type { BodyFrame } from "../bodies/body-drawing";
import { EIGHTH_COLOUR } from "../octave/note-colours";
import type { StepLook } from "./step-line";

export const SHY_LOOKS: Record<ShyStep, StepLook> = {
  hush: { move: "hide", expression: "scared" },
  back: { move: "skitter", expression: "scared" },
  peek: { move: "peek", expression: "curious" },
  come: { move: "walk", expression: "curious" },
  look: { move: "stand", expression: "calm" },
  heel: { move: "stand", expression: "calm" },
  follow: { move: "walk", expression: "calm" },
};

/** Its light: a small lamp at its fork, and its pool on the floor. */
const LAMP = { radius: 34, pool: 120, alpha: 0.26, floor: 0.34 };
const WARM = 0xfff0c2;

export function drawShyLight(
  { fx, x, y }: BodyFrame,
  { light }: ShySnapshot,
  forkTip: { x: number; y: number } | undefined,
) {
  // It says where Fawnfare is and what your steps do: Low keeps it whole.
  fx.essential(() => {
    fx.glow(x, y + 14, LAMP.pool, EIGHTH_COLOUR, LAMP.floor * light, true);
    if (forkTip)
      fx.glow(forkTip.x, forkTip.y, LAMP.radius, WARM, LAMP.alpha * light);
  });
}
