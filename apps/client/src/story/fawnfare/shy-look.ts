// What Fawnfare looks like in the first seconds of "Shh" (docs/story/
// finale.md, section 7; the steps are the server's, shared
// story/shy-start.ts): hooves over its mouth, one coming down, its walk to
// you; and its light, which your steps put out and your stillness brings back.
import type {
  ShySnapshot,
  ShyStep,
} from "../../../../../packages/shared/src/story/shy-start";
import type { BodyFrame } from "../bodies/body-drawing";
import { EIGHTH_COLOUR } from "../octave/note-colours";
import { stepPose, type StepLine, type StepLook } from "./step-line";

const LOOKS: Record<ShyStep, StepLook> = {
  hush: { move: "hush", expression: "scared" },
  back: { move: "scoot", expression: "scared" },
  peek: { move: "peek", expression: "curious" },
  come: { move: "walk", expression: "curious" },
  heel: { move: "stand", expression: "calm" },
};

export const shyLook = (line: StepLine<ShyStep>, time: number) => ({
  ...stepPose(line, LOOKS, time),
  coat: 0,
});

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
