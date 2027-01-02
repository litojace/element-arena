/**
 * A panel's backdrop as elements, from painted pictures
 * (docs/story-scenery.md): painted once by scripts/story-paint in the
 * dens' look and shipped as WebP, never painted in the game (CLAUDE.md: a
 * canvas never paints scenery in a frame). Which pictures each backdrop
 * shows is data, a file per place (backdrops/).
 *
 * The camera moves the layers by their depth (story.css): far least, near
 * most. Each picture is fitted to the panel's height and cropped at its
 * sides (story-scenery.css), so the road lies where the cast's feet do at
 * every panel size (scenery/vale-frame.ts).
 */
import { BACKDROPS, type ComicBackdrop } from "./backdrops";
import {
  LAYER_ORDER,
  type LayerName,
  type SceneBox,
} from "./backdrops/backdrop";
import type { Pace } from "./pace";
import type { Comic } from "./comic-types";
import { lowGraphics } from "../../graphics-quality";
import { looping } from "./loop-nodes";
import { fallingRain, rainLanding } from "./rain-nodes";
import { loadPictures } from "./scenery/pictures";
import { FRAME } from "./scenery/vale-frame";
import { timed } from "./timed-picture";

/** The layers a backdrop has pictures in, far to near. */
export const layersOf = (backdrop: ComicBackdrop): LayerName[] =>
  LAYER_ORDER.filter((name) => BACKDROPS[backdrop].layers[name]?.length);

/** Every picture the backdrops in `backdrops` show. */
export function picturesFor(backdrops: Iterable<ComicBackdrop>): string[] {
  const names = new Set<string>();
  for (const b of backdrops)
    for (const pieces of Object.values(BACKDROPS[b].layers))
      for (const p of pieces ?? []) names.add(p.picture);
  return [...names];
}

/** The painted props some pages' panels place, and what runs over them. */
export function propPicturesFor({ pages }: Pick<Comic, "pages">): string[] {
  return pages.flatMap((page) =>
    page.panels.flatMap((panel) =>
      (panel.props ?? [])
        .flatMap((p) => [p.picture, p.runs?.picture, p.struck?.picture])
        .filter((name) => name !== undefined),
    ),
  );
}

/**
 * Download and decode every picture these pages show (their backdrops' and
 * their painted props'), before they do.
 */
export const loadScenery = (shown: Pick<Comic, "pages">, pace: Pace) =>
  loadPictures(sceneryOf(shown), pace.fetch);
/** The names of those pictures. */
export const sceneryOf = (shown: Pick<Comic, "pages">) => [
  ...picturesFor(
    shown.pages.flatMap((p) => p.panels.map((panel) => panel.backdrop)),
  ),
  ...propPicturesFor(shown),
];

/**
 * CSS for a picture lying at `box` in the frame. The frame is fitted to the
 * panel's height and centred, so heights are shares of the panel's and the
 * way across is a share of the picture's own width, from the middle.
 */
export function boxStyle({ x, y, w, h }: SceneBox): Record<string, string> {
  const share = (v: number) => `${((100 * v) / FRAME.h).toFixed(4)}%`;
  const across = (100 * (x - FRAME.w / 2)) / w;
  return {
    height: share(h),
    bottom: share(FRAME.h - y - h),
    translate: `${across.toFixed(4)}% 0`,
  };
}

/**
 * The elements a layer of `backdrop` holds: a copy of each of its decoded
 * pictures (one picture may stand in several panels), placed and set to
 * move by class. A picture that didn't load is left out.
 */
export function layerPieces(
  backdrop: ComicBackdrop,
  layer: LayerName,
  pictures: ReadonlyMap<string, HTMLImageElement>,
): HTMLElement[] {
  return (BACKDROPS[backdrop].layers[layer] ?? []).flatMap((piece) => {
    const source = pictures.get(piece.picture);
    if (!source) return [];
    if (piece.falls) return timed(piece, fallingRain(piece.falls, source.src));
    if (piece.lands) {
      const hits = rainLanding(piece.lands, source);
      if (piece.front) for (const box of hits) box.dataset.front = "";
      return timed(piece, hits);
    }
    if (piece.loops) {
      const left = piece.anchor === "left" ? "left" : undefined;
      return timed(piece, looping(piece.loops, source, left));
    }
    const img = source.cloneNode() as HTMLImageElement;
    img.alt = "";
    img.setAttribute("aria-hidden", "true");
    img.draggable = false;
    img.className = [
      "sc-scene",
      `is-${piece.anchor ?? "centre"}`,
      piece.motion ? `is-${piece.motion}` : "",
      piece.box ? "is-boxed" : "",
      piece.lamplit ? "is-lamplit" : "",
      piece.rung ? "is-ringing" : "",
      piece.strikes && !lowGraphics() ? "is-striking" : "",
    ]
      .filter(Boolean)
      .join(" ");
    if (piece.across !== undefined)
      img.style.setProperty("--across", `${piece.across}%`);
    img.dataset.picture = piece.picture;
    if (piece.front) img.dataset.front = "";
    if (piece.keepClear) img.dataset.keepClear = "";
    if (piece.box) Object.assign(img.style, boxStyle(piece.box));
    if (piece.rung) {
      const { at, hook } = piece.rung;
      img.style.setProperty("--ring-at", `${at}ms`);
      img.style.setProperty("--hook", `${hook.x}% ${hook.y}%`);
    }
    if (piece.strikes) {
      img.style.setProperty("--strike-at", `${piece.strikes.at}ms`);
      img.style.setProperty("--strike-every", `${piece.strikes.every}ms`);
    }
    return timed(piece, [img]);
  });
}

/**
 * Put a layer's pictures in its slot, under whoever stands in it
 * (ComicActor.layer), but for one in front of them (ScenePiece.front): their box takes the first picture's shape and place,
 * so their spots are parts of the picture. Without a picture they are left
 * out: nobody stands in the air.
 */
export function fillLayer(slot: HTMLElement | null, pieces: HTMLElement[]) {
  if (!slot) return;
  const figures = slot.querySelector<HTMLElement>(":scope > .sc-figures");
  const [first] = pieces;
  // (A timed picture has a box of its own: nobody stands in one.)
  const ground = first instanceof HTMLImageElement ? first : undefined;
  if (figures && ground) {
    figures.style.aspectRatio = `${ground.naturalWidth} / ${ground.naturalHeight}`;
    // Shown as far across as its picture is.
    figures.style.setProperty(
      "--across",
      ground.style.getPropertyValue("--across"),
    );
    figures.classList.add(
      "sc-scene",
      ...ground.className
        .split(" ")
        .filter((name) => /^is-(centre|left)$/.test(name)),
    );
  }
  const inFront = (piece: HTMLElement) => piece.dataset.front !== undefined;
  slot.replaceChildren(
    ...pieces.filter((piece) => !inFront(piece)),
    ...(figures && ground ? [figures] : []),
    ...pieces.filter(inFront),
  );
}
