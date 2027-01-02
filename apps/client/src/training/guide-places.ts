/**
 * Where the training's guide finds things on the page: the fighters, the
 * light to walk to, the ice and the way out of it.
 */
import {
  DASH_REACH,
  wayMove,
  type WayOut,
} from "../../../../packages/shared/src/training";
import { myId, state } from "../app/app-state";
import { $ } from "../app/dom";
import { scene } from "../battle/arena-scene";
import { toPage } from "../battle/ult-callout";
import type { Rect } from "../ui/spotlight";
import type { GuideScene } from "./guide-view";
import { LIGHT_REACH } from "./spot-light";
import type { GuideStep } from "./steps";
import type { GroundWay } from "./way-arrow";

/** Radius of the court kept lit round whoever the step is about (world). */
const LOOK = 150;
/** Where the dash lands: the mark's radius, and the room the arrow leaves
 *  round the fighter (world). */
const LANDING = 40;
const CLEAR = 34;
/** Room the arrow leaves round an orb, and the court lit past it (world). */
const ORB_CLEAR = 30,
  ORB_LOOK = 130;
/** An orb with its glow, out from its middle (world). */
const ORB_SIZE = 28;
/** The way to an orb out of sight stops this short of the edge (px). */
const EDGE = 24;
/** Court kept lit past the ice, towards the landing (world). */
const ICE_LOOK = 95;
/** A fighter with the name over it, round its place on the court (world). */
const FIGHTER_BOX = { w: 130, up: 100, down: 35 };

/** A place on the court, on the page; `unit`: page pixels to one of its. */
function onPage(x: number, y: number) {
  const view = scene?.aimView;
  if (!view) return undefined;
  const at = toPage(x, y, view, scene!.scale),
    page = $("game").getBoundingClientRect();
  return {
    x: page.left + at.x,
    y: page.top + at.y,
    unit: view.zoomX * scene!.scale.zoom,
  };
}
/** The circle of court that stays lit, on the page. */
export function lookAt(step: GuideStep): GuideScene["look"] {
  const who = state!.players.find((p) =>
    step.watch === "rival" ? p.id !== myId : p.id === myId,
  );
  const at = step.watch && who && onPage(who.x, who.y);
  return at ? { x: at.x, y: at.y, r: LOOK * at.unit } : undefined;
}
/** Which way the joystick goes: for the light in the paw's easy arc, for an
 *  orb straight at it. */
export function wayToTheLight(): GuideScene["slide"] {
  const me = state!.players.find((p) => p.id === myId),
    spot = state!.training!.spot;
  if (me && spot?.orb) {
    const far = Math.hypot(spot.x - me.x, spot.y - me.y) || 1;
    return { dx: (spot.x - me.x) / far, dy: (spot.y - me.y) / far };
  }
  const dx = me && spot && spot.x < me.x ? -1 : 1;
  return { dx, dy: dx * -0.15 };
}
/** The player and the orb to walk to, on the page. */
function toTheOrb() {
  const me = state!.players.find((p) => p.id === myId),
    spot = state!.training!.spot,
    from = me && onPage(me.x, me.y),
    to = spot && onPage(spot.x, spot.y);
  if (!from || !to) return undefined;
  // Further off than the screen shows: the way there ends at its edge.
  const reach = (d: number, room: number) => (d ? room / Math.abs(d) : 1),
    dx = to.x - from.x,
    dy = to.y - from.y,
    seen = Math.min(
      1,
      reach(dx, (dx > 0 ? innerWidth - from.x : from.x) - EDGE),
      reach(dy, (dy > 0 ? innerHeight - from.y : from.y) - EDGE),
    );
  return {
    from,
    to: { ...to, x: from.x + dx * seen, y: from.y + dy * seen },
  };
}
/** From the player to the orb: its own light is the mark. */
export function orbWay(): GroundWay | undefined {
  const at = toTheOrb();
  return (
    at && {
      ...at,
      r: ORB_CLEAR * at.to.unit,
      clear: CLEAR * at.from.unit,
      unmarked: true,
    }
  );
}
/** The player, the orb and the ground between them stay lit. */
export function orbLook(): GuideScene["look"] {
  const at = toTheOrb();
  if (!at) return undefined;
  const { from, to } = at,
    half = Math.hypot(to.x - from.x, to.y - from.y) / 2;
  return {
    x: (from.x + to.x) / 2,
    y: (from.y + to.y) / 2,
    r: half + ORB_LOOK * to.unit,
  };
}
/** The square round a circle of the court, on the page. */
function roundBox(x: number, y: number, r: number): Rect[] {
  const at = onPage(x, y);
  if (!at) return [];
  const reach = r * at.unit;
  return [{ x: at.x - reach, y: at.y - reach, w: reach * 2, h: reach * 2 }];
}
/** The light to walk to, its arrows too, on the page (if it is lit). */
export function lightBox(): Rect[] {
  const spot = state!.training!.spot;
  return spot ? roundBox(spot.x, spot.y, spot.r * LIGHT_REACH) : [];
}
/** The orbs on the court, the lesson's own with its light, on the page. */
export const orbBoxes = (): Rect[] =>
  state!.training!.spot?.orb
    ? lightBox()
    : (state!.orbs ?? []).flatMap(({ x, y }) => roundBox(x, y, ORB_SIZE));
/** The fighters, their names and health over them, on the page. */
export function fighterBoxes(): Rect[] {
  return state!.players.flatMap(({ x, y }) => {
    const at = onPage(x, y);
    if (!at) return [];
    const { w, up, down } = FIGHTER_BOX;
    return [
      {
        x: at.x - (w / 2) * at.unit,
        y: at.y - up * at.unit,
        w: w * at.unit,
        h: (up + down) * at.unit,
      },
    ];
  });
}

/** From the player to where the dash lands, on the page. */
export function groundWay(dir: number): GroundWay | undefined {
  const me = state!.players.find((p) => p.id === myId);
  if (!me) return undefined;
  const { dx, dy } = wayMove(dir),
    from = onPage(me.x, me.y),
    to = onPage(me.x + dx * DASH_REACH, me.y + dy * DASH_REACH);
  return (
    from && to && { from, to, r: LANDING * from.unit, clear: CLEAR * from.unit }
  );
}
/** The ice stays lit, and the ground the dash lands on. */
export function iceLook({ ice }: WayOut, dir: number): GuideScene["look"] {
  const { dx, dy } = wayMove(dir),
    at = onPage(ice.x + (dx * ICE_LOOK) / 2, ice.y + (dy * ICE_LOOK) / 2);
  return at && { x: at.x, y: at.y, r: (ice.r + ICE_LOOK) * at.unit };
}
/** All the line stands beside: the ice and the landing, on the page. */
export function iceBox({ ice }: WayOut, way: GroundWay | undefined) {
  const at = onPage(ice.x, ice.y);
  if (!at || !way) return undefined;
  const r = ice.r * at.unit,
    x = Math.min(at.x - r, way.to.x - way.r),
    y = Math.min(at.y - r, way.to.y - way.r);
  return {
    x,
    y,
    w: Math.max(at.x + r, way.to.x + way.r) - x,
    h: Math.max(at.y + r, way.to.y + way.r) - y,
  };
}
