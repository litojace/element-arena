/**
 * Bundled for the browser by creative-assets.ts: paints a PvP court's floor
 * and its blocks (the game's own court art, apps/client/src/courts) into a
 * canvas, and hands it back as a PNG data URI.
 */
import { ARENAS } from "@arena/shared";
import {
  courtBlockFrame,
  courtBlocks,
  paintCourtBlock,
  paintCourtFloor,
  type CourtId,
} from "../../apps/client/src/arena-courts";

(window as any).paintCourt = (id: CourtId, scale: number) => {
  const layout = ARENAS[id];
  const canvas = document.createElement("canvas");
  canvas.width = 1600 * scale;
  canvas.height = 900 * scale;
  const c = canvas.getContext("2d")!;
  c.scale(scale, scale);
  paintCourtFloor(c, id, layout);
  // Blocks from the back to the front, as the match sorts them.
  const pieces = courtBlocks(layout)
    .map((p, i) => ({ ...p, i }))
    .sort((a, b) => a.o.y + a.o.h - (b.o.y + b.o.h));
  pieces.forEach((p) => {
    const f = courtBlockFrame(p.o);
    c.save();
    c.translate(f.x, f.y);
    paintCourtBlock(c, p.o, p.i, id, p.shifting);
    c.restore();
  });
  return canvas.toDataURL("image/png");
};
