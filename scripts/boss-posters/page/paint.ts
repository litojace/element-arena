// In the harness page: one picture of one poster, as a PNG.
import { blank, context } from "./canvas";
import { paintPoster } from "./painter";
import type { PictureName } from "./poster";
import { POSTERS } from "./posters";

/** Painted this many times larger, then brought down: smooth edges. */
export async function paintPicture(
  boss: string,
  name: PictureName,
  cuts: string,
  scale: number,
  finer: number,
) {
  const poster = POSTERS[boss],
    picture = poster?.pictures[name];
  if (!picture) throw Error(`no poster picture "${boss} ${name}"`);
  const large = await paintPoster(poster, name, picture, cuts, scale * finer),
    out = blank(picture.size[0] * scale, picture.size[1] * scale),
    c = context(out);
  c.imageSmoothingQuality = "high";
  c.drawImage(large, 0, 0, out.width, out.height);
  return out.toDataURL("image/png");
}
