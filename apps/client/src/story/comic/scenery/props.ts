/**
 * Props the comic places that have a painted picture in the Vale's look
 * (docs/story-scenery.md): a panel's rock (`props: [{ rock }]`, the Plaza
 * kit's GFX.rock seed) and the picture painted from its silhouette
 * (scenery/paint/vale-boulder.ts). A rock with none keeps the kit's sprite.
 */
export const PAINTED_ROCKS: Readonly<Record<number, string>> = {
  7: "vale-boulder",
};
