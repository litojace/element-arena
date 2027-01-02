/**
 * A place that is already a finished picture (scenery/painted/, most modeled
 * in Blender), shown small inside another painting. A painter names it while
 * it loads, `const yard = shipped("gardens-yard")`, and draws `yard()`;
 * scripts/story-paint fetches what was named before it paints, and counts it
 * in the place's hash (inputs.mjs), so the small one follows the big one.
 */
const pictures = new Map<string, HTMLImageElement | undefined>();

export function shipped(name: string) {
  pictures.set(name, undefined);
  return () => {
    const picture = pictures.get(name);
    if (!picture) throw new Error(`shipped: "${name}" was not loaded`);
    return picture;
  };
}

/** Fetches every picture a painter named, from the folder at `painted`. */
export const loadShipped = (painted: string) =>
  Promise.all(
    [...pictures.keys()].map(async (name) => {
      const picture = new Image();
      picture.src = `${painted}${name}.webp`;
      await picture.decode().catch(() => {
        throw new Error(`shipped: no picture at ${picture.src}`);
      });
      pictures.set(name, picture);
    }),
  );
