/**
 * The trails' painted pictures, as the game loads them (docs/story-trail.md):
 * WebP made by scripts/trail-paint from trail/paint/, or modeled in Blender
 * by scripts/trail-blender and cut into pieces, never painted in the game.
 * `loadTrailPictures` downloads and decodes a chapter's pictures, and the
 * comic's birds its sky borrows (none by night), before its trail shows (so
 * no ink flashes before the painting), and keeps them for the next look.
 */
import { pictureReady } from "../../../art/picture-ready";
import { pictureUrl as comicPictureUrl } from "../../comic/scenery/pictures";
import pieces from "./painted/pieces.json";
import { BEFORE } from "./trail-turns";

const URLS = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

/** A layer's picture: one file, or the pieces of a modeled one, which a
 *  phone decodes only as they come into view. */
export type LayerPicture =
  string | { aspect: number; pieces: readonly PicturePiece[] };

/** One piece, and where it lies in its layer, in percent. */
export interface PicturePiece {
  url: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A chapter's pictures, by layer. */
export interface TrailPictures {
  far: LayerPicture;
  ground: LayerPicture;
  /** What glides over the sky; none by night. */
  birds?: string;
}

/** The comic's birds that glide over a chapter's sky. Every other sky is one
 *  no bird is up in: night, dusk, the Glare, a storm. The clouds are painted
 *  with the sky (scripts/trail-blender). */
const BIRDS: Readonly<Record<string, string>> = {
  c1: "vale-birds",
  c2: "vale-birds",
};

/** Where the pieces of each modeled picture lie (scripts/trail-blender). */
const CUT: Readonly<
  Record<
    string,
    { aspect: number; pieces: (Omit<PicturePiece, "url"> & { file: string })[] }
  >
> = pieces;

/** A picture by its file's name, or by its pieces' when it was cut. */
function picture(name: string): LayerPicture | undefined {
  const cut = CUT[name];
  if (!cut) return URLS[`./painted/${name}.webp`];
  return {
    aspect: cut.aspect,
    pieces: cut.pieces.map(({ file, ...place }) => ({
      ...place,
      url: URLS[`./painted/${file}.webp`],
    })),
  };
}

/** Every file a layer's picture is made of. */
export const filesOf = (layer: LayerPicture | undefined) =>
  !layer
    ? []
    : typeof layer === "string"
      ? [layer]
      : layer.pieces.map((p) => p.url);

/** A layer's picture as markup. Decoded by now (trailPicturesReady): "async"
 *  would still let the view show some frames before its painting: stops and
 *  a road on black. */
export function layerMarkup(cls: string, layer: LayerPicture | undefined) {
  const image = (attributes: string, url: string) =>
    `<img class="${attributes}" src="${url}" alt="" decoding="sync" draggable="false">`;
  if (!layer) return "";
  if (typeof layer === "string") return image(cls, layer);
  const cut = layer.pieces
    .map((p) =>
      image(
        `wt-piece" style="left:${p.left}%;top:${p.top}%;width:${p.width}%;height:${p.height}%`,
        p.url,
      ),
    )
    .join("");
  return `<div class="${cls}" style="--aspect:${layer.aspect}">${cut}</div>`;
}

/**
 * The addresses of a chapter's pictures, or null when it has none yet.
 * `turned`: as its place looks in the end, or before that (trail-turns.ts).
 */
export function trailPictureUrls(
  chapter: string,
  turned: boolean,
): TrailPictures | null {
  const layer = (name: string) => {
    const own = `trail-${chapter}-${name}`;
    return (turned ? undefined : picture(own + BEFORE)) ?? picture(own);
  };
  const far = layer("far");
  const ground = layer("ground");
  if (!far || !ground) return null;
  const birds = BIRDS[chapter];
  return {
    far,
    ground,
    ...(birds && { birds: comicPictureUrl(birds) }),
  };
}

const decoded = new Map<string, Promise<void>>();

function decode(url: string) {
  let job = decoded.get(url);
  if (!job) {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    job = pictureReady(img);
    // A failed load (offline) is asked again the next time it is wanted.
    job.catch(() => decoded.delete(url));
    decoded.set(url, job);
  }
  return job;
}

/**
 * A chapter's pictures downloaded and decoded. Resolves either way: one
 * that fails is named in the console and its layer shows the sky colour.
 */
export async function loadTrailPictures(
  chapter: string,
  turned: boolean,
): Promise<void> {
  const urls = trailPictureUrls(chapter, turned);
  if (!urls) {
    console.error(
      `story trail: no painted pictures for chapter "${chapter}"; run scripts/trail-paint or scripts/trail-blender`,
    );
    return;
  }
  const files = [urls.far, urls.ground, urls.birds].flatMap(filesOf);
  const settled = await Promise.allSettled(files.map(decode));
  settled.forEach((result, i) => {
    if (result.status === "rejected")
      console.error(
        `story trail: picture ${files[i]} didn't load (chapter ${chapter})`,
        result.reason,
      );
  });
}

/**
 * Resolves once a trail on the page can show whole: its pictures loaded,
 * then its own <img>s decoded, since those are what it draws. (The browser
 * drops the copies decoded ahead when others need the room, as a comic does,
 * and the road then stood on a dark screen without its land.) Resolves
 * either way, so a trail never stays hidden: a picture that can't load is
 * already named by loadTrailPictures. `looks`: the ways its place is drawn
 * (`turned`: both, while it turns).
 */
export async function trailPicturesReady(
  view: HTMLElement,
  chapter: string,
  turned: boolean,
): Promise<void> {
  await loadTrailPictures(chapter, turned);
  const shown = view.querySelectorAll<HTMLImageElement>(
    ".wt-layer > img, .wt-piece",
  );
  await Promise.allSettled(Array.from(shown, (img) => pictureReady(img)));
}
