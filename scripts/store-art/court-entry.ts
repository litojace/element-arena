/**
 * Bundled for the browser by creative-assets.ts. Paints a PvP court with
 * the game's own court art (apps/client/src/courts): its floor and blocks,
 * the stands and the world beyond them, the apron and the surround, so the
 * whole SURROUND_RECT is filled. Then it lays that picture back in
 * perspective, row by row, into a canvas the size of the asset, mirroring
 * the surround past its edges so the ground reaches every corner.
 */
import { ARENAS } from "@arena/shared";
import {
  COURT_APRON,
  COURT_BEYOND,
  STANDS,
  courtBlockFrame,
  courtBlocks,
  paintCourtApron,
  paintCourtBeyond,
  paintCourtBlock,
  paintCourtFloor,
  paintCourtStands,
  paintCourtSurround,
  whenCourtPicturesReady,
  type CourtId,
} from "../../apps/client/src/arena-courts";
import { SURROUND_RECT } from "../../apps/client/src/court-frame";

/** The whole world round a court, k canvas px per world px. */
async function world(id: CourtId, k: number) {
  await whenCourtPicturesReady(id, "store art");
  const R = SURROUND_RECT;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(R.w * k);
  canvas.height = Math.round(R.h * k);
  const c = canvas.getContext("2d")!;
  c.scale(k, k);
  const at = (x: number, y: number, paint: () => void) => {
    c.save();
    c.translate(x - R.x, y - R.y);
    paint();
    c.restore();
  };
  at(R.x, R.y, () => paintCourtSurround(c, id));
  at(0, -(STANDS + COURT_BEYOND), () => paintCourtBeyond(c, id));
  at(0, -STANDS, () => paintCourtStands(c, id));
  at(0, 900, () => paintCourtApron(c, id));
  const layout = ARENAS[id];
  at(0, 0, () => {
    paintCourtFloor(c, id, layout);
    // Blocks from the back to the front, as the match sorts them.
    courtBlocks(layout)
      .map((p, i) => ({ ...p, i }))
      .sort((a, b) => a.o.y + a.o.h - (b.o.y + b.o.h))
      .forEach((p) => {
        const f = courtBlockFrame(p.o);
        c.save();
        c.translate(f.x, f.y);
        paintCourtBlock(c, p.o, p.i, id, p.shifting);
        c.restore();
      });
  });
  void COURT_APRON;
  return canvas;
}

/** How the camera sees the court (all in the asset's px, or world px). */
export type View = {
  width: number;
  height: number;
  /** Screen row of the horizon. */
  horizon: number;
  /** Screen column the court's centre line (world x `u`) runs up. */
  cx: number;
  u: number;
  /** World y seen at screen row `y`, and screen px per world px there. */
  y: number;
  v: number;
  scale: number;
  /** Vertical squash of the ground (1 = seen from straight above). */
  fore: number;
};

(window as any).paintCourtView = async (id: CourtId, k: number, view: View) => {
  const R = SURROUND_RECT;
  const src = await world(id, k);
  const out = document.createElement("canvas");
  out.width = view.width;
  out.height = view.height;
  const c = out.getContext("2d")!;
  c.imageSmoothingQuality = "high";
  // Rows below the horizon: depth ratio r = d0 / d (1 at the bottom row).
  const d0 = view.height - view.horizon;
  const rAt = (y: number) => d0 / (y - view.horizon);
  const rRef = rAt(view.y);
  const p0 = view.scale * rRef; // px per world px at the bottom row
  const q = d0 / (view.fore * p0); // world y per unit of r
  const v0 = view.v + (rRef - 1) * q; // world y at the bottom row
  // World px to source px, mirrored past the surround's edges.
  const span = R.w;
  for (let y = Math.ceil(view.horizon + 1); y < view.height; y++) {
    const r = rAt(y + 0.5);
    // Past the far edge of the world beyond the stands: sky (left clear).
    let v = v0 - (r - 1) * q - R.y;
    if (v < 0) continue;
    const vh = R.h;
    if (v > vh) v = Math.max(0, 2 * vh - v);
    const sy = Math.min(src.height - 1, Math.floor(v * k));
    // World x across this row.
    const ppx = p0 / r;
    const uL = view.u - view.cx / ppx - R.x;
    const uR = view.u + (view.width - view.cx) / ppx - R.x;
    let t = Math.floor(uL / span);
    while (t * span < uR) {
      const a = Math.max(uL, t * span);
      const b = Math.min(uR, (t + 1) * span);
      const dx0 = (a - uL) * ppx;
      const dw = (b - a) * ppx;
      const local0 = a - t * span;
      const localW = b - a;
      c.save();
      if (t % 2 === 0) {
        c.drawImage(src, local0 * k, sy, localW * k, 1, dx0, y, dw, 1.5);
      } else {
        // A mirrored copy: flip the destination span.
        c.translate(dx0 + dw, 0);
        c.scale(-1, 1);
        c.drawImage(
          src,
          (span - local0 - localW) * k,
          sy,
          localW * k,
          1,
          0,
          y,
          dw,
          1.5,
        );
      }
      c.restore();
      t++;
    }
  }
  return out.toDataURL("image/png");
};
