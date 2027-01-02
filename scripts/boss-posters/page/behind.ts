// The painted backdrop of a poster that has one (../backdrop): the arena as
// Blender rendered it from the poster's own camera, and how far each point is.
import type { PictureName } from "./poster";

export interface Behind {
  /** Clear where the scene paints its own sky. */
  painted: HTMLImageElement;
  /** In the poster's units, along the camera's way ahead; the top row first. */
  far: Float32Array;
}
export async function behindOf(
  folder: string,
  boss: string,
  name: PictureName,
): Promise<Behind> {
  const at = `${folder}/behind-${boss}-${name}`,
    missing = () =>
      Error(`no backdrop at ${at}: run scripts/boss-posters/backdrop/make.ts`),
    painted = new Image();
  painted.src = `${at}.png`;
  const [, answer] = await Promise.all([
    painted.decode().catch(() => {
      throw missing();
    }),
    fetch(`${at}.bin`),
  ]);
  if (!answer.ok) throw missing();
  const far = new Float32Array(await answer.arrayBuffer());
  if (far.length !== painted.width * painted.height)
    throw Error(
      `${at}: ${far.length} distances for ${painted.width} x ${painted.height} points`,
    );
  return { painted, far };
}
