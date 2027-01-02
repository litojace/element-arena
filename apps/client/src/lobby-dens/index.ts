/**
 * Dens on the page (docs/lobby-dens.md): each den's drawing is its own
 * small script, loaded behind the loading screen (preloadDens) or the first
 * time it is shown, so the game's own code carries none of them. Rules and prices are in
 * packages/shared/src/lobby-dens.ts; the look and the motion in
 * themes/poster/lobby-dens.css.
 */
import {
  DEFAULT_DEN,
  DEN_IDS,
  isDenId,
  type DenId,
} from "../../../../packages/shared/src/lobby-dens";
import { ahead } from "../art/ahead-line";
import { pictureReady } from "../art/picture-ready";
import { handAngles } from "./hand-angles";
import {
  cameraTransform,
  denCamera,
  denScale,
  denView,
  STILL_CAMERA,
  type DenCamera,
  type DenStand,
  type DenView,
} from "./camera";
import { DEN_FLOOR } from "./floors";

type Draw = () => string;
const loaders = import.meta.glob<{ default: Draw }>("./dens/*.ts");
/**
 * Each den painted (docs/lobby-dens.md, "Painted when the game is built"):
 * its markup with its pictures' addresses, made by `scripts/den-paint/` and
 * kept in `painted/`. The game only downloads them: painting a den in the
 * page took seconds of every start (8 Dec).
 */
const painted = import.meta.glob<{ default: string }>("./painted/*.ts");
/**
 * Each den's thumbnail: the whole den, still, as one small picture made
 * with the painted ones (scripts/den-paint, painted/<den>/
 * den-<den>-thumb.webp). The den picker's tiles show these, never a den's
 * whole drawing (denThumb).
 */
const thumbs = import.meta.glob<string>("./painted/*/den-*-thumb.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const drawn = new Map<DenId, string>();
/** Each den's ink drawing: shown until its painted one has loaded. */
const flat = new Map<DenId, string>();
const loading = new Map<DenId, Promise<string>>();

/** A den's ink drawing (its own small script), loaded once. */
async function inkOf(id: DenId): Promise<string> {
  const kept = flat.get(id);
  if (kept) return kept;
  const loader = loaders[`./dens/${id}.ts`];
  if (!loader) throw new Error(`No den ${id}`);
  const ink = (await loader()).default();
  flat.set(id, ink);
  return ink;
}

/** Every picture a drawing shows, by its address (small ones are inline). */
const picturesOf = (art: string) => [
  ...new Set(
    [...art.matchAll(/<image[^>]* href="([^"]+)"/g)]
      .map((m) => m[1])
      .filter((url) => !url.startsWith("data:")),
  ),
];
/**
 * Every picture a den has asked for, kept: downloaded once and held, so a
 * den shown again never goes back to the network for one.
 */
const pictures = new Map<string, HTMLImageElement>();
/** A picture downloaded (`whole`: and decoded, ready to draw). */
function pictureOf(url: string, whole: boolean): Promise<unknown> {
  let picture = pictures.get(url);
  if (!picture) {
    picture = new Image();
    picture.decoding = "async";
    picture.src = url;
    pictures.set(url, picture);
  }
  const held = picture;
  const ready = whole
    ? pictureReady(held)
    : held.complete && held.naturalWidth
      ? Promise.resolve()
      : new Promise<void>((done, failed) => {
          held.addEventListener("load", () => done(), { once: true });
          held.addEventListener("error", () => failed(new Error(url)), {
            once: true,
          });
        });
  // One that failed is asked for again the next time its den is wanted.
  return ready.catch((error: unknown) => {
    if (pictures.get(url) === held) pictures.delete(url);
    throw error;
  });
}
/**
 * A den's painted drawing with every picture downloaded, so it shows whole
 * at once, never piece by piece; `whole` also decodes them (the den the
 * Lobby opens in: its first frame is ready). Fails if one picture does
 * (offline, a den never visited): the den then keeps its ink drawing.
 */
async function paintedOf(id: DenId, whole: boolean): Promise<string> {
  const art = await markupOf(id);
  await Promise.all(picturesOf(art).map((url) => pictureOf(url, whole)));
  return art;
}
/** A den's painted markup, its pictures not asked for yet. */
async function markupOf(id: DenId): Promise<string> {
  const load = painted[`./painted/${id}.ts`];
  if (!load) throw new Error(`No painted den ${id}`);
  return (await load()).default;
}
/** A den downloaded before anyone asks for it, picture by picture in the
 *  line (art/ahead-line.ts). One tapped meanwhile asks for its own at once. */
async function denAhead(id: DenId) {
  const urls = picturesOf(await markupOf(id));
  await Promise.allSettled(
    urls.map((url) => ahead("dens", () => pictureOf(url, false))),
  );
  return denArt(id, false);
}

/**
 * A den's drawing, loaded once, then kept: painted, or in ink where its
 * pictures can't load (asked for again the next time the den is wanted).
 */
export function denArt(id: DenId, whole = true): Promise<string> {
  const kept = drawn.get(id);
  if (kept) return Promise.resolve(kept);
  let load = loading.get(id);
  if (!load) {
    load = paintedOf(id, whole)
      .then(
        (art) => {
          drawn.set(id, art);
          return art;
        },
        () => inkOf(id),
      )
      .finally(() => loading.delete(id));
    loading.set(id, load);
  }
  return load;
}

/**
 * Every den, loaded ahead while the loading screen is up (accounts.ts
 * warmLobby), so the Lobby's den, the picker's pictures and a den you
 * choose all show at once, painted, with nothing left to fetch (owner,
 * 5 Dec: "cho khách đợi chút cũng không sao"; 9 Dec: switching dens had a
 * delay, and a den first shown in ink and was painted seconds later while
 * its pictures came in). Eight small scripts, then every den's pictures:
 * 171 files, about 2.8 MB, and the eight painted drawings' own scripts,
 * about 0.9 MB, the first time; kept by the service worker after that. The
 * den the Lobby opens in is decoded too; the others are downloaded and
 * decode as they are first drawn (all eight decoded at once is more memory
 * than an older phone has to spare). The loading screen waits for
 * all of it as it waits for the Lobby's panels, never past its caps
 * (startup-curtain.ts): on a slow first visit the rest comes in behind
 * the Lobby, and a den tapped before its pictures are in shows in ink at
 * once and painted when they are. Never fails: a den that didn't load
 * loads when it shows.
 */
export async function preloadDens(first?: DenId): Promise<unknown> {
  // Every drawing's code at once (small), so any den can show in ink.
  await Promise.allSettled(DEN_IDS.map(inkOf));
  // The den the Lobby opens in first, whole, so the others' pictures never
  // hold it back on a slow connection; then theirs, all at once, with the
  // picker's eight thumbnails (decoded: small, and its sheet opens on them).
  const opens = first ?? DEFAULT_DEN;
  await denArt(opens).catch(() => "");
  return Promise.allSettled([
    ...Object.values(thumbs).map((url) =>
      ahead("dens", () => pictureOf(url, true)),
    ),
    ...DEN_IDS.filter((id) => id !== opens).map(denAhead),
  ]);
}

/**
 * A den's thumbnail for the picker's tile and its purchase confirmation: one
 * small picture (640×288, 17 to 31 KB), in before the Lobby shows
 * (preloadDens). The picker drew every den whole in every tile, eight
 * drawings and every den's pictures decoded at once, which held a frame
 * for 290 to 630 ms at a quarter of a desktop's speed as the sheet opened:
 * the den behind it stuttered (owner, 10 Dec).
 */
export function denThumb(id: DenId) {
  const src = thumbs[`./painted/${id}/den-${id}-thumb.webp`];
  return src
    ? `<img src="${src}" alt="" decoding="async" draggable="false" data-den-pic="${id}">`
    : "";
}
/** A den's ink drawing, for a thumbnail whose picture didn't load (offline). */
export const denInk = (id: DenId) => inkOf(id);

let drawings = 0;
/**
 * The markup with ids of its own: the stage and the picker's thumbnails may
 * show the same den at once, and two equal ids on a page would point each
 * gradient at whichever came first.
 */
export function ownIds(art: string) {
  const prefix = `den${++drawings}-`;
  return art
    .replace(/id="den-/g, `id="${prefix}`)
    .replace(/url\(#den-/g, `url(#${prefix}`);
}

/**
 * Show a den in a box: the box keeps what it shows until the new drawing has
 * loaded (no empty flash), and a newer call wins over an older one still
 * loading. Resolves to whether this den is now showing.
 */
export async function showDen(
  box: HTMLElement,
  wanted: unknown,
): Promise<boolean> {
  const id: DenId = isDenId(wanted) ? wanted : DEFAULT_DEN;
  if (box.dataset.den === id && box.firstElementChild) return true;
  box.dataset.denWanted = id;
  // Painted already: show that. Otherwise its ink drawing at once (its own
  // small script, never waiting on pictures), then the painted one the
  // moment its pictures are in.
  let art = drawn.get(id);
  const painted = art ? undefined : denArt(id);
  if (!art) {
    try {
      art = await inkOf(id);
    } catch {
      if (id === DEFAULT_DEN) return false;
      return showDen(box, DEFAULT_DEN);
    }
  }
  if (box.dataset.denWanted !== id || !box.isConnected) return false;
  const ink = art;
  put(box, id, ink);
  void painted?.then(
    (art) => {
      // (The ink again where its pictures didn't load: leave it be.)
      if (art !== ink && box.dataset.denWanted === id && box.isConnected)
        paintIn(box, id, art);
    },
    () => {},
  );
  return true;
}

/**
 * The painted drawing in place of the ink one: the same <svg> element kept
 * (its camera transform, a glide still running), only what is inside it
 * changes, so nothing jumps and nothing holding the drawing loses it
 * (#1085). Its moving pieces come in beside it (.den-plane,
 * motion-layers.ts), where the camera already stands.
 */
function paintIn(box: HTMLElement, id: DenId, art: string) {
  const svg = box.querySelector<SVGSVGElement>(":scope > svg");
  if (!svg || box.dataset.den !== id) return put(box, id, art);
  const tpl = document.createElement("template");
  tpl.innerHTML = ownIds(art);
  // The template's top level: the drawing's <svg>, then its plane.
  const [fresh, plane] = [
    tpl.content.firstElementChild,
    tpl.content.firstElementChild?.nextElementSibling,
  ];
  if (fresh?.localName !== "svg") return;
  svg.replaceChildren(...Array.from(fresh.childNodes));
  box.querySelector(":scope > .den-plane")?.remove();
  if (plane?.classList.contains("den-plane")) box.append(plane);
  aim(box);
  see(box);
  delete box.dataset.gusts;
  placeGusts(box);
  setClocks(box);
}

/** Put a den's drawing in its box, already where its camera stands. */
function put(box: HTMLElement, id: DenId, art: string) {
  box.innerHTML = ownIds(art);
  box.dataset.den = id;
  scaleWith(box);
  // The same party on another den's rug: its own camera, without a move.
  point(box, false);
  aim(box);
  see(box);
  delete box.dataset.gusts;
  placeGusts(box);
  setClocks(box);
  keepClocks();
}

/** Who stands on each den's stage, as last measured (aimDen). */
const stands = new WeakMap<HTMLElement, DenStand>();
const cameras = new WeakMap<HTMLElement, DenCamera>();
/** The camera on the drawing: its <svg> and its moving pieces' plane. */
const aim = (box: HTMLElement) => {
  const at = cameraTransform(cameras.get(box) ?? STILL_CAMERA);
  for (const el of Array.from(
    box.querySelectorAll<HTMLElement | SVGSVGElement>(
      ":scope > :is(svg, .den-plane)",
    ),
  ))
    el.style.transform = at;
};

/**
 * The moving pieces' plane drawn at the <svg>'s scale (lobby-dens.css
 * .den-k): `--k`, what its `xMidYMax slice` scales the 1600×720 drawing
 * by, written when the box changes size. A ResizeObserver tells it after
 * layout and before the frame is painted, so the pieces never show
 * elsewhere for a frame, and it reads no layout of its own.
 */
const sizer =
  typeof ResizeObserver === "undefined"
    ? null
    : new ResizeObserver((entries) => {
        for (const { target, contentRect } of entries)
          (target as HTMLElement).style.setProperty(
            "--k",
            String(denScale(contentRect.width, contentRect.height)),
          );
      });
const sized = new WeakSet<HTMLElement>();
function scaleWith(box: HTMLElement) {
  if (!sizer || sized.has(box)) return;
  sized.add(box);
  sizer.observe(box);
}
const views = new WeakMap<HTMLElement, DenView>();
/**
 * Tell the pieces that move across the whole den as seen (the dojo's
 * petals, `.den-petals`) what the stage shows of it: --den-left,
 * --den-width and --den-top, and where the party stands (--den-lane-l,
 * --den-lane-r), in drawing units (camera.ts denView). Set on
 * their own group, so only they restyle, never the rest of the drawing.
 */
function see(box: HTMLElement) {
  const v = views.get(box);
  if (!v) return;
  for (const g of Array.from(
    box.querySelectorAll<HTMLElement | SVGGElement>(".den-petals"),
  )) {
    g.style.setProperty("--den-left", String(v.left));
    g.style.setProperty("--den-width", String(v.width));
    g.style.setProperty("--den-top", String(v.top));
    g.style.setProperty("--den-lane-l", String(v.laneLeft));
    g.style.setProperty("--den-lane-r", String(v.laneRight));
  }
}
const same = <T extends object>(a: T | undefined, b: T) =>
  !!a && (Object.keys(b) as (keyof T)[]).every((k) => a[k] === b[k]);
/**
 * Work out the camera for who stands on this den now (camera.ts), and move
 * the drawing there if it changed. Only the drawing's own transform changes:
 * nothing in it restyles but the petals' group, told what the stage now
 * shows (see()).
 */
function point(box: HTMLElement, glide: boolean) {
  const stand = stands.get(box);
  const id = box.dataset.den;
  if (!stand || !isDenId(id)) return;
  const camera = denCamera(stand, DEN_FLOOR[id]);
  if (!same(cameras.get(box), camera)) {
    cameras.set(box, camera);
    // The move is the class's transition (lobby-dens.css).
    box.classList.toggle("is-gliding", glide);
    aim(box);
  }
  const view = denView(stand.w, stand.h, camera, stand.party);
  if (same(views.get(box), view)) return;
  views.set(box, view);
  see(box);
}
/**
 * Point the den's camera at the party as measured. `glide`: the fighters are
 * gliding to their new places, so the room moves with them; otherwise they
 * stand there already (the Lobby opening, the phone turned) and so does the
 * room, at once. The first measure never glides: nobody saw it before.
 */
export function aimDen(box: HTMLElement, stand: DenStand, glide: boolean) {
  const moves = glide && stands.has(box);
  stands.set(box, stand);
  point(box, moves);
}

/** What a gust or a stir moves (lobby-dens.css). */
const WINDBLOWN = ".den-sway, .den-sway-slow, .den-flicker";
/**
 * Where each piece the wind moves stands across the den, 0 (left) to 1
 * (right), as its --gx: a gust reaches it that much later, so it crosses
 * the room instead of striking everything at once (lobby-dens.css). Read
 * once per drawing, when the den is on screen: a hidden den (the Plaza, a
 * still thumbnail) waits until it shows (stirDen, the Lobby's update).
 */
export function placeGusts(box: HTMLElement) {
  const den = box.dataset.den;
  if (!den || box.dataset.gusts === den || box.classList.contains("is-still"))
    return;
  // Never a layout read while a battle runs (the Lobby updates behind it).
  if (document.body.classList.contains("battle-active")) return;
  const svg = box.querySelector<SVGSVGElement>(":scope > svg");
  const whole = svg?.getBoundingClientRect();
  if (!svg || !whole || whole.width < 1) return;
  const pieces = Array.from(
    box.querySelectorAll<HTMLElement | SVGElement>(WINDBLOWN),
  );
  // Every box read first, then every --gx written: one layout, not one each.
  const at = pieces.map((piece) => {
    const r = piece.getBoundingClientRect();
    return (r.left + r.width / 2 - whole.left) / whole.width;
  });
  pieces.forEach((piece, i) =>
    piece.style.setProperty(
      "--gx",
      String(Math.round(Math.min(1, Math.max(0, at[i])) * 100) / 100),
    ),
  );
  box.dataset.gusts = den;
}

const stirs = new WeakMap<
  HTMLElement,
  { since: number; timer: ReturnType<typeof setTimeout> }
>();
/**
 * Something happened on the stage (a new fighter in the middle, a friend
 * joining): a gust crosses the den and its flames flare, once (owner,
 * 5 Dec: "thông minh"). Nothing for Reduce motion or Low graphics, where
 * the den stands still (lobby-dens.css).
 */
export function stirDen(box: HTMLElement) {
  if (!box.firstElementChild || box.classList.contains("is-still")) return;
  placeGusts(box);
  const now = performance.now();
  const was = stirs.get(box);
  if (was) clearTimeout(was.timer);
  // A stir already going loops on (lobby-dens.css): keep it, and let it
  // run whole loops, so the class goes between two gusts, never in one.
  const since = was?.since ?? now;
  const loops = Math.max(1, Math.ceil((now - since) / STIR_MS + 1));
  box.classList.add("is-stirred");
  stirs.set(box, {
    since,
    timer: setTimeout(
      () => {
        box.classList.remove("is-stirred");
        stirs.delete(box);
      },
      since + loops * STIR_MS - now,
    ),
  });
}
/**
 * How long a stir stays: one loop of den-stir and den-flare in
 * lobby-dens.css (3.4 s), whose motion ends by 2.4 s plus the 0.9 s a gust
 * takes to cross the room.
 */
export const STIR_MS = 3400;

/**
 * Turn the hands of every den clock under `root` to the device's time now
 * (kit.ts clock()). A den resting under a screen (paused, lobby-dens.css)
 * is skipped and catches up when it shows again. Returns how many clocks
 * are on the page.
 */
export function setClocks(root: ParentNode = document, now = new Date()) {
  const at = handAngles(now);
  const hands = root.querySelectorAll<SVGGElement>(".den-hand");
  for (const hand of Array.from(hands)) {
    if (hand.closest(".is-covered, .is-settling")) continue;
    const turn = at[hand.dataset.hand as "h" | "m" | "s"];
    if (turn === undefined) continue;
    hand.setAttribute(
      "transform",
      `rotate(${Math.round(turn * 10) / 10} ${hand.dataset.c})`,
    );
  }
  return hands.length;
}
let clockTimer: ReturnType<typeof setInterval> | undefined;
/** One timer for every clock on the page, while there is one. */
function keepClocks() {
  if (clockTimer) return;
  clockTimer = setInterval(() => {
    if (document.hidden) return;
    if (!setClocks()) {
      clearInterval(clockTimer);
      clockTimer = undefined;
    }
  }, 1000);
}
