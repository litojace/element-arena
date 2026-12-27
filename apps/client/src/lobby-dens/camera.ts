/**
 * The Lobby's camera on the den (docs/lobby-dens.md, "The camera"): the
 * middle of the den's rug lies under the middle of the party's feet,
 * sideways and in depth, for one fighter as for four (owner, 26 Dec). When
 * friends join, the fighters shrink to share the stage and the camera
 * dollies back, so the room shrinks with them and more of it comes into
 * view, instead of the same picture staying put behind smaller fighters
 * (owner, 6 Dec: Pal stood on the beanbag and Bo's feet on the wainscot).
 *
 * The drawing is laid out 1600×720 covering the stage from the bottom
 * (xMidYMax slice), then scaled by `z` about the screen's bottom middle and
 * moved by `dx`, `dy`. The room shrinks less than the fighters: the far wall
 * moves less than the near party, as it would for a real camera.
 *
 * Pure numbers, no page: lobby-screen.ts measures the feet once when the
 * stage changes, and the den's CSS transition moves the drawing
 * (themes/poster/lobby-dens.css).
 */

/** How far each den is drawn past its 1600×720 box (docs/lobby-dens.md). */
export const DEN_BOUNDS = { x0: -400, x1: 2000, y0: -300, y1: 1000 } as const;
/** The room's scale for a party of 1 to 4, where alone it stands at 1. */
export const DEN_ZOOM = [1, 1, 0.92, 0.85, 0.8] as const;
const FULL_PARTY_ZOOM = DEN_ZOOM[4];
/**
 * How far down the drawing the stage's top edge may start with one fighter.
 * On a phone the feet stand high over the name plate, so raising the rug to
 * them would slide what hangs on the wall (from y 106) up behind the top
 * bar: the camera stands back instead, until this much is cut at most.
 */
export const TOP_CUT = 16;

/**
 * The drawing's scale in a box `w`×`h` (px per drawing unit) as its <svg>'s
 * `xMidYMax slice` draws it: the 1600×720 box covering the box.
 */
export const denScale = (w: number, h: number) => Math.max(w / 1600, h / 720);

export type Point = { x: number; y: number };
export type DenCamera = { z: number; dx: number; dy: number };
export const STILL_CAMERA: DenCamera = { z: 1, dx: 0, dy: 0 };

/** Who stands where on the stage, measured in px from its top left. */
export type DenStand = {
  /** The stage's size. */
  w: number;
  h: number;
  /** The middle of the party's feet. */
  feet: Point;
  /** How many fighters, 1 to 4. */
  count: number;
  /** Where their bodies stand across the stage. */
  party?: { l: number; r: number } | null;
};

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/**
 * The camera that puts `floor`, the middle of the den's rug (floors.ts),
 * under the party's feet. It pulls back no further than the den is drawn:
 * never a band of empty field at an edge.
 */
export function denCamera(stand: DenStand, floor: Point): DenCamera {
  const { w, h, feet, count } = stand;
  if (!(w > 0 && h > 0)) return STILL_CAMERA;
  const s0 = denScale(w, h);
  const b = DEN_BOUNDS;
  const alone = clamp(feet.y / (s0 * (floor.y - TOP_CUT)), FULL_PARTY_ZOOM, 1);
  // From there to a full party's in the same steps, wherever it starts.
  const step = (1 - DEN_ZOOM[clamp(count, 1, 4)]) / (1 - FULL_PARTY_ZOOM);
  const wanted = alone + (FULL_PARTY_ZOOM - alone) * step;
  const fits = Math.max(
    feet.x / (s0 * (floor.x - b.x0)),
    (w - feet.x) / (s0 * (b.x1 - floor.x)),
    feet.y / (s0 * (floor.y - b.y0)),
    (h - feet.y) / (s0 * (b.y1 - floor.y)),
  );
  // Rounded up, so a rounding never shows past the drawing.
  const z = Math.ceil(Math.max(wanted, fits) * 1000 - 1e-6) / 1000;
  const s = s0 * z;
  const tenth = (v: number) => Math.round(v * 10) / 10 || 0;
  return {
    z,
    dx: tenth(feet.x - w / 2 - (floor.x - 800) * s),
    dy: tenth(feet.y - h - (floor.y - 720) * s),
  };
}

/** The camera as the drawing's CSS transform (origin: its bottom middle). */
export const cameraTransform = (c: DenCamera) =>
  `translate(${c.dx}px, ${c.dy}px) scale(${c.z})`;

/**
 * What of the drawing a stage shows, in drawing units: its left edge,
 * width and top edge, and where the party stands across it (`laneLeft` to
 * `laneRight`, the fighters' bodies), which the dojo's falling petals keep
 * clear of (owner, 8 Dec: none crosses a champion).
 */
export type DenView = {
  left: number;
  width: number;
  top: number;
  laneLeft: number;
  laneRight: number;
};
/** Alone on a phone (667×375 and alike): the view before it is measured. */
export const PHONE_VIEW: DenView = {
  left: 160,
  width: 1280,
  top: 0,
  laneLeft: 580,
  laneRight: 980,
};

/**
 * The part of the drawing a stage `w`×`h` (px) shows under `camera`: its
 * left edge and width, and its top edge, in drawing units, never past what
 * the den draws (DEN_BOUNDS). With friends the camera pulls back and shows
 * more of the room, above its ceiling and past its sides. `party`:
 * where the fighters' bodies stand across the stage (px from its left),
 * as the Lobby lays them out; unmeasured, the middle of the stage. The
 * dojo's petals start from it (owner, 9 Dec: from the very top of the
 * den, as seen, across its whole width).
 */
export function denView(
  w: number,
  h: number,
  camera: DenCamera,
  party?: { l: number; r: number } | null,
): DenView {
  if (!(w > 0 && h > 0)) return PHONE_VIEW;
  const s = denScale(w, h) * camera.z;
  const b = DEN_BOUNDS;
  const across = (px: number) => 800 + (px - w / 2 - camera.dx) / s;
  const left = Math.max(b.x0, across(0));
  const right = Math.min(b.x1, across(w));
  const top = Math.max(b.y0, 720 - (h + camera.dy) / s);
  const lane =
    party && party.r > party.l
      ? { l: across(party.l), r: across(party.r) }
      : { l: PHONE_VIEW.laneLeft, r: PHONE_VIEW.laneRight };
  return {
    left: Math.round(left),
    width: Math.round(right - left),
    top: Math.round(top),
    laneLeft: Math.round(lane.l),
    laneRight: Math.round(lane.r),
  };
}
