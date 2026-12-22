/**
 * Paint a place's pictures (docs/story-scenery.md, "Painted when the game
 * is built"). Run in a browser page by scripts/story-paint, which
 * saves each as WebP into scenery/painted/. Never loaded by the game: it
 * shows the pictures.
 */
import type { ScenePicture, ScenerySet } from "./scene-picture";

/** WebP quality: soft textures and thin warm lines, no visible loss. */
const QUALITY = 0.88;
/**
 * How much smaller an out-of-focus picture is kept than the one it is made
 * from: blur hides the pixels.
 */
const SOFT_SCALE = 0.5;

function canvasFor(w: number, h: number, opaque = false) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d", { alpha: !opaque });
  if (!c) throw new Error(`story-paint: no 2D context for ${w}×${h}`);
  return { canvas, c };
}

/** Paint one picture at its saved scale (also the trail's: trail/paint/build.ts). */
export function paintPicture(name: string, p: ScenePicture) {
  const k = p.scale ?? 1;
  const { canvas, c } = canvasFor(
    Math.round(p.w * k),
    Math.round(p.h * k),
    p.opaque,
  );
  // The painter draws in the frame's units; the picture is saved at `k`.
  c.setTransform(k, 0, 0, k, 0, 0);
  try {
    p.paint(c);
  } catch (error) {
    throw new Error(
      `story-paint: ${name} (${p.w}×${p.h}) failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  return canvas;
}

/**
 * `source` blurred by `blur` px and kept at SOFT_SCALE of its size. Its
 * edge pixels are first stretched out past each side, so the blur takes
 * in more of the same and the picture keeps its edges solid (blurred with
 * nothing beyond, a layer's sides and foot went see-through).
 */
function soft(source: HTMLCanvasElement, blur: number, opaque: boolean) {
  const w = Math.round(source.width * SOFT_SCALE),
    h = Math.round(source.height * SOFT_SCALE);
  const pad = Math.ceil(blur * 3);
  const W = source.width,
    H = source.height;
  const big = canvasFor(W + pad * 2, H + pad * 2, opaque);
  const b = big.c;
  b.drawImage(source, pad, pad);
  // Left, right and foot: the edge column or row stretched over the pad.
  b.drawImage(source, 0, 0, 1, H, 0, pad, pad, H);
  b.drawImage(source, W - 1, 0, 1, H, W + pad, pad, pad, H);
  b.drawImage(source, 0, H - 1, W, 1, pad, H + pad, W, pad);
  b.drawImage(source, 0, 0, W, 1, pad, 0, W, pad);
  const blurred = canvasFor(W, H, opaque);
  blurred.c.filter = `blur(${blur}px)`;
  blurred.c.drawImage(big.canvas, -pad, -pad);
  blurred.c.filter = "none";
  const { canvas, c } = canvasFor(w, h, opaque);
  c.drawImage(blurred.canvas, 0, 0, w, h);
  big.canvas.width = big.canvas.height = 0;
  blurred.canvas.width = blurred.canvas.height = 0;
  return canvas;
}

/** A canvas as base64 WebP at the scenery's quality. */
export function webpOf(canvas: HTMLCanvasElement) {
  const data = canvas.toDataURL("image/webp", QUALITY);
  if (!data.startsWith("data:image/webp;base64,"))
    throw new Error("story-paint: this browser can't write WebP");
  return data.slice(data.indexOf(",") + 1);
}

/** A set's pictures by name, as base64 WebP. `only` limits it to some names. */
export function paintSet(
  { id, pictures, soft: softened = {} }: ScenerySet,
  only?: readonly string[],
): Record<string, string> {
  const want = (name: string) => !only?.length || only.includes(name);
  const out: Record<string, string> = {};
  const canvases: Record<string, HTMLCanvasElement> = {};
  for (const [name, p] of Object.entries(pictures)) {
    const needed =
      want(name) ||
      Object.entries(softened).some(([s, v]) => want(s) && v.from === name);
    if (!needed) continue;
    canvases[name] = paintPicture(name, p);
    if (want(name)) out[name] = webpOf(canvases[name]);
  }
  for (const [name, { from, blur }] of Object.entries(softened)) {
    if (!want(name)) continue;
    const source = pictures[from];
    if (!source)
      throw new Error(
        `story-paint: ${name} is made from "${from}", which set "${id}" doesn't paint`,
      );
    // The blur is in frame units, as the painters draw: at the source's scale.
    const k = source.scale ?? 1;
    out[name] = webpOf(soft(canvases[from], blur * k, !!source.opaque));
  }
  for (const canvas of Object.values(canvases))
    canvas.width = canvas.height = 0;
  return out;
}
