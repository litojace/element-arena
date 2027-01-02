/**
 * One comic panel as markup, from its data (comic-types.ts): the backdrop,
 * props, the cast's painted poses, lettered sound, bubbles and caption.
 * Built once when the comic opens; the reader (comic-screen.ts) only shows
 * and hides what is built here. Styles: themes/poster/story.css.
 *
 * Layers, outside in: the panel (its frame, its fade) holds a shake layer
 * (a loud sound's jolt), which holds the camera layer (the slow push or
 * drift, `.sc-shot`) with the backdrop's layers, props and cast, where a
 * playing panel's live rigs go too (comic-rig-game.ts). Lettered sound,
 * bubbles and caption sit over the camera, so words never zoom or shake. When each pops in is
 * a CSS variable from the data (comic-timing.ts), so CSS plays it, and
 * Reduce motion turns it off in one place.
 */
import { noteTone } from "../octave/note-colours";
import { bubblesLayer } from "./bubbles/panel-bubbles";
import { crownOf, faceOf, hasOwnShadow, isFaceless } from "./cast";
import { t, type MessageKey } from "../../i18n";
import { panelCaption } from "./comic-caption";
import { timed, type PictureTiming } from "./timed-picture";
import {
  arrivesAt,
  fadeInStills,
  cameraOf,
  finalPose,
  stillAlpha,
} from "./comic-timing";
import { BACKDROPS } from "./backdrops";
import {
  LAYER_DEPTH,
  type Backdrop,
  type LayerName,
  type SceneLight,
} from "./backdrops/backdrop";
import { lightStill } from "./cast-light";
import type { Finish } from "./pictures-to-place";
import { layersOf } from "./comic-backdrops";
import { castShadow, restCast, throwsShape } from "./cast-shadow";
import { STONE_GROUND } from "./cast/stone-coat/frame";
import { inItsStone, type PaintedPose } from "./comic-actors";
import { airUnder } from "./figure-size";
import { letter } from "../lettering";
import { blink, leaveAt } from "./panel-blink";
import { shadeOf, shadeStyle, standOf } from "./figure-shade";
import { layOver, washOf } from "./figure-wash";
import {
  el,
  fadeStill,
  feetShare,
  placedFigure,
  setAfloat,
} from "./panel-nodes";
import { spotLeftCss } from "./spot-width";
import { isFront, propNodes, puff, type PropPicture } from "./panel-things";
import { lampNode, lampVars } from "./panel-lamp";
import { restShade, shadeNode } from "./shade-node";
import { ringsNode } from "./panel-rings";
import { topsOf } from "./tops";
import { waterNodes } from "./water/water-nodes";
import type { WaterName, WaterSheet } from "./water/water-sheets";
import type {
  ComicActor,
  ComicPanel,
  ComicProp,
  ComicSound,
} from "./comic-types";

/** What a panel needs from the opened comic: its pictures. */
export interface PanelCast {
  /** The painted pose for an actor, or undefined if it failed to paint. */
  pose(actor: ComicActor): PaintedPose | undefined;
  /** An actor's `painted` pose to put in the panel, its own from then on,
   *  with what `finish` lays on it. */
  figure(
    actor: ComicActor,
    painted: PaintedPose,
    finish?: Finish,
  ): HTMLCanvasElement;
  /**
   * A prop's picture painted in the scenery's look, or undefined if it
   * didn't load: the thing is left out.
   */
  prop?: PropPicture;
  /** A moving water's sheet, or undefined if it didn't load. */
  water?(water: WaterName): WaterSheet | undefined;
}

/** A cast nobody of which is there: the panel's place alone. */
export const NOBODY: PanelCast = {
  pose: () => undefined,
  figure: (_, { canvas }) => canvas,
};

/** Lights that fall on the cast alone: their scenes are painted in them. */
const LIGHTS_CAST = new Set<SceneLight>(["moon", "lanterns"]);
/** How long a stone's still takes to fade into who sleeps in it, ms. */
const WAKES_IN_STILLS_MS = 500;
/** How far a costume may hang under the feet, in shares of a figure's height
 *  (2.5 rig units of 80: tests/visual/story-comic-skins.spec.ts). */
const HEM = 0.032;

/** Its shadow on the ground (figure-shade.ts); under that, where the place's
 *  light throws one, its own shape along it too (cast-shadow.ts). */
function shadow(
  a: ComicActor,
  index: number,
  cast: PanelCast,
  panel: ComicPanel,
): HTMLElement[] {
  const place: Backdrop = BACKDROPS[panel.backdrop];
  const { ground, groundEnds, light, throws } = place;
  const painted = cast.pose(a);
  if (!painted) return [];
  if (ground === "none" || a.noShadow) return [];
  const stand = standOf(a, panel.width, topsOf(a.on, place.floor, panel.props));
  const floats = a.floats ?? 0;
  const lies = shadeOf(painted, stand, floats);
  const shade = shadeNode(
    lies.shape,
    shadeStyle(lies, stand, floats, groundEnds),
    light,
  );
  shade.dataset.who = a.who;
  if (a.blinkOff) leaveAt(shade, a.blinkOff.at);
  if (stand.up) shade.dataset.on = a.on;
  if (stand.onWide) shade.dataset.onWide = String(stand.onWide);
  // (On a thing that bobs, it bobs too: a stone in the sky.)
  if (stand.up && a.afloat)
    setAfloat(shade, { height: parseFloat(shade.style.height) });
  // (Its live figure takes it along as it goes: comic-rig-game.ts.)
  shade.dataset.actor = String(index);
  restShade(shade, a);
  // (It lies flat, whichever way its figure leans.)
  if (a.layer) return timed({ ...timingOf(a), tilts: undefined }, [shade]);
  if (!throws || !throwsShape(a, place)) return [shade];
  const shape = castShadow(painted, a, panel, throws);
  shape.dataset.who = a.who;
  shape.dataset.actor = String(index);
  restCast(shape, a);
  return [shape, shade];
}

/** What an actor's still has on it that its live figure has too: the
 *  lanterns' light, and an echo's wash. */
function finishOf(
  a: ComicActor,
  painted: PaintedPose,
  { light }: Backdrop,
): Finish | undefined {
  const lit = light === "lanterns" && !a.silhouette,
    wash = a.echo && washOf(a);
  if (!lit && !wash) return undefined;
  return (figure) => {
    if (lit) lightStill(figure, painted, a.spot);
    const sheet = wash && figure.getContext("2d");
    if (sheet) layOver(sheet, wash);
  };
}

/** Its stone, or the rubble of it, is what stands on the ground (its picture's
 *  lowest part is the grass there). */
const standsInStone = (figure: HTMLElement, painted: PaintedPose) => {
  figure.dataset.feet = String(feetShare(painted, STONE_GROUND));
};

/**
 * In stills, somebody who wakes in its panel: its whole stone fades into it
 * as you poke it. The stone's still, over its own.
 */
function wakingStill(figure: HTMLElement, a: ComicActor, cast: PanelCast) {
  const asleep = inItsStone(a);
  const painted = asleep && cast.pose(asleep);
  if (a.stone?.wakes === undefined || !painted) return [];
  const goes = { at: a.stone.wakes, ms: WAKES_IN_STILLS_MS };
  const stone = placedFigure(
    cast.figure(asleep, painted),
    painted,
    "sc-actor",
    a.spot,
  );
  standsInStone(stone, painted);
  stone.style.opacity = "0";
  fadeStill(stone, goes, 1);
  fadeStill(figure, goes, 0);
  return [stone];
}

function actor(a: ComicActor, index: number, cast: PanelCast, place: Backdrop) {
  const painted = cast.pose(a);
  const out: HTMLElement[] = [];
  if (painted) {
    const figure = placedFigure(
      cast.figure(a, painted, finishOf(a, painted, place)),
      painted,
      "sc-actor",
      a.spot,
      {
        // (Whole, if its still is there only till it goes down.)
        ground: a.leaves?.inStills ? undefined : a.into?.bottom,
        turned: a.turned,
      },
    );
    figure.dataset.who = a.who;
    figure.dataset.actor = String(index);
    if (Math.abs(a.tilt ?? 0) > 90) figure.dataset.over = "";
    const face = faceOf(a);
    if (face) figure.dataset.face = JSON.stringify(face);
    const crown = crownOf(a);
    if (crown) figure.dataset.crown = JSON.stringify(crown);
    if (isFaceless(a.who)) figure.dataset.faceless = "";
    // (Not the real one: a bubble's tail goes to that one first.)
    if (a.echo || a.copy) figure.dataset.echo = "";
    figure.dataset.pose = a.pose;
    if (a.noShadow) figure.dataset.noShadow = String(a.noShadow);
    if (a.on) figure.dataset.on = a.on;
    figure.classList.toggle("is-silhouette", !!a.silhouette);
    figure.classList.toggle("is-faded", !!a.faded);
    if (a.haze !== undefined) {
      figure.classList.add("is-hazy");
      figure.style.setProperty("--haze", String(a.haze));
    }
    if (a.afloat) setAfloat(figure, a.spot);
    if (a.blinkOff) leaveAt(figure, a.blinkOff.at);
    // (Its picture's lowest part may be a skin's cape or boots, or a shadow
    // it draws itself, not the feet it stands on; and who always floats has
    // its ground under its air.)
    if (a.stone) standsInStone(figure, painted);
    else if (
      a.who === "you" ||
      airUnder({ ...a, who: a.who, pose: finalPose(a) }) ||
      (a.light && hasOwnShadow(a.who))
    )
      figure.dataset.feet = String(feetShare(painted));
    if (Math.abs(a.tilt ?? 0) > 45) figure.dataset.lies = "";
    figure.style.opacity = String(stillAlpha(a));
    const fade = fadeInStills(a);
    if (fade) fadeStill(figure, fade, fade.there);
    out.push(figure, ...wakingStill(figure, a, cast));
  }
  if (a.blinkOff) out.push(blink(a.spot, a.blinkOff.at));
  if (a.tag) {
    const tag = el("span", "sc-you", {
      // Its top a fixed gap under the feet (story.css), so a mark over a
      // capital (Spanish "TÚ") never meets them.
      "--feet": `${a.spot.bottom}%`,
      "--hem": `${(a.spot.height * HEM).toFixed(2)}%`,
      "--at": `${arrivesAt(a)}ms`,
    });
    for (const left of spotLeftCss(a.spot)) tag.style.left = left;
    tag.textContent = t("story.comic.you");
    out.push(tag);
  }
  return a.layer ? timed(timingOf(a), out) : out;
}

/** Someone of a layer has no rig to fade or shrink it: its picture is timed. */
const timingOf = ({
  comes,
  leaves,
  looms,
  lean = 0,
  leans,
  spot,
  begins,
  legs: [leg] = [],
}: ComicActor): PictureTiming => ({
  at: comes?.at,
  until: leaves?.at,
  over: (comes ?? leaves)?.ms,
  // (As a live figure's: with Reduce motion too.)
  always: !!(comes ?? leaves),
  grow: looms && {
    from: { x: looms.from, y: looms.from },
    about: looms.about,
    at: looms.at,
    ms: looms.ms,
  },
  // It comes to its spot in one go, in the pose it holds.
  slide: begins &&
    leg && {
      from: { x: begins.x ?? 0, y: -(begins.up ?? 0) },
      at: leg.at,
      ms: leg.ms,
      asLeg: true,
    },
  // (Its picture is painted upright: comic-stage.ts.)
  tilts: leans && {
    to: lean,
    about: { x: spot.x, y: 100 - spot.bottom },
    at: leans.at,
    ms: leans.ms,
  },
});
/** The scenery layer a prop is part of, if any. */
const layerOf = (p: ComicProp) => ("picture" in p ? p.layer : undefined);

function sound(s: ComicSound) {
  const node = el("span", `sc-sound is-${s.size}`, {
    left: `${s.x}%`,
    bottom: `${s.bottom}%`,
    "--tilt": `${s.tilt}deg`,
    "--at": `${s.at ?? 0}ms`,
  });
  if (s.note !== undefined) node.style.color = noteTone(s.note);
  // A translated one may take two lines, marks over its capitals.
  if (typeof s.text !== "string") node.style.setProperty("--sound-line", "1.4");
  if (s.drift) node.classList.add("is-drift");
  node.classList.toggle("is-sinking", s.drift === "down");
  if (s.tinted) node.classList.add("is-tinted");
  if (s.carried) node.classList.add("is-in-fight");
  if (s.until !== undefined) {
    node.classList.add(s.lingers ? "is-lingering" : "is-brief");
    node.style.setProperty("--until", `${s.until}ms`);
  }
  letter(node, typeof s.text === "string" ? s.text : t(s.text.line));
  node.setAttribute("aria-hidden", "true");
  return node;
}

/** Whoever stands in a layer, or before them all: no shadow over anyone. */
function castNodes(panel: ComicPanel, cast: PanelCast, layer?: LayerName) {
  const here = panel.actors.flatMap((a, i) =>
    a.layer === layer ? [[a, i] as const] : [],
  );
  return [
    ...here.flatMap(([a, i]) => shadow(a, i, cast, panel)),
    ...here.flatMap(([a, i]) => actor(a, i, cast, BACKDROPS[panel.backdrop])),
  ];
}

/** The moving water in a layer, or in none: what of it lies behind whoever is
 *  there, or `front` of them. A sheet that didn't load is left out. */
const waterOf =
  (panel: ComicPanel, cast: PanelCast, layer?: LayerName) => (front: boolean) =>
    (panel.waters ?? []).flatMap((water) => {
      const sheet = water.layer === layer && cast.water?.(water.of);
      return sheet ? waterNodes(water, sheet, front) : [];
    });

/**
 * A backdrop layer's slot, filled once the panel has its size
 * (comic-stage.ts), with whoever stands in its picture over it.
 */
function layer(name: LayerName, panel: ComicPanel, cast: PanelCast) {
  const slot = el("div", `sc-layer is-${name}`, {
    "--depth": String(LAYER_DEPTH[name]),
  });
  const people = castNodes(panel, cast, name);
  const things = (panel.props ?? []).filter((p) => layerOf(p) === name);
  const sounds = (panel.sounds ?? []).filter((s) => s.layer === name);
  const waters = waterOf(panel, cast, name);
  const wet = panel.waters?.some((water) => water.layer === name);
  if (people.length || things.length || sounds.length || wet) {
    // Laid over the layer's picture when that is known (comic-backdrops.ts fillLayer).
    const figures = el("div", "sc-figures");
    for (const p of things)
      if (!isFront(p)) figures.append(...propNodes(p, cast.prop));
    figures.append(...waters(false), ...people, ...waters(true));
    for (const p of things)
      if (isFront(p)) figures.append(...propNodes(p, cast.prop));
    for (const s of sounds) figures.append(sound(s));
    slot.append(figures);
  }
  return slot;
}

/** The panel, built: a figure ready to be shown by the reader. */
export function buildPanel(panel: ComicPanel, cast: PanelCast, index: number) {
  const camera = cameraOf(panel);
  const place: Backdrop = BACKDROPS[panel.backdrop];
  const { ground, light } = place;
  const figure = el("figure", `sc-panel is-${panel.backdrop}`, {
    "--w": String(panel.width),
    "--el": panel.element && `var(--el-${panel.element})`,
    "--cam-ms": `${camera.ms}ms`,
    "--cam-at": `${camera.at ?? 0}ms`,
    "--rings-at": panel.rings && `${panel.rings.at}ms`,
    "--cam-x0": `${camera.from.x}%`,
    "--cam-y0": `${camera.from.y}%`,
    "--cam-z0": String(camera.from.zoom),
    "--cam-x1": `${camera.to.x}%`,
    "--cam-y1": `${camera.to.y}%`,
    "--cam-z1": String(camera.to.zoom),
    ...(place.lamp && lampVars(panel.lamp)),
  });
  figure.dataset.panel = String(index);
  figure.dataset.backdrop = panel.backdrop;
  figure.classList.toggle("is-scenery", ground === "painted");
  figure.classList.toggle("is-memory", !!panel.memory);
  figure.classList.toggle("is-photo", !!panel.photo);
  if (light) figure.classList.add(`is-light-${light}`);
  const shake = el("div", "sc-shake");
  if (panel.shake) {
    shake.classList.add("is-jolted", `is-${panel.shake.strength}`);
    if (panel.shake.fly) shake.classList.add("is-flying");
    shake.style.setProperty("--shake-at", `${panel.shake.at}ms`);
  }
  const shot = el("div", "sc-shot");
  const layers = layersOf(panel.backdrop);
  for (const name of layers)
    if (name !== "near") shot.append(layer(name, panel, cast));
  if (ground === "strip") shot.append(el("div", "sc-ground"));
  const props = (panel.props ?? []).filter((p) => !layerOf(p));
  for (const p of props)
    if (!isFront(p)) shot.append(...propNodes(p, cast.prop));
  for (const p of panel.puffs ?? []) if (!p.front) shot.append(puff(p));
  if (panel.rings) {
    figure.classList.add("has-rings");
    shot.append(ringsNode(panel.rings));
  }
  const water = waterOf(panel, cast);
  shot.append(...water(false), ...castNodes(panel, cast), ...water(true));
  if (layers.includes("near")) shot.append(layer("near", panel, cast));
  for (const p of props)
    if (isFront(p)) shot.append(...propNodes(p, cast.prop));
  for (const p of panel.puffs ?? []) if (p.front) shot.append(puff(p));
  if (light && !LIGHTS_CAST.has(light)) shot.append(el("div", "sc-light"));
  if (place.lamp) shot.append(lampNode(place, place.lamp));
  shake.append(shot);
  figure.append(shake);
  if (panel.engulf)
    figure.append(el("div", "sc-engulf", { "--at": `${panel.engulf.at}ms` }));
  // Words never shake: lettered sound, bubbles and caption sit over it.
  for (const s of panel.sounds ?? []) if (!s.layer) figure.append(sound(s));
  figure.append(...bubblesLayer(panel.bubbles));
  if (panel.heading) {
    const heading = el("p", "sc-finale-title", {
      "--at": `${panel.heading.at}ms`,
    });
    heading.textContent = t(panel.heading.line);
    heading.dataset.line = panel.heading.line;
    figure.append(heading);
  }
  const words = panelCaption(panel, (line) => t(line as MessageKey));
  if (words) {
    const caption = el("figcaption", "sc-caption", {
      "--at": `${panel.captionAt ?? 0}ms`,
    });
    caption.textContent = words.text;
    caption.dataset.line = words.line;
    for (const { line, at } of panel.captionThen ?? []) {
      const then = el("span", "sc-caption-then", { "--at": `${at}ms` });
      then.textContent = t(line);
      then.dataset.line = line;
      caption.append(" ", then);
    }
    figure.append(caption);
  }
  return figure;
}
