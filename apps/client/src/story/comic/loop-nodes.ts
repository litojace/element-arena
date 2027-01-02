/**
 * A place's fires and the like as elements (backdrops/loops.ts says where): a
 * window one drawing wide on the picture that holds them all, which steps
 * along it (themes/poster/story-loops.css). Nothing is drawn while a panel
 * plays; with Reduce motion each is one still drawing.
 */
import { lowGraphics } from "../../graphics-quality";
import type { LoopPlay, LoopSheet } from "./backdrops/loops";
import { el } from "./panel-nodes";
import { percent, sceneBox } from "./scene-box";
import { FRAME } from "./scenery/vale-frame";

/** How long a loop takes, ms: at the usual pace, 12 drawings a second. */
const lasts = ({ drawings }: LoopSheet, { pace = 1 }: LoopPlay) =>
  (1000 * drawings) / 12 / pace;

function playing(play: LoopPlay, sheet: LoopSheet, picture: HTMLImageElement) {
  const { drawings } = sheet;
  const size = play.tall / sheet.tall;
  // From its root to the drawing's middle, where the element hangs.
  const aside = (sheet.w / 2 - (sheet.rootX ?? sheet.w / 2)) * size;
  const middle = play.x + (play.mirrored ? -aside : aside);
  const from = play.from ?? 0;
  const ms = lasts(sheet, play);
  const node = el("div", `sc-loop${play.mirrored ? " is-mirrored" : ""}`, {
    left: percent(middle, FRAME.w),
    top: percent(play.y - sheet.root * size, FRAME.h),
    height: percent(sheet.h * size, FRAME.h),
    "aspect-ratio": `${sheet.w} / ${sheet.h}`,
    "--loop-ms": `${ms.toFixed(0)}ms`,
    "--loop-from": `${(-from * ms).toFixed(0)}ms`,
    // (Low graphics plays every second drawing, in the same time.)
    "--drawings": `${lowGraphics() ? drawings / 2 : drawings}`,
    "--still": percent(-Math.floor(from * drawings) % drawings, drawings),
  });
  const all = picture.cloneNode() as HTMLImageElement;
  all.alt = "";
  node.append(all);
  return node;
}

export function looping(
  { of, plays }: { of: LoopSheet; plays: readonly LoopPlay[] },
  picture: HTMLImageElement,
  anchor?: "left",
): HTMLElement[] {
  const box = sceneBox("sc-loops", anchor);
  box.append(...plays.map((play) => playing(play, of, picture)));
  return [box];
}
