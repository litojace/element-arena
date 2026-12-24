/**
 * The comic stickers' pictures (docs/story-stickers.md): WebP made by
 * scripts/sticker-paint from paint/, never painted in the game. A build
 * without story content (the iPhone app while story mode is off:
 * build-tools/story-cut.ts) has none, and a sticker from a newer game isn't
 * here either: both say null, and the sticker's stand-in emote shows. So does
 * one this player may not see yet (secret-packs.ts), asked each time: they
 * can finish its chapter, or another player sign in, at any moment.
 */
import { stickerShown } from "./secret-packs";

const URLS = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

/** A sticker's address, or null when there is none to show this player. */
export const stickerUrl = (id: string): string | null =>
  (stickerShown(id) && URLS[`./painted/${id}.webp`]) || null;

/** Every sticker this build can show this player. */
export const stickerIds = (): string[] =>
  Object.keys(URLS)
    .map((path) => path.replace(/^\.\/painted\/|\.webp$/g, ""))
    .filter(stickerUrl);

/** Pictures by id, asked for once and kept: decoded, or failed. */
const pictures = new Map<string, HTMLImageElement>();
const settled = new Set<string>();
/**
 * A copy of each, loaded too, for the next line of chat that shows it. A
 * copy made then may not be ready as it shows: some browsers load even a
 * copy of a loaded picture later (Chromium 141 on CI, 24 Dec).
 */
const spares = new Map<string, HTMLImageElement>();

/** Put a new spare by; done once it is in. */
function layBy(id: string, picture: HTMLImageElement): Promise<void> {
  const spare = picture.cloneNode() as HTMLImageElement;
  spares.set(id, spare);
  return spare.decode();
}

/**
 * A sticker's picture, loading if it wasn't asked for before (draw it once
 * `complete`), or null when there is none to show this player.
 */
export function stickerPicture(id: string): HTMLImageElement | null {
  const url = stickerUrl(id);
  if (!url) return null;
  const known = pictures.get(id);
  if (known) return known;
  const image = new Image();
  image.decoding = "async";
  image.src = url;
  pictures.set(id, image);
  void image
    .decode()
    .then(() => layBy(id, image))
    .catch(() => {})
    .finally(() => settled.add(id));
  return image;
}

/**
 * An element of its own to put in the page: the spare, loaded already when
 * the picture is. Null when there is none to show this player.
 */
export function stickerCopy(id: string): HTMLImageElement | null {
  const picture = stickerPicture(id);
  if (!picture) return null;
  const spare = spares.get(id);
  // None yet: its picture is still loading, and a copy loads with it.
  if (!spare) return picture.cloneNode() as HTMLImageElement;
  void layBy(id, picture).catch(() => {});
  return spare;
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
