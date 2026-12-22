/**
 * The comic stickers' pictures (docs/story-stickers.md): WebP made by
 * scripts/sticker-paint from paint/, never painted in the game. A build
 * without story content (the iPhone app while story mode is off:
 * build-tools/story-cut.ts) has none, and a sticker from a newer game isn't
 * here either: both say null, and the sticker's stand-in emote shows.
 */
const URLS = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

/** A sticker's address, or null when this build doesn't have it. */
export const stickerUrl = (id: string): string | null =>
  URLS[`./painted/${id}.webp`] || null;

/** Every sticker this build has. */
export const stickerIds = (): string[] =>
  Object.keys(URLS)
    .map((path) => path.replace(/^\.\/painted\/|\.webp$/g, ""))
    .filter(stickerUrl);

/** Pictures by id, asked for once and kept: decoded, or failed. */
const pictures = new Map<string, HTMLImageElement>();
const settled = new Set<string>();

/**
 * A sticker's picture, loading if it wasn't asked for before (draw it once
 * `complete`), or null when this build doesn't have it.
 */
export function stickerPicture(id: string): HTMLImageElement | null {
  const known = pictures.get(id);
  if (known) return known;
  const url = stickerUrl(id);
  if (!url) return null;
  const image = new Image();
  image.decoding = "async";
  image.src = url;
  pictures.set(id, image);
  void image
    .decode()
    .catch(() => {})
    .finally(() => settled.add(id));
  return image;
}

/**
 * Every sticker asked for, and whether they are all in: a match waits for
 * them behind its loading screen (battle-renderer.ts matchWarm), since
 * anyone in it may send one you don't own. A failed download counts as in.
 */
export function stickersWarm(): boolean {
  const ids = stickerIds();
  for (const id of ids) stickerPicture(id);
  return ids.every((id) => settled.has(id));
}
