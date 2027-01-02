// The painted backdrop of a poster that has one (../backdrop): the arena as
// Blender rendered it from the poster's own camera, and how far each point is.
import type { PictureName } from "./poster";

export interface Behind {
  /** Clear where the scene paints its own sky. */
  painted: HTMLImageElement;
  /** Its sky, where the backdrop has one. */
  sky?: HTMLImageElement;
  /** In the poster's units, along the camera's way ahead; the top row first. */
  far: Float32Array;
}
export async function behindOf(
  folder: string,
  boss: string,
  name: PictureName,
  hasSky: boolean,
): Promise<Behind> {
  const at = `${folder}/behind-${boss}-${name}`,
    missing = (what: string) =>
      Error(`no ${what}: run scripts/boss-posters/backdrop/make.ts ${boss}`),
    picture = async (url: string) => {
      const image = new Image();
      image.src = url;
      await image.decode().catch(() => {
        throw missing(url);
      });
      return image;
    };
  const [painted, sky, answer] = await Promise.all([
    picture(`${at}.png`),
    hasSky ? picture(`${at}-sky.png`) : undefined,
    fetch(`${at}.bin`),
  ]);
  if (!answer.ok) throw missing(`${at}.bin`);
  const far = new Float32Array(await answer.arrayBuffer());
  if (far.length !== painted.width * painted.height)
    throw Error(
      `${at}: ${far.length} distances for ${painted.width} x ${painted.height} points`,
    );
  return { painted, sky, far };
}
