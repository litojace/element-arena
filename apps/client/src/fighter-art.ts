import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  AVATAR_VIEWBOX,
  creatureSvgRenderer,
  groundEllipse,
  type Flat,
  type SkinLook,
} from "./creature-design";
import type { Facing } from "./animation/controller";

/**
 * The menu art's contact shadow (SVG art units), for anything on its plane:
 * the champion's ground ellipse (ground.ts), the same shape for every
 * champion. A floater keeps it; only its body hovers above.
 */
export function menuShadow(id: CharacterId) {
  return groundEllipse(id);
}
/**
 * How far (art units) to raise a champion on a stage whose floor lies at
 * art y `line` (ground.ts STAGE_FLOOR_Y, LOBBY_FLOOR_Y), so its ground
 * point, where its feet stand and its shadow's centre, lands on that line.
 * Negative lowers it. The stage's floor stays where it is.
 */
export const stageLift = (id: CharacterId, line: number) =>
  Number((menuShadow(id).cy - line).toFixed(3));
/** A viewBox raised by `lift` art units: the art in it moves up, the box
 * and everything else drawn in the box's place stay. */
export function liftedViewBox(viewBox: string, lift: number) {
  const [x, y, w, h] = viewBox.split(/[\s,]+/).map(Number);
  return `${x} ${Number((y + lift).toFixed(3))} ${w} ${h}`;
}
/**
 * The large stage art's soft contact shadow: the champion's ground ellipse
 * (menuShadow) in a soft dark fade, and nothing else. Its centre is where
 * the feet stand (ground.ts). There used to be a small dark spot under each
 * paw too, placed for a standard pair of feet; on Terradon, Halcyra and
 * Shadopus they showed as two dots beside the shadow (owner, 6 Dec: "bỏ
 * đi chỉ cần vòng bóng đen ở giữa là đủ").
 */
export function withSoftGround(svg: string, id: CharacterId) {
  const shadow = menuShadow(id);
  return svg
    .replace(
      "</defs>",
      '<radialGradient id="home-contact"><stop stop-color="#020612" stop-opacity=".65"/><stop offset=".45" stop-color="#020612" stop-opacity=".4"/><stop offset="1" stop-color="#020612" stop-opacity="0"/></radialGradient></defs>',
    )
    .replace(
      /<ellipse class="fighter-shadow"[^>]*\/>/,
      `<g class="home-contact-shadow" stroke="none"><ellipse class="fighter-shadow" cx="${shadow.cx}" cy="${shadow.cy}" rx="${shadow.rx}" ry="${shadow.ry}" fill="url(#home-contact)"/></g>`,
    );
}
/**
 * Give an inline SVG's ids (gradients, filters) a placement-specific suffix.
 *
 * Every copy of a fighter shares ids like "cindrake-down-body". When the first
 * copy in the page sits in a hidden screen (display: none), browsers resolve
 * url(#…) to it and paint nothing, so the visible copy loses its fills and
 * looks see-through. The suffix is stable so re-renders compare equal.
 */
export function scopeIds(svg: string, scope: string) {
  const ids = new Set([...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  if (!ids.size) return svg;
  return svg
    .replace(
      /(\sid=")([^"]+)"/g,
      (_, a: string, id: string) => `${a}${id}-${scope}"`,
    )
    .replace(/url\(#([^)]+)\)/g, (all, id: string) =>
      ids.has(id) ? `url(#${id}-${scope})` : all,
    )
    .replace(/(href=")#([^"]+)"/g, (all, a: string, id: string) =>
      ids.has(id) ? `${a}#${id}-${scope}"` : all,
    );
}
/** A fighter's drawing, ready to be cut to any frame. */
type FighterDrawing = (viewBox?: string) => string;
/**
 * One fighter drawn once, then cut to each frame asked for: several pictures
 * of the same look (warmFighterPictures) cost one drawing.
 */
export function fighterDrawing(
  id: CharacterId,
  look?: SkinLook | null,
  /** Without masked overlays (see creatureLayers). */
  flat: Flat = false,
  /** Which way it faces: the front, or the back and side the battle shows
   * (the Plaza turns fighters with how they walk, plaza-view.ts). */
  dir: Facing = "down",
): FighterDrawing {
  const draw = creatureSvgRenderer(id, dir, "normal", look, flat);
  return (viewBox) => {
    // The whole fighter (its usual frame) paints all it draws, even past its
    // box: a crest or a crown above the frame isn't cut (owner, 15 Dec: no
    // frame limits). The box still sets its size and place on the page. A
    // crop asked for (an avatar's head and shoulders) stays cut.
    const whole = viewBox === undefined ? 'overflow="visible" ' : "";
    return draw(undefined, viewBox).replace(
      "<svg ",
      `<svg role="img" data-fighter="${id}" aria-label="${CHARACTERS[id].name}" ${whole}`,
    );
  };
}
/** One picture of a fighter (fighterDrawing says what each argument does). */
export function fighterArt(
  id: CharacterId,
  viewBox?: string,
  look?: SkinLook | null,
  flat: Flat = false,
  dir: Facing = "down",
) {
  return fighterDrawing(id, look, flat, dir)(viewBox);
}
/** Centred head-and-shoulders portrait for avatars. */
export function fighterAvatar(
  id: CharacterId,
  scope = "avatar",
  look?: SkinLook | null,
) {
  return scopeIds(fighterArt(id, AVATAR_VIEWBOX, look), scope);
}
const pictures = new Map<string, string>();
/**
 * A portrait as one picture (`<img>`) instead of inline SVG, for screens
 * that show many: the Spire's floors list 150 portraits, about 42,000 SVG
 * elements inline, and opening that tab took seconds on a phone (every
 * element styled and laid out). Like a game's icon sprite, each portrait
 * (`key`) is drawn once from `svg()` and every copy shows that drawing.
 * Where pictures can't be made from memory (tests outside a browser), the
 * inline SVG.
 */
export function svgPicture(
  key: string,
  svg: () => string,
  id: CharacterId,
  inline: () => string = svg,
) {
  if (typeof Blob === "undefined" || typeof URL.createObjectURL !== "function")
    return inline();
  let url = pictures.get(key);
  if (!url) {
    url = URL.createObjectURL(new Blob([svg()], { type: "image/svg+xml" }));
    pictures.set(key, url);
  }
  return `<img class="fighter-portrait" src="${url}" alt="${CHARACTERS[id].name}" data-fighter="${id}" draggable="false" decoding="async">`;
}
/**
 * Like svgPicture, but keeping the art's own `<svg>` box (its viewBox, so it
 * lays out exactly as the inline art does), emptied, with the picture as its
 * background. For art whose box CSS sizes as inline SVG.
 */
export function svgBackdrop(
  key: string,
  svg: () => string,
  id: CharacterId,
  inline: () => string = svg,
) {
  if (typeof Blob === "undefined" || typeof URL.createObjectURL !== "function")
    return inline();
  let kept = backdrops.get(key);
  if (!kept) {
    const markup = svg();
    const url = URL.createObjectURL(
      new Blob([markup], { type: "image/svg+xml" }),
    );
    const picture: Backdrop = {
      url,
      viewBox:
        markup.match(/<svg [^>]*viewBox="([^"]*)"/)?.[1] ?? "0 0 200 200",
      decoded: false,
      ready: Promise.resolve(),
    };
    // Drawn and decoded ahead of showing (backdropReady): a card that turns
    // over to a picture still decoding shows an empty face for a frame.
    if (typeof Image === "function") {
      const img = new Image();
      img.src = url;
      picture.ready = img
        .decode()
        .catch(() => {})
        .then(() => {
          picture.decoded = true;
        });
    } else picture.decoded = true;
    kept = picture;
    backdrops.set(key, kept);
  }
  // Which picture it shows (what the art is dressed in), for tests and tools.
  const picture = key.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kept.viewBox}" role="img" data-fighter="${id}" data-picture="${picture}" aria-label="${CHARACTERS[id].name}" style="background:url(${kept.url}) 50% 50% / contain no-repeat"></svg>`;
}
interface Backdrop {
  url: string;
  viewBox: string;
  /** The picture is decoded: shown, it paints in the same frame. */
  decoded: boolean;
  ready: Promise<void>;
}
const backdrops = new Map<string, Backdrop>();
/**
 * Whether svgBackdrop's picture for `key` is decoded (true where pictures
 * aren't used). Not yet: `then` runs once it is.
 */
export function backdropReady(key: string, then?: () => void) {
  const kept = backdrops.get(key);
  if (!kept || kept.decoded) return true;
  if (then) void kept.ready.then(then);
  return false;
}
/**
 * fighterAvatar's portrait as a picture (svgPicture). `draw`: the drawing to
 * cut it from, when there is one already.
 */
export function fighterPortrait(
  id: CharacterId,
  look?: SkinLook | null,
  draw: FighterDrawing = (viewBox) => fighterArt(id, viewBox, look),
) {
  return svgPicture(
    look ? `${id} ${JSON.stringify(look)}` : id,
    () => draw(AVATAR_VIEWBOX),
    id,
    () => fighterAvatar(id, `portrait-${id}`, look),
  );
}
/**
 * The whole fighter on its card of the Fighters screen, one picture per
 * fighter and look, drawn once (svgBackdrop): inline, the grid's 18 fighters
 * were 3,500 SVG elements (masks, gradients) built, styled and laid out on
 * every open, three quarters of a second on a 4× slowed CPU (Nov 2026).
 */
export function fighterCardPicture(
  id: CharacterId,
  look?: SkinLook | null,
  draw: FighterDrawing = (viewBox) => fighterArt(id, viewBox, look),
) {
  return svgBackdrop(
    `roster-card ${id} ${look ? JSON.stringify(look) : ""}`,
    () => draw(),
    id,
  );
}
export function fighterTextureData(id: CharacterId) {
  return "data:image/svg+xml;base64," + btoa(fighterArt(id));
}
