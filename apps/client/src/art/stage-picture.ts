import { isIOSDevice } from "../render-budget";

/**
 * A stage's still fighter (fighterStageArt: the Lobby's, its seats', the
 * roster's, the pick room's) as one picture in its `<svg>` box, instead of
 * the whole drawing inline.
 *
 * Inline, the drawing is about 440 SVG elements, a third of the Lobby's
 * page. The browser styles them again whenever something around them
 * changes: a screen opening over the Lobby covers the stage, and closing it
 * uncovers it, so every open and close styled all of them, twice. On a
 * Moto G Stylus 2025 (21 Dec 2026, "lag đủ chỗ") that was over a third of
 * what each tap restyled. As a picture it is two elements: the same
 * `<svg>` box (its viewBox, attributes and CSS as before) holding one
 * `<image>`, drawn by the browser at the screen's own density.
 *
 * The picture reaches STAGE_PICTURE_ROOM past the box on every side, shown
 * by the box's `overflow="visible"`, so a crest or a halo past the frame is
 * drawn as inline (owner, 15 Dec: no frame limits).
 *
 * It is shown only once decoded: until then the inline drawing shows, and
 * is swapped for the picture where it stands, so a stage never shows an
 * empty frame. Outside a browser (tests), the inline drawing.
 */

/**
 * Room around the frame the picture covers (art units). Every fighter, skin
 * and stage paints at least 17 units inside the stage's frame (RIG_FRAME)
 * on each side (measured over all 1,530, 21 Dec 2026); the room keeps
 * bigger art whole too.
 */
export const STAGE_PICTURE_ROOM = 40;

const SVG_NS = "http://www.w3.org/2000/svg";

interface Picture {
  url: string;
  /** The frame [x, y, w, h] grown by the room, where the image lies. */
  box: number[];
  decoded: boolean;
  failed: boolean;
  /** Marks inline drawings waiting for this picture. */
  tag: string;
}
const pictures = new Map<string, Picture>();
let tags = 0;

/**
 * Where pictures are made: a browser, not an iPhone or iPad yet. Safari's
 * drawing of an SVG picture inside an SVG at 3× has not been looked at on a
 * device (21 Dec 2026: only Chromium could be checked), and an iPhone
 * restyles these quickly enough; until it is, iOS keeps the inline drawing
 * exactly as before.
 */
const canMake = () =>
  typeof document !== "undefined" &&
  typeof Image === "function" &&
  typeof Blob !== "undefined" &&
  typeof URL.createObjectURL === "function" &&
  !isIOSDevice();

/** The root `<svg …>` tag's viewBox, as numbers. */
const rootViewBox = (svg: string) =>
  svg
    .match(/^<svg\b[^>]*?\sviewBox="([^"]+)"/)?.[1]
    .split(/[\s,]+/)
    .map(Number);

/**
 * `svg` (a stage's still fighter, its root an `<svg>` with a viewBox) as one
 * picture once decoded, else as it is. `key`: what the drawing shows (the
 * same key, the same picture, whichever stage shows it).
 */
export function stagePicture(key: string, svg: string): string {
  const frame = rootViewBox(svg);
  if (!frame || frame.length !== 4 || frame.some((n) => !Number.isFinite(n)))
    return svg;
  if (!canMake()) return svg;
  const picture = pictures.get(key) ?? make(key, svg, frame);
  if (picture.failed) return svg;
  if (picture.decoded) return pictureMarkup(svg, picture);
  // The inline drawing, marked to be swapped once the picture is decoded.
  return svg.replace(/^<svg\b/, `<svg data-stage-picture="${picture.tag}"`);
}

function make(key: string, svg: string, frame: number[]): Picture {
  const [x, y, w, h] = frame;
  const r = STAGE_PICTURE_ROOM;
  const box = [x - r, y - r, w + 2 * r, h + 2 * r];
  // The same drawing, seeing the room around its frame.
  const grown = svg.replace(
    /^(<svg\b[^>]*?\sviewBox=")[^"]+"/,
    `$1${box.join(" ")}"`,
  );
  const url = URL.createObjectURL(new Blob([grown], { type: "image/svg+xml" }));
  const picture: Picture = {
    url,
    box,
    decoded: false,
    failed: false,
    tag: `p${++tags}`,
  };
  pictures.set(key, picture);
  const img = new Image();
  img.src = url;
  img.decode().then(
    () => {
      picture.decoded = true;
      swapIn(picture);
    },
    () => {
      // Not drawable as a picture here: the inline drawing stays.
      picture.failed = true;
    },
  );
  return picture;
}

/** The image the box holds. */
const imageMarkup = (p: Picture) =>
  `<image class="stage-picture" href="${p.url}" x="${p.box[0]}" y="${p.box[1]}" width="${p.box[2]}" height="${p.box[3]}" preserveAspectRatio="none"/>`;

/** The root tag as it is (viewBox, role, label, overflow), holding the image. */
function pictureMarkup(svg: string, p: Picture) {
  const open = svg.match(/^<svg\b[^>]*>/)![0];
  return `${open}${imageMarkup(p)}</svg>`;
}

/** Inline drawings waiting for `p`, swapped for it where they stand, with
 *  their attributes as they are now (a viewBox a stage set since) and the
 *  wearer's cosmetics behind and in front of it (still-cosmetics.ts). */
function swapIn(p: Picture) {
  for (const old of Array.from(
    document.querySelectorAll<SVGSVGElement>(
      `svg[data-stage-picture="${p.tag}"]`,
    ),
  )) {
    const box = document.createElementNS(SVG_NS, "svg");
    for (const a of Array.from(old.attributes))
      if (a.name !== "data-stage-picture") box.setAttribute(a.name, a.value);
    box.innerHTML = imageMarkup(p);
    const worn = (side: string) =>
      old.querySelector(`:scope > .still-fx[data-still-fx$="-${side}"]`);
    box.prepend(...[worn("behind")].filter((n) => n !== null));
    box.append(...[worn("front")].filter((n) => n !== null));
    old.replaceWith(box);
  }
}
