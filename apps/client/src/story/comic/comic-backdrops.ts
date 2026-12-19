/**
 * A panel's backdrop in three layers at three depths, from painted
 * pictures of Stonewool Vale (scenery/, docs/story-scenery.md): painted
 * once by scripts/story-paint in the dens' look and shipped as WebP, never
 * painted in the game (CLAUDE.md: a canvas never paints scenery in a frame).
 *
 * - far: the morning sky, the far range, the red mesas with their amber
 *   seams, the Coliseum small on the horizon with its gate shut; over it
 *   the cotton clouds, drifting, and a few birds gliding across;
 * - middle: the hills, the road east between pale woolly grass, the pines
 *   and the Trail's End signpost, the well, walls and sheep, where the
 *   cast stands;
 * - near: what frames the shot in front of the cast (a tuft with flowers,
 *   swaying; clods of dirt in the air when the ground bursts).
 *
 * The camera moves the layers by their depth (story.css): far least, near
 * most. A close shot shows far and middle out of focus (painted so).
 * Each picture is fitted to the panel's height and cropped at its sides
 * (story-scenery.css), so the road lies where the cast's feet do at every
 * panel size (scenery/vale-frame.ts).
 */
import type { Comic, ComicBackdrop } from "./comic-types";
import { loadPictures } from "./scenery/pictures";
import { PAINTED_ROCKS } from "./scenery/props";

export { HORIZON, ROAD_BOTTOM, ROAD_TOP } from "./scenery/vale-frame";

/** How deep each layer is: how much of the camera's pan it follows. */
export const LAYER_DEPTH = { far: 0.2, mid: 1, near: 1.6 } as const;
export type LayerName = keyof typeof LAYER_DEPTH;
const LAYER_ORDER: readonly LayerName[] = ["far", "mid", "near"];

/** One painted picture in a layer: which, where it sits, how it moves. */
export interface ScenePiece {
  picture: string;
  /**
   * Where it sits (story-scenery.css): centred at full height, its sides
   * cropped (a wide picture); the sky's top half; the panel's left foot;
   * small and high (the birds).
   */
  anchor?: "centre" | "top" | "left" | "flock";
  /** Clouds drift, birds glide across, a near tuft sways (story-scenery.css). */
  motion?: "drift" | "glide" | "sway";
}

const SKY: ScenePiece[] = [
  { picture: "vale-far" },
  { picture: "vale-clouds", anchor: "top", motion: "drift" },
  { picture: "vale-birds", anchor: "flock", motion: "glide" },
];

/** What each backdrop shows in each of its layers. */
export const BACKDROP_PIECES: Readonly<
  Record<ComicBackdrop, Partial<Record<LayerName, readonly ScenePiece[]>>>
> = {
  "vale-wide": {
    far: SKY,
    mid: [{ picture: "vale-mid" }],
    near: [{ picture: "vale-near", anchor: "left", motion: "sway" }],
  },
  "vale-medium": { far: SKY, mid: [{ picture: "vale-mid" }] },
  "vale-close": {
    far: [{ picture: "vale-far-soft" }],
    mid: [{ picture: "vale-mid-soft" }],
  },
  burst: { near: [{ picture: "burst-near" }] },
  close: {},
};

/** Which layers each backdrop paints (near goes in front of the cast). */
export const BACKDROP_LAYERS = Object.fromEntries(
  Object.entries(BACKDROP_PIECES).map(([backdrop, pieces]) => [
    backdrop,
    LAYER_ORDER.filter((name) => pieces[name]?.length),
  ]),
) as Readonly<Record<ComicBackdrop, LayerName[]>>;

/** A backdrop of the Vale (sky, horizon and road), not a burst or a plain close-up. */
export const isVale = (b: ComicBackdrop) => b.startsWith("vale-");

/** Every picture the backdrops in `backdrops` show. */
export function picturesFor(backdrops: Iterable<ComicBackdrop>): string[] {
  const names = new Set<string>();
  for (const b of backdrops)
    for (const pieces of Object.values(BACKDROP_PIECES[b]))
      for (const p of pieces ?? []) names.add(p.picture);
  return [...names];
}

/** The painted props a comic's panels place (their rocks with a picture). */
export function propPicturesFor(comic: Comic): string[] {
  return comic.pages.flatMap((page) =>
    page.panels.flatMap((panel) =>
      (panel.props ?? []).flatMap((p) => {
        const name = PAINTED_ROCKS[p.rock];
        return name ? [name] : [];
      }),
    ),
  );
}

/**
 * Download and decode every picture a comic shows (its backdrops' and its
 * painted props'), before it opens.
 */
export const loadScenery = (comic: Comic) =>
  loadPictures([
    ...picturesFor(
      comic.pages.flatMap((p) => p.panels.map((panel) => panel.backdrop)),
    ),
    ...propPicturesFor(comic),
  ]);

/** A rock's painted picture, decoded, or undefined (it keeps the kit's sprite). */
export const paintedRock = (
  rock: number,
  pictures: ReadonlyMap<string, HTMLImageElement>,
) => {
  const name = PAINTED_ROCKS[rock];
  return name ? pictures.get(name) : undefined;
};

/**
 * The elements a layer of `backdrop` holds: a copy of each of its decoded
 * pictures (one picture may stand in several panels), placed and set to
 * move by class. A picture that didn't load is left out.
 */
export function layerPieces(
  backdrop: ComicBackdrop,
  layer: LayerName,
  pictures: ReadonlyMap<string, HTMLImageElement>,
): HTMLImageElement[] {
  return (BACKDROP_PIECES[backdrop][layer] ?? []).flatMap((piece) => {
    const source = pictures.get(piece.picture);
    if (!source) return [];
    const img = source.cloneNode() as HTMLImageElement;
    img.alt = "";
    img.setAttribute("aria-hidden", "true");
    img.draggable = false;
    img.className = [
      "sc-scene",
      `is-${piece.anchor ?? "centre"}`,
      piece.motion ? `is-${piece.motion}` : "",
    ]
      .filter(Boolean)
      .join(" ");
    img.dataset.picture = piece.picture;
    return [img];
  });
}
