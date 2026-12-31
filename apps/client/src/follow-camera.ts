import { arenaViewport, PHONE_PVP_ZOOM } from "./arena-viewport";
import {
  RAID_OVERSCROLL,
  apronFor,
  clearBand,
  type ControlSides,
} from "./raid-camera";

export interface CameraFocus {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Once play stops: where the fighter's feet may stand, as shares of
   * the screen's height, best first (camera-subject.ts, breakSpots). The
   * camera takes the first it can reach inside the painted world. */
  spots?: readonly number[];
}
export interface CameraView {
  x: number;
  y: number;
  zoomX: number;
  zoomY: number;
  fighterX: number;
  fighterY: number;
}
const clamp = (n: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, n));
/** Presentation only. All combat and networking remain in authoritative world coordinates. */
export class FollowCamera {
  private x = 800;
  private y = 450;
  private zoom = 1;
  private identity = "";
  update(
    width: number,
    height: number,
    landscape: boolean,
    focus: CameraFocus | undefined,
    key: string,
    delta: number,
    /** Settings → Reduce motion: the camera still follows (a phone's
     * court is bigger than its screen), but with no look-ahead swing and no
     * eased zoom. It used to hold a fixed overview, which on a phone cut
     * the court's top and bottom: your fighter walked off the screen or
     * under the touch controls (owner, 12 Dec 2026). */
    reduced: boolean,
    /** World the view may show above the court (y < 0), e.g. its stands. */
    top = 0,
    /** How much closer than the overview it follows: a match's and
     * practice's alike. */
    focusZoom = PHONE_PVP_ZOOM,
    /** Decorative world below the playable court; does not change the zoom. */
    bottom = 0,
    /** Screen pixels covered at the top (the PvP badge on phones): the view
     * may scroll this much further up, so the court's top edge can sit
     * just below it and nothing on the court ends up under it. */
    coveredTop = 0,
    /** The most world (units) that coveredTop may add above `top`: where
     * the painted world ends (a court's COURT_BEYOND). */
    coveredLimit = Infinity,
    /** A phone's joystick and skill columns (game px) on a court painted
     * all round: the view may then look past the walls as a raid's does
     * (RAID_OVERSCROLL, plus the controls' apron at the sides, and below),
     * so the fighter by a wall stands clear of the controls. */
    sides?: ControlSides,
  ): CameraView {
    const base = arenaViewport(width, height, landscape, top);
    const snap = key !== this.identity;
    this.identity = key;
    const blend = 1 - Math.exp(-clamp(delta, 0, 100) / 180);
    const targetZoom = focus ? focusZoom : 1;
    this.zoom =
      snap || reduced
        ? targetZoom
        : this.zoom + (targetZoom - this.zoom) * blend;
    const zoomX = base.zoomX * this.zoom,
      zoomY = base.zoomY * this.zoom;
    const halfW = Math.min(800, Math.max(1, width) / zoomX / 2);
    const halfH = Math.min(
      450 + (top + bottom) / 2,
      Math.max(1, height) / zoomY / 2,
    );
    // Look ahead along the fighter's movement only. Attacks don't move the
    // camera: leaning it toward the aim while a basic or skill played made
    // the view lurch forward and back with every attack (owner, 14 Dec 2026).
    const aheadX = focus && !reduced ? clamp(focus.vx * 0.16, -65, 65) : 0;
    const aheadY = focus && !reduced ? clamp(focus.vy * 0.16, -65, 65) : 0;
    const apron = sides ? apronFor(sides, zoomX) : { left: 0, right: 0 };
    const over = sides ? RAID_OVERSCROLL : 0;
    const xLo = halfW - apron.left / zoomX - over,
      xHi = 1600 - halfW + apron.right / zoomX + over;
    let wantX = focus ? focus.x + aheadX : 800;
    if (sides && focus) {
      const [lo, hi] = clearBand(focus.x, zoomX, width, sides);
      if (lo <= hi) wantX = clamp(wantX, lo, hi);
    }
    const tx = xLo <= xHi ? clamp(wantX, xLo, xHi) : 800;
    const maxY = 900 + bottom - halfH + over;
    // Once play stops (a focus with spots), the view may look as far up as
    // the painted world goes, to keep your fighter clear of the break's
    // words; in play, only as far as the badge needs.
    const minY =
      halfH -
      top -
      (focus?.spots && Number.isFinite(coveredLimit)
        ? coveredLimit
        : Math.min(coveredLimit, Math.max(0, coveredTop) / zoomY));
    const ty = clamp(
      focus
        ? spotCentre(focus, Math.max(1, height) / zoomY, minY, maxY) + aheadY
        : 450 - top / 2,
      minY,
      maxY,
    );
    // Eased either way: a camera locked to the fighter jerks with every
    // step of a network snapshot.
    this.x = snap ? tx : this.x + (tx - this.x) * blend;
    this.y = snap ? ty : this.y + (ty - this.y) * blend;
    this.x = xLo <= xHi ? clamp(this.x, xLo, xHi) : 800;
    this.y = clamp(this.y, minY, maxY);
    return {
      x: this.x,
      y: this.y,
      zoomX,
      zoomY,
      fighterX: base.fighterX,
      fighterY: base.fighterY,
    };
  }
}
/**
 * The camera's centre (world y) that stands the focus at the first of its
 * spots the view can reach between minY and maxY; with no spots, on it.
 * None reachable: the spot the bounds move least.
 */
function spotCentre(
  focus: CameraFocus,
  viewHeight: number,
  minY: number,
  maxY: number,
) {
  if (!focus.spots?.length) return focus.y;
  const centres = focus.spots.map((s) => focus.y - (s - 0.5) * viewHeight);
  return (
    centres.find((c) => c >= minY - 0.5 && c <= maxY + 0.5) ??
    centres.reduce((best, c) =>
      Math.abs(clamp(c, minY, maxY) - c) <
      Math.abs(clamp(best, minY, maxY) - best)
        ? c
        : best,
    )
  );
}
export function screenToWorld(
  x: number,
  y: number,
  width: number,
  height: number,
  view: CameraView,
) {
  return {
    x: (x - width / 2) / view.zoomX + view.x,
    y: (y - height / 2) / view.zoomY + view.y,
  };
}
export function outsideView(
  x: number,
  y: number,
  width: number,
  height: number,
  view: CameraView,
) {
  return (
    Math.abs((x - view.x) * view.zoomX) > width / 2 - 24 ||
    Math.abs((y - view.y) * view.zoomY) > height / 2 - 24
  );
}
