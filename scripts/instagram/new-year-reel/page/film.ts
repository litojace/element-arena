/** What the page does for render.mjs: the film, a frame or a strip at a time. */
import { canvas, H, W } from "../../christmas-reel/kit";
import { makeFilm } from "../film";

let film: ReturnType<typeof makeFilm> | undefined;
const ready = () => (film ??= makeFilm());
const jpeg = async (c: HTMLCanvasElement, quality = 0.95) => {
  const blob = await new Promise<Blob>((ok, no) =>
    c.toBlob(
      (b) => (b ? ok(b) : no(new Error("no JPEG"))),
      "image/jpeg",
      quality,
    ),
  );
  let text = "";
  const bytes = new Uint8Array(await blob.arrayBuffer());
  for (let i = 0; i < bytes.length; i += 0x8000)
    text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return "," + btoa(text);
};
export const frame = async (t: number) => jpeg((await ready()).frame(t));
/** The 9:16 story still: the last frame, its words lowered under the story's top bar. */
export const story = async (t: number) => jpeg((await ready()).frame(t, 60));
/** The cover: the last frame without the App Store badge. */
export const cover = async (t: number) =>
  jpeg((await ready()).frame(t, 0, true));
/** TikTok's cut: the same film, its end without the store's lines. */
export const clean = async (t: number) =>
  jpeg((await ready()).frame(t, 0, false, true));
/** Moments side by side: `box` (x, y, w, h) of each frame at `scale`. */
export async function strip(o: {
  times: number[];
  across: number;
  scale: number;
  box?: number[];
}) {
  const f = await ready();
  const [x, y, w, h] = o.box ?? [0, 0, W, H];
  const cw = Math.round(w * o.scale),
    ch = Math.round(h * o.scale);
  const { c, g } = canvas(
    cw * o.across,
    ch * Math.ceil(o.times.length / o.across),
  );
  g.font = "700 20px monospace";
  o.times.forEach((t, i) => {
    const px = (i % o.across) * cw,
      py = Math.floor(i / o.across) * ch;
    g.drawImage(f.frame(t), x, y, w, h, px, py, cw - 3, ch - 3);
    g.fillStyle = "#000";
    g.fillRect(px, py, 66, 24);
    g.fillStyle = "#fff";
    g.fillText(t.toFixed(2), px + 6, py + 18);
  });
  return jpeg(c, 0.9);
}
