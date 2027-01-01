/**
 * A place's fires as elements (backdrops/fire.ts says where): a window one
 * drawing wide on the picture that holds them all, which steps along it
 * (themes/poster/story-fire.css). Nothing is drawn while a panel plays; with
 * Reduce motion each is one still drawing.
 */
import { lowGraphics } from "../../graphics-quality";
import { FIRE, type Fire } from "./backdrops/fire";
import { el } from "./panel-nodes";
import { percent, sceneBox } from "./scene-box";
import { FRAME } from "./scenery/vale-frame";

/** How long the loop takes at the usual pace, ms: 12 drawings a second. */
const LOOP_MS = (1000 * FIRE.drawings) / 12;

function flame(fire: Fire, picture: HTMLImageElement) {
  const size = fire.tall / FIRE.tall;
  const from = fire.from ?? 0;
  const ms = LOOP_MS / (fire.pace ?? 1);
  const node = el("div", `sc-fire${fire.mirrored ? " is-mirrored" : ""}`, {
    left: percent(fire.x, FRAME.w),
    top: percent(fire.y - FIRE.root * size, FRAME.h),
    height: percent(FIRE.h * size, FRAME.h),
    "aspect-ratio": `${FIRE.w} / ${FIRE.h}`,
    "--fire-ms": `${ms.toFixed(0)}ms`,
    "--fire-from": `${(-from * ms).toFixed(0)}ms`,
    // (Low graphics plays every second drawing, in the same time.)
    "--drawings": `${lowGraphics() ? FIRE.drawings / 2 : FIRE.drawings}`,
    "--still": percent(
      -Math.floor(from * FIRE.drawings) % FIRE.drawings,
      FIRE.drawings,
    ),
  });
  const drawings = picture.cloneNode() as HTMLImageElement;
  drawings.alt = "";
  node.append(drawings);
  return node;
}

export function burning(
  burns: readonly Fire[],
  picture: HTMLImageElement,
): HTMLElement[] {
  const box = sceneBox("sc-fires");
  box.append(...burns.map((fire) => flame(fire, picture)));
  return [box];
}
