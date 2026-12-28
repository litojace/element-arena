// In the harness page: the moon in one stance from one side, painting only the
// pieces that stance lays. A look in seconds, before the whole page is painted.
import { paintAtlas } from "../../../apps/client/src/boss-redesign/kit/atlas";
import { withCells } from "../../../apps/client/src/boss-redesign/kit/split";
import { SNOOZAKU_MOON } from "../../../apps/client/src/boss-redesign/snoozaku-moon/design";
import type { SnoozakuCue } from "../../../apps/client/src/boss-snoozaku";
import { AT_REST } from "./snoozaku-moves";

export interface MoonLook {
  facing: number;
  cue: Partial<SnoozakuCue>;
  /** Picture pixels to a unit, and the picture's size and floor. */
  zoom: number;
  width: number;
  height: number;
  floor: number;
  background: string;
}
export function lookAtMoon(o: MoonLook): string {
  const cue: SnoozakuCue = { ...AT_REST, stride: 0, speed: 0, ...o.cue },
    { images, glows } = SNOOZAKU_MOON.stand!(cue, o.facing),
    laid = new Set([...images, ...glows].map((p) => p.piece)),
    page = paintAtlas(SNOOZAKU_MOON.pieces().filter((p) => laid.has(p.name))),
    canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d")!;
  canvas.width = o.width;
  canvas.height = o.height;
  ctx.fillStyle = o.background;
  ctx.fillRect(0, 0, o.width, o.height);
  ctx.imageSmoothingQuality = "high";
  for (const [list, how] of [
    [images, "source-over"],
    [glows, "lighter"],
  ] as const) {
    ctx.globalCompositeOperation = how;
    for (const p of withCells(list, page.splits)) {
      const f = page.frames[p.piece];
      if (!f) throw Error(`the moon lays "${p.piece}": not painted`);
      ctx.setTransform(o.zoom, 0, 0, o.zoom, o.width / 2, o.height * o.floor);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(p.sx / f.q, p.sy / f.q);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
      ctx.drawImage(
        page.canvas,
        f.x,
        f.y,
        f.w,
        f.h,
        -f.ox * f.q,
        -f.oy * f.q,
        f.w,
        f.h,
      );
    }
  }
  return canvas.toDataURL("image/png");
}
