/** In the page: Cragmuff's faces on his head (cragmuff-sheet.ts). */
import { CRAGMUFF_CROWNED } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/design";

const CELL = { w: 200, h: 170, zoom: 1.9 };
/** His face at rest has names of its own. */
const MOUTH_OF: Record<string, string> = { idle: "pout" };

/** A PNG in base64: a column a face, a row a view. */
export function drawFaces(faces: readonly string[]): string {
  const pieces = new Map(
    CRAGMUFF_CROWNED.pieces("story").map((p) => [p.name, p]),
  );
  const views = [0, 1, 2],
    { w, h, zoom } = CELL;
  const canvas = document.createElement("canvas");
  canvas.width = faces.length * w;
  canvas.height = views.length * h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#a9b9cb";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const v of views)
    faces.forEach((face, i) => {
      const mood = face.split("@")[0],
        eyes = pieces.has(`eyes_${v}_${face}`) ? face : mood;
      ctx.save();
      ctx.beginPath();
      ctx.rect(i * w + 2, v * h + 2, w - 4, h - 4);
      ctx.clip();
      ctx.translate((i + 0.5) * w, (v + 0.42) * h);
      ctx.scale(zoom, zoom);
      for (const name of [
        `head_${v}`,
        `eyes_${v}_${eyes}`,
        `mouth_${v}_${MOUTH_OF[mood] ?? mood}`,
      ]) {
        const piece = pieces.get(name);
        if (!piece) throw new Error(`cragmuff-faces: no piece ${name}`);
        ctx.save();
        piece.paint(ctx);
        ctx.restore();
      }
      ctx.restore();
      ctx.fillStyle = "#111";
      ctx.font = "12px sans-serif";
      ctx.fillText(face, i * w + 6, (v + 1) * h - 8);
    });
  return canvas.toDataURL("image/png").split(",")[1];
}
