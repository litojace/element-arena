import { groundDrop, MENU_GROUND_FLAT } from "./ground";
import { menuShadow } from "./fighter-art";
import type { CharacterId } from "@arena/shared";
import { WORLD_ART } from "../../../packages/shared/src/world-art";
import { auraScale } from "./aura-size";
import {
  SIGNATURE_ENTRANCES,
  SIGNATURE_VICTORIES,
} from "./skins/signature/index";
/** Shared framing for the static loading art and the battle rig. */
export const SHOP_PREVIEW = {
  width: 400,
  height: 260,
  x: 200,
  y: 154,
  scale: 2.1,
  cameraY: 110,
} as const;

/** The fighter select keeps its padded SVG frame (-20 -40 240 250), at two pixels per art unit. */
export const SELECTION_PREVIEW = {
  width: 480,
  height: 500,
  x: 240,
  y: 340,
  scale: 4,
  cameraY: 250,
} as const;

/**
 * A preview stage's ground point (its canvas px): the centre of the
 * fighter's shadow, where its Aura and its skin's floor effects (Mythical
 * rings, seals, entrance and victory floors) lie too (owner, 16 Dec: one
 * ground, at the shadow's level). `raise` lifts the fighter onto the
 * stage's floor line (art units, fighter-art.ts stageLift), and its ground
 * with it. The selection stages (`selection`: the Lobby, the fighter
 * select) draw the shadow in their SVG frame (-20 -40 240 250) at two
 * canvas px per art unit; the Shop's stage paints it on the canvas, where
 * the rig draws an art unit at half the framing's scale.
 */
export function stageGroundPoint(
  framing: { x: number; y: number; scale: number },
  champion: CharacterId,
  raise: number,
  selection: boolean,
) {
  if (selection) {
    const shadow = menuShadow(champion);
    return { x: (shadow.cx + 20) * 2, y: (shadow.cy - raise + 40) * 2 };
  }
  return {
    x: framing.x,
    y:
      framing.y +
      WORLD_ART.fighterFeet * framing.scale +
      ((groundDrop(champion) - raise) * framing.scale) / 2,
  };
}

/** Room around the fighter on the Lobby's canvas, in the framing's pixels. */
export interface LobbyPad {
  x: number;
  top: number;
  bottom: number;
}
/** A friend's seat: idle stays inside the frame; the champion's own
 * greeting (Cindrake's, Astrabun's) rises about 85 px above it. */
const LOBBY_PAD_BASE: LobbyPad = { x: 40, top: 110, bottom: 30 };
/**
 * Your fighter in the middle also plays a move when tapped (a jump, a
 * skill, its victory): measured over every champion (5 Dec 2026), the
 * tallest victory rises 236 px above the frame (Voltkit's), the widest
 * reach 70 past its sides and 25 below.
 */
const LOBBY_PAD_MOVES: LobbyPad = { x: 85, top: 265, bottom: 60 };
/** Any entrance: most bursts reach about 100 px past the frame. */
const LOBBY_PAD_ENTRANCE: LobbyPad = { x: 100, top: 120, bottom: 60 };
/**
 * Entrances that reach further, measured on the Lobby's stage (each
 * greeting's ink, frame by frame, 5 Dec 2026) with about 15% to spare:
 * columns of light, Rainbow's arch. A signature scene says its own room
 * (scenePad).
 */
const LOBBY_PAD_WIDE: Record<string, Partial<LobbyPad>> = {
  "retro-entrance": { top: 280 },
  "rainbow-entrance": { x: 275 },
  "bubble-entrance": { x: 130, top: 145, bottom: 110 },
  shadowstep: { x: 160, top: 260 },
};
/** Air between a scene's ink and the canvas's edge, in the framing's pixels. */
const SCENE_EDGE = 8;
interface SceneReach {
  reach: { w: number; h: number; feet: number };
}
/**
 * The room a signature scene needs: its own `reach`, at the stage's scale,
 * and a little air. Some scenes fill their reach to the last hair (Wind-up's
 * small cog), and ink on the canvas's edge reads as cut.
 */
function scenePad(scene?: SceneReach) {
  if (!scene) return undefined;
  const { w, h, feet } = scene.reach,
    { width, height, y, scale } = SELECTION_PREVIEW,
    past = (reach: number, room: number) =>
      Math.max(0, Math.ceil(reach * scale + SCENE_EDGE - room));
  return {
    x: past(w / 2, width / 2),
    top: past(h * feet, y),
    bottom: past(h * (1 - feet), height - y),
  };
}
/** What a fighter on the Lobby's stage wears that needs room to play. */
export interface PlayedLook {
  entrance?: string | null;
  victory?: string | null;
  /** The scene its skin brings of its own (skins/own-scene.ts). */
  own?: SceneReach;
}
/**
 * The room a fighter's Lobby stage needs for what it wears, so an entrance's
 * arch or column of light plays in full instead of being cut at the canvas's
 * edge (owner, 5 Dec: "coi chừng tướng bị lẹm chi tiết khi chuyển động").
 * `moves`: the one in the middle, which a tap moves. With nothing worn, the
 * room its own moves need.
 */
export function lobbyPad(look: PlayedLook = {}, moves = false): LobbyPad {
  const { entrance, victory, own } = look,
    rooms: Partial<LobbyPad>[] = [moves ? LOBBY_PAD_MOVES : LOBBY_PAD_BASE];
  if (entrance)
    rooms.push(
      LOBBY_PAD_ENTRANCE,
      LOBBY_PAD_WIDE[entrance] ?? {},
      scenePad(SIGNATURE_ENTRANCES[entrance]) ?? {},
    );
  // A tap plays your fighter's victory; a friend in a seat never does.
  if (moves && victory)
    rooms.push(scenePad(SIGNATURE_VICTORIES[victory]) ?? {});
  if (own) rooms.push(scenePad(own) ?? {});
  const most = (side: keyof LobbyPad) =>
    Math.max(...rooms.map((room) => room[side] ?? 0));
  return { x: most("x"), top: most("top"), bottom: most("bottom") };
}
/**
 * The Lobby's stage (lobby-screen.ts): the selection framing with room for
 * the fighter's own moves. What it wears isn't in it: canvas pixels cost
 * every frame, and a scene plays on a canvas of its own
 * (scene-canvas.ts). The fighter stands where it does in SELECTION_PREVIEW
 * (the same world, the same centre across); the canvas sees `pad` more on
 * each side, and lobby.css grows its box by the same share (the rig writes
 * the pad on its stage: --pad-x, --pad-top, --pad-bottom), so the fighter
 * keeps its size and place.
 */
export function lobbyFraming(moves = false) {
  const pad = lobbyPad({}, moves);
  return {
    ...SELECTION_PREVIEW,
    width: SELECTION_PREVIEW.width + 2 * pad.x,
    height: SELECTION_PREVIEW.height + pad.top + pad.bottom,
    cameraY: SELECTION_PREVIEW.cameraY + (pad.bottom - pad.top) / 2,
    pad,
  };
}
/** What a Lobby canvas with this much room sees, in the rig's world. */
export function lobbyBounds(pad: LobbyPad) {
  return {
    x0: -pad.x,
    x1: SELECTION_PREVIEW.width + pad.x,
    y0: -pad.top,
    y1: SELECTION_PREVIEW.height + pad.bottom,
  };
}

export function previewZoom(action: string) {
  // Room for what plays around the fighter (an ultimate's sword or sun).
  return action === "entrance" || action === "victory" || action === "ultimate"
    ? 0.78
    : 1;
}

/**
 * The most canvas pixels a preview draws: the Lobby's champion at 2× on a
 * 13" iPad, the largest screen it fills, with its room for a move (4.2
 * million). A bigger stage, on a 4K desktop, draws softer. So does a scene
 * larger than this on its own canvas (sceneDensityFor).
 */
const PREVIEW_PIXEL_BUDGET = 4_500_000;
/** A preview's canvas (px), and its pixels per framing pixel. */
export interface PreviewCanvas {
  width: number;
  height: number;
  resolution: number;
}
/**
 * The canvas for a framing shown in `box` (CSS px) at `density`: exactly the
 * screen's pixels there. One more or fewer, and the browser stretches the
 * whole picture by it, which softens every line. A box a little off the
 * framing's shape, as the Lobby's is, is filled whole, with a hair more of
 * the scene at its sides; one of another shape holds the framing's own.
 * Fewer pixels past the budget.
 */
export function previewCanvas(
  framing: { width: number; height: number },
  box: { width: number; height: number },
  density: number,
): PreviewCanvas {
  const across = box.width / framing.width,
    down = box.height / framing.height,
    wanted = Math.min(across, down) * density,
    most = Math.sqrt(PREVIEW_PIXEL_BUDGET / (framing.width * framing.height)),
    drawn = density * Math.min(1, most / wanted);
  const shape =
    Math.abs(across / down - 1) < 0.02
      ? box
      : {
          width: framing.width * Math.min(across, down),
          height: framing.height * Math.min(across, down),
        };
  const width = Math.max(1, Math.round(shape.width * drawn)),
    height = Math.max(1, Math.round(shape.height * drawn));
  return {
    width,
    height,
    resolution: Math.min(width / framing.width, height / framing.height),
  };
}
/**
 * How finely a worn scene is drawn on its own canvas (canvas pixels a CSS
 * px; scene-canvas.ts): the screen's density, or what the pixel budget
 * leaves a scene with this much room, the framing's pixels `unit` CSS px
 * each. Judged on the whole scene, not on the part a screen shows, so a
 * scene is as fine wherever its fighter stands.
 */
export function sceneDensityFor(
  scene: LobbyPad,
  unit: number,
  density: number,
) {
  const width = (SELECTION_PREVIEW.width + 2 * scene.x) * unit,
    height = (SELECTION_PREVIEW.height + scene.top + scene.bottom) * unit;
  return Math.min(density, Math.sqrt(PREVIEW_PIXEL_BUDGET / (width * height)));
}
/**
 * How finely a rig's parts are painted (texture pixels per art unit) where
 * the rig, which draws an art unit at half its scale, stands `rigScale`
 * canvas pixels tall per unit: as many as the canvas shows, in quarter
 * steps up. Battles paint 1.
 */
export function previewTextureScale(rigScale: number) {
  const wanted = rigScale * 0.5;
  // A little stretch (the Shop's 1.05 at 1×) isn't worth more memory.
  return wanted <= 1.1 ? 1 : Math.ceil(wanted * 4) / 4;
}

/** Full-height preview cameras reserve breathing room for ears and crests. */
export function shopPreviewZoom(action: string, height: number) {
  return previewZoom(action) * Math.min(1, height / 320);
}

/**
 * How far above the rig's centre an entrance, victory or ultimate plays, in
 * the rig's own units (times its scale): the tallest finales reach about
 * 146 (Meteor victory's sky, Trophy victory's glow at 142, a disco ball
 * dropping in from 150). Particles that fly on past it may leave the frame.
 */
export const PREVIEW_FX_TOP = 150;
/** Below the rig's centre: the feet (21) and the floor ring under them. */
const PREVIEW_FX_BOTTOM = WORLD_ART.fighterFeet + 13;
/** A little room inside the stage's edge, in the same units. */
const PREVIEW_FX_MARGIN = 6;

/**
 * The Shop's live preview camera: its zoom and the world y the canvas is
 * centred on, for a canvas `height` viewport units tall (400 wide).
 *
 * `top` is a band at the canvas's top, in viewport units, that the fighter
 * keeps clear of (a phone's Entrance and Victory buttons stand there): the
 * canvas covers the whole stage, so an effect reaches its top edge, and the
 * fighter is framed in the part below the band, as it was when the canvas
 * itself was moved down (it left that band empty: a finale was cut off in a
 * straight line, owner, 26 Nov).
 *
 * An entrance, victory or ultimate also fits everything it plays, from
 * PREVIEW_FX_TOP above the fighter to the floor under its feet, inside the
 * whole canvas: the camera moves up for it, and zooms out if the canvas is
 * too short for it (the trophy of Trophy victory rose out of the frame).
 * `sceneTop`: how high a drawn scene reaches, where that is more
 * (collection-fx.ts sceneRoom).
 */
export function shopPreviewCamera(
  action: string,
  height: number,
  top = 0,
  maxZoom = Infinity,
  sceneTop = 0,
) {
  const { y, scale, cameraY } = SHOP_PREVIEW;
  const below = Math.max(1, height - top);
  let zoom = shopPreviewZoom(action, below);
  // The fighter as it stood in the canvas below the band.
  let centerY = cameraY - top / (2 * zoom);
  if (previewZoom(action) < 1) {
    const from =
        y - (Math.max(PREVIEW_FX_TOP, sceneTop) + PREVIEW_FX_MARGIN) * scale,
      to = y + (PREVIEW_FX_BOTTOM + PREVIEW_FX_MARGIN) * scale;
    zoom = Math.min(zoom, height / (to - from));
    // Wider than the stage shows (stageSideZoom): zoom out to fit it.
    if (maxZoom < zoom) {
      zoom = maxZoom;
      centerY = cameraY - top / (2 * zoom);
    }
    const half = height / (2 * zoom);
    // As close to where the fighter stood as keeps all of it in view.
    centerY = Math.min(Math.max(centerY, to - half), from + half);
  }
  return { zoom, centerY };
}

/**
 * How far the stage shows on the fighter's narrower side, in canvas units
 * (the canvas is SHOP_PREVIEW.width wide). On a phone the canvas is wider
 * than the stage it stands in (`clip`, which hides the rest): at 667×375,
 * 314 px of canvas in a 210 px stage. Infinity without a clip. Read on
 * resize, never in a frame loop.
 */
export function stageSideRoom(host: Element, clip: Element | null) {
  if (!clip) return Infinity;
  const c = host.getBoundingClientRect(),
    v = clip.getBoundingClientRect();
  if (c.width <= 0 || v.width <= 0) return Infinity;
  const feet = c.left + (c.width * SHOP_PREVIEW.x) / SHOP_PREVIEW.width;
  const px = Math.min(feet - v.left, v.right - feet);
  return (Math.max(1, px) * SHOP_PREVIEW.width) / c.width;
}
/** Air between such an effect and the stage's edge, in rig units: ink on the
 *  edge reads as cut. */
const SIDE_AIR = 2;
/**
 * The most the camera may zoom in for an effect `halfWidth` rig units to
 * either side of the fighter (a drawn entrance's reach: Rainbow's arch and
 * clouds), so all of it shows across `room` (stageSideRoom). Owner, 4 Dec
 * 2026: on a small phone the arch's feet and clouds left the stage.
 */
export function stageSideZoom(room: number, halfWidth = 0) {
  return halfWidth > 0
    ? room / ((halfWidth + SIDE_AIR) * SHOP_PREVIEW.scale)
    : Infinity;
}

/** The stage's --fit-drop in px (a phone's band for Entrance and Victory,
 *  fitting-room.css), or 0 where it has none. Read on resize, never in a
 *  frame loop. */
export const fitDrop = (host: Element) =>
  typeof getComputedStyle === "function"
    ? parseFloat(getComputedStyle(host).getPropertyValue("--fit-drop")) || 0
    : 0;

/** The room a scene takes round the fighter, in rig units: `half` its width to
 *  either side, `top` over the rig's centre (collection-fx.ts sceneRoom). */
export interface SceneSize {
  half: number;
  top: number;
}
/** What the Shop's camera is framed on, measured on its stage (`host`): the
 *  canvas's height and its band at the top, in viewport units, and the most it
 *  may zoom in for `scene`. Read on resize, never in a frame loop. */
export function stageView(host: Element, scene: SceneSize) {
  const { width, height } = host.getBoundingClientRect();
  if (width <= 0 || height <= 0) return undefined;
  const unit = SHOP_PREVIEW.width / width;
  return {
    unit: 1 / unit,
    height: Math.max(1, Math.round(height * unit)),
    band: fitDrop(host) * unit,
    maxZoom: stageSideZoom(
      stageSideRoom(host, host.closest(".fit-stage")),
      scene.half,
    ),
  };
}
/** Where the fighter's feet stand on the screen, and a rig unit's size there
 *  (px). */
export interface StagePlace {
  x: number;
  y: number;
  unit: number;
}
/** Where the Shop's camera puts the fighter for `action`, on its stage as it
 *  is now. */
export function stagePlace(
  host: Element,
  action: string,
  scene: SceneSize,
): StagePlace | undefined {
  const view = stageView(host, scene);
  if (!view) return undefined;
  const box = host.getBoundingClientRect(),
    { x, y, scale } = SHOP_PREVIEW,
    { zoom, centerY } = shopPreviewCamera(
      action,
      view.height,
      view.band,
      view.maxZoom,
      scene.top,
    ),
    feet = y + WORLD_ART.fighterFeet * scale;
  return {
    x: box.left + x * view.unit,
    y: box.top + (view.height / 2 + (feet - centerY) * zoom) * view.unit,
    unit: scale * zoom * view.unit,
  };
}
/** Whether the stage is too narrow for `scene`: the camera would zoom out for
 *  its width, past what its height asks. */
export function widerThanStage(
  host: Element,
  action: string,
  scene: SceneSize,
) {
  const view = stageView(host, scene);
  if (!view) return false;
  const { zoom } = shopPreviewCamera(
    action,
    view.height,
    view.band,
    Infinity,
    scene.top,
  );
  return view.maxZoom < zoom;
}

/** The rig uses half-size art anchored at (100, 130) in source SVG units. */
export function previewViewBox(
  action: string,
  height: number = SHOP_PREVIEW.height,
  top = 0,
  maxZoom = Infinity,
  sceneTop = 0,
) {
  const { width, x, y, scale } = SHOP_PREVIEW;
  const { zoom, centerY } = shopPreviewCamera(
    action,
    height,
    top,
    maxZoom,
    sceneTop,
  );
  const artScale = scale * 0.5 * zoom;
  const screenY = height / 2 + (y - centerY) * zoom;
  return [
    100 - x / artScale,
    130 - screenY / artScale,
    width / artScale,
    height / artScale,
  ].join(" ");
}

// The aura's size is set in one place for the whole game (aura-size.ts).
export { AURA_ART_SCALE, battleAuraScale } from "./aura-size";
/**
 * Auras lie on the same plane as the shadow (MENU_GROUND_FLAT), sized to the
 * fighter as in the Lobby (AURA_ART_SCALE), and the whole projected aura
 * stays inside the frame.
 */
export function previewAuraScale(
  frame: {
    height: number;
    y: number;
    scale: number;
  },
  flat: number = MENU_GROUND_FLAT,
) {
  const feet = frame.y + WORLD_ART.fighterFeet * frame.scale;
  return Math.min(
    // The rig draws its art at half the framing's scale.
    auraScale(frame.scale * 0.5),
    Math.max(0.1, ((frame.height - feet - 12) * 2) / (128 * flat)),
  );
}
