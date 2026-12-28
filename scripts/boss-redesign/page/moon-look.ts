// In the harness page: the moon in one stance from one side, painting only the
// pieces that stance lays. A look in seconds, before the whole page is painted.
import {
  paintAtlas,
  type Frame,
} from "../../../apps/client/src/boss-redesign/kit/atlas";
import { withCells } from "../../../apps/client/src/boss-redesign/kit/split";
import { SNOOZAKU_MOON } from "../../../apps/client/src/boss-redesign/snoozaku-moon/design";
import {
  BRIM,
  HOLLOW,
  HOOK,
  SPINE,
  MOON_VIEWS,
  SIZE,
  TIED,
} from "../../../apps/client/src/boss-redesign/snoozaku-moon/measures";
import { FACINGS, vec } from "../../../apps/client/src/boss-redesign/kit/view";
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
  /** Draw what it is built on over it: its heights, horns and knots. */
  lines?: boolean;
}
/** A piece cut from its page, seen through its color as the battle tints it. */
function through(
  page: HTMLCanvasElement,
  { x, y, w, h }: Frame,
  tint = 0xffffff,
): HTMLCanvasElement {
  const cut = document.createElement("canvas"),
    ctx = cut.getContext("2d")!,
    lay = () => ctx.drawImage(page, x, y, w, h, 0, 0, w, h);
  cut.width = w;
  cut.height = h;
  lay();
  if (tint === 0xffffff) return cut;
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = `#${tint.toString(16).padStart(6, "0")}`;
  ctx.fillRect(0, 0, w, h);
  // The fill went past the piece: keep what lies on it.
  ctx.globalCompositeOperation = "destination-in";
  lay();
  return cut;
}
/** The heights every side shares, and what hangs on them. */
const HEIGHTS: [name: string, y: number][] = [
  ["floor", 0],
  ["eyes", 101],
  ["hollow", HOLLOW.y - HOLLOW.r],
  ["knots", TIED.y],
  ["lamp's hook", HOOK.y],
];
function constructionLines(
  ctx: CanvasRenderingContext2D,
  facing: number,
  half: number,
) {
  const { view, mirrored } = FACINGS[facing],
    V = MOON_VIEWS[view],
    side = mirrored ? -1 : 1;
  ctx.font = "9px sans-serif";
  for (const [name, up] of HEIGHTS) {
    const { y } = V.at(vec(0, up, 0));
    ctx.strokeStyle = "#ff2d6b";
    ctx.lineWidth = 0.8;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(-half, y);
    ctx.lineTo(half, y);
    ctx.stroke();
    ctx.fillStyle = "#8a0030";
    ctx.fillText(name, -half + 3, y - 2);
  }
  ctx.setLineDash([]);
  ctx.strokeStyle = "#0050ff";
  ctx.lineWidth = 1.6;
  for (const horn of [1, -1]) {
    ctx.beginPath();
    SPINE.forEach(({ x, y, z }, i) => {
      const p = V.at(vec(x * horn, y, z));
      if (i) ctx.lineTo(p.x * side, p.y);
      else ctx.moveTo(p.x * side, p.y);
    });
    ctx.stroke();
  }
  ctx.fillStyle = "#0050ff";
  for (const at of [TIED, vec(-TIED.x, TIED.y, 0), HOOK, BRIM]) {
    const p = V.at(at);
    ctx.beginPath();
    ctx.arc(p.x * side, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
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
      ctx.drawImage(through(page.canvas, f, p.tint), -f.ox * f.q, -f.oy * f.q);
    }
  }
  if (o.lines) {
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.setTransform(
      o.zoom * SIZE,
      0,
      0,
      o.zoom * SIZE,
      o.width / 2,
      o.height * o.floor,
    );
    constructionLines(ctx, o.facing, o.width / 2 / o.zoom);
  }
  return canvas.toDataURL("image/png");
}
