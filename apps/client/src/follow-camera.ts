import { arenaViewport } from "./arena-viewport";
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
  /** Share of the screen's height the fighter sits below its middle
   * (a round's end: below the round's heading, camera-subject.ts); the view
   * may then look up past the painted world. */
  lift?: number;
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
    /** Mobile PvP uses a wider field of view than solo practice. */
    focusZoom = 1.65,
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
    // Once play stops (a lifted focus), the view may look up past the
    // painted world to keep your fighter under the break's words.
    const minY = focus?.lift
      ? -Infinity
      : halfH - top - Math.min(coveredLimit, Math.max(0, coveredTop) / zoomY);
    const lift = focus?.lift ? (focus.lift * Math.max(1, height)) / zoomY : 0;
    const ty = clamp(
      focus ? focus.y + aheadY - lift : 450 - top / 2,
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
