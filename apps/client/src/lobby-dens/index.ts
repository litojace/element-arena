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
import { handAngles } from "./hand-angles";
import { cameraTransform, STILL_CAMERA, type DenCamera } from "./camera";
import type { DenPaint } from "./paint-kit";

/** Bake a den's pictures (paint-kit.ts, loaded with the first painted den). */
const bakePaint = async (id: DenId, paint: DenPaint) =>
  (await import("./paint-kit")).bakePaint(id, paint);

export { denCamera, type DenCamera } from "./camera";

type Draw = () => string;
const loaders = import.meta.glob<{ default: Draw }>("./dens/*.ts");
/** Painted dens' painters (paint-kit.ts, docs/lobby-dens.md "Painted layers"). */
const painters = import.meta.glob<{ default: DenPaint }>("./paint/*.ts");
const drawn = new Map<DenId, string>();
/** Each den's ink drawing, before it is painted: shown while it bakes. */
const flat = new Map<DenId, string>();
/** Dens under the open sky: no shadows cast on it (paint-kit autoPaint). */
const OUTDOOR = new Set<DenId>(["roof"]);
/**
 * Whether a den may bake now: only while the Lobby shows, never under a
 * battle, the Plaza or a screen over the Lobby (attribute and class checks,
 * no layout read). On CI's slow renderer a bake under the Plaza held its
 * page long enough to break its clock (plaza-shower-banner.spec.ts).
 */
const mayBake = () =>
  !document.body.classList.contains("battle-active") &&
  !document.querySelector('[data-scene="plaza"]') &&
  !document.querySelector(".lobby-layer.is-covered");
/** Wait until a den may bake. */
async function breathe() {
  while (!mayBake()) await new Promise((r) => setTimeout(r, 500));
}
const loading = new Map<DenId, Promise<string>>();

/**
 * A painted den's pictures, baked once: their URLs by slot name. A den
 * without a painter, or a page that can't bake, gets none, and shows its
 * flat colours.
 */
async function paintOf(id: DenId): Promise<Record<string, string>> {
  const painter = painters[`./paint/${id}.ts`];
  if (!painter) return {};
  try {
    (await import("./paint-kit")).setBakeGate(mayBake);
    return await bakePaint(id, (await painter()).default);
  } catch {
    return {};
  }
}
/** The baked pictures' URLs put in their slots (kit.ts paintSlot). */
const withPaint = (art: string, urls: Record<string, string>) =>
  art
    .replace(/data-paint="([\w-]+)"/g, (slot, name: string) =>
      urls[name] ? `${slot} href="${urls[name]}"` : slot,
    )
    // The ink drawing a picture replaces (kit.ts fallback), once it's there.
    .replace(
      /<g data-fallback="([\w-]+)">[\s\S]*?<\/g><!--\/fallback:\1-->/g,
      (whole, name: string) => (urls[name] ? "" : whole),
    );

const BAKE =
  /<g data-bake="([\w-]+)" data-dense="([\d.]+)">([\s\S]*?)<\/g><!--\/bake:\1-->/g;
/**
 * The den's ink-drawn props repainted (kit.ts bake, paint-kit.ts
 * bakeMarkups): each one's markup swapped for its picture. Without a
 * canvas, or for a prop that didn't bake, the ink drawing stays.
 */
async function withBakes(art: string): Promise<string> {
  const jobs = [...art.matchAll(BAKE)]
    .filter((m) => !m[3].includes("den-m"))
    .map((m) => ({ name: m[1], dense: Number(m[2]), markup: m[3] }));
  if (!jobs.length) return art;
  try {
    const kit = await import("./paint-kit");
    // The drawing's own gradients and patterns, and its palette's colours
    // (in the Lobby they come from lobby-dens.css).
    const defs = (art.match(/<defs>[\s\S]*?<\/defs>/g) ?? []).join("");
    const vars = Object.fromEntries(
      [
        ...(art.match(/style="(--den-[^"]*)"/)?.[1] ?? "").matchAll(
          /--den-(\w+):([^;]+)/g,
        ),
      ].map((m) => [m[1], m[2]]),
    );
    const style = `<style>${["w", "wd", "wh", "wo", "wo2"].map((k) => `.${k}{fill:${vars[k] ?? "#888"}}`).join("")}</style>`;
    const baked = await kit.bakeMarkups(jobs, style + defs);
    return art.replace(BAKE, (whole, name: string, dense: string) => {
      const b = baked[name];
      return b
        ? `<g data-bake="${name}" data-dense="${dense}"><image href="${b.url}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" preserveAspectRatio="none"/></g><!--/bake:${name}-->`
        : whole;
    });
  } catch {
    return art;
  }
}

/** A den's drawing, loaded once, then kept. */
export function denArt(id: DenId): Promise<string> {
  const kept = drawn.get(id);
  if (kept) return Promise.resolve(kept);
  let load = loading.get(id);
  if (!load) {
    const loader = loaders[`./dens/${id}.ts`];
    load = Promise.all([
      loader ? loader() : Promise.reject(new Error(`No den ${id}`)),
      paintOf(id),
    ])
      .then(async ([m, urls]) => {
        const ink = m.default();
        flat.set(id, ink);
        // Painted by hand (its own painter, bake() marks: Clubhouse), or
        // found and painted on its own (paint-kit autoPaint).
        // Its own pictures first (a painter's: a window's view), then its
        // props: marked by hand with bake() (Clubhouse), or found and
        // painted on their own (paint-kit autoPaint).
        const painted = withPaint(ink, urls);
        if (ink.includes("data-bake=")) return withBakes(painted);
        await breathe();
        try {
          const kit = await import("./paint-kit");
          kit.setBakeGate(mayBake);
          return await kit.autoPaint(painted, id, OUTDOOR.has(id));
        } catch {
          return painted;
        }
      })
      .then(
        (art) => {
          drawn.set(id, art);
          loading.delete(id);
          return art;
        },
        (error) => {
          loading.delete(id);
          throw error;
        },
      );
    loading.set(id, load);
  }
  return load;
}

/**
 * Every den's drawing, loaded ahead while the loading screen is up
 * (accounts.ts warmLobby), so the Lobby's den, the picker's pictures and a
 * den you choose all show at once (owner, 5 Dec: "cho khách đợi chút cũng
 * không sao"). Eight small scripts, about 190 KB before compression.
 * Never fails: a den that didn't load loads when it shows.
 */
export async function preloadDens(first?: DenId): Promise<unknown> {
  // The hidden page where dens are measured, put in while the loading
  // screen is up (paint-kit measuringRoom).
  void import("./paint-kit").then((kit) => kit.measuringRoom());
  // Every drawing's code at once (small), so any den can show in ink.
  await Promise.allSettled(
    DEN_IDS.map((id) =>
      loaders[`./dens/${id}.ts`]?.().then((m) => {
        if (!flat.has(id)) flat.set(id, m.default());
      }),
    ),
  );
  // The den the Lobby opens in, painted behind the loading screen. The
  // others paint when they are wanted (shown, or the picker opens), never
  // behind the player's back: each bake lays a whole den out, which a
  // screen opening at the same moment would pay for (lobby-covered.spec.ts).
  const done = denArt(first ?? DEFAULT_DEN).catch(() => "");
  return done;
}

/**
 * A den's picture for a thumbnail: painted once it is, its ink drawing
 * until then (the picker never waits on a bake).
 */
export async function denPreview(id: DenId): Promise<string> {
  return drawn.get(id) ?? flat.get(id) ?? denArt(id);
}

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
  // Its ink drawing at once (its code only, never waiting on a bake: on a
  // slow phone the painted one can take seconds), then its painted one the
  // moment it is ready.
  let ink = drawn.get(id) ?? flat.get(id);
  if (!ink) {
    try {
      ink = await inkArt(id);
    } catch {
      if (id === DEFAULT_DEN) return false;
      return showDen(box, DEFAULT_DEN);
    }
  }
  if (box.dataset.denWanted !== id || !box.isConnected) return false;
  put(box, id, ink);
  if (!drawn.has(id))
    void denArt(id).then(
      (painted) => {
        if (box.dataset.denWanted === id && box.isConnected)
          paintIn(box, id, painted);
      },
      () => {},
    );
  return true;
}

/**
 * The painted drawing in place of the ink one: the same <svg> element kept
 * (its camera transform, a glide still running), only what is inside it
 * changes, so nothing jumps and nothing holding the drawing loses it.
 */
function paintIn(box: HTMLElement, id: DenId, art: string) {
  const svg = box.querySelector<SVGSVGElement>(":scope > svg");
  if (!svg || box.dataset.den !== id) return put(box, id, art);
  const tpl = document.createElement("template");
  tpl.innerHTML = ownIds(art);
  const fresh = tpl.content.querySelector("svg");
  if (!fresh) return;
  svg.replaceChildren(...Array.from(fresh.childNodes));
  delete box.dataset.gusts;
  placeGusts(box);
  setClocks(box);
}

/** A den's ink drawing: its code loaded, nothing baked. */
async function inkArt(id: DenId): Promise<string> {
  const kept = flat.get(id);
  if (kept) return kept;
  const loader = loaders[`./dens/${id}.ts`];
  if (!loader) throw new Error(`No den ${id}`);
  const ink = (await loader()).default();
  flat.set(id, ink);
  return ink;
}

/** Put a den's drawing in its box, where the camera already stands. */
function put(box: HTMLElement, id: DenId, art: string) {
  box.innerHTML = ownIds(art);
  box.dataset.den = id;
  // A new drawing stands where the camera already is, without a move.
  aim(box, cameras.get(box) ?? STILL_CAMERA);
  delete box.dataset.gusts;
  placeGusts(box);
  setClocks(box);
  keepClocks();
}

const cameras = new WeakMap<HTMLElement, DenCamera>();
const aim = (box: HTMLElement, camera: DenCamera) => {
  const svg = box.querySelector<SVGSVGElement>(":scope > svg");
  if (svg) svg.style.transform = cameraTransform(camera);
};
/**
 * Point the den's camera (camera.ts): the drawing moves there with the
 * stage's glide (its transition in lobby-dens.css; none for Reduce motion).
 * Only the drawing's own transform changes: nothing in it restyles.
 */
export function aimDen(box: HTMLElement, camera: DenCamera) {
  const was = cameras.get(box) ?? STILL_CAMERA;
  if (was.z === camera.z && was.dy === camera.dy) return;
  cameras.set(box, camera);
  aim(box, camera);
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
  const pieces = Array.from(svg.querySelectorAll<SVGElement>(WINDBLOWN));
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
