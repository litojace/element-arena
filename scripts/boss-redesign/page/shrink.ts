// In the harness page: pictures brought down by one scale, as WebP (base64).
import type { EndPicture } from "../end-fit";

const START = "data:image/webp;base64,";

async function smaller(it: EndPicture, scale: number, quality: number) {
  const width = Math.round(it.width * scale),
    height = Math.floor(it.height * scale),
    small = await createImageBitmap(
      new Blob([Uint8Array.from(atob(it.data), (c) => c.charCodeAt(0))]),
      { resizeWidth: width, resizeHeight: height, resizeQuality: "high" },
    ),
    canvas = Object.assign(document.createElement("canvas"), { width, height });
  canvas.getContext("2d")!.drawImage(small, 0, 0);
  const data = canvas.toDataURL("image/webp", quality);
  if (!data.startsWith(START))
    throw Error(`${it.end}: this browser can't write WebP`);
  return { ...it, width, height, data: data.slice(START.length) };
}
export const shrink = (
  pictures: EndPicture[],
  scale: number,
  quality: number,
): Promise<EndPicture[]> =>
  Promise.all(pictures.map((it) => smaller(it, scale, quality)));
