/**
 * The Lobby's camera on the den (docs/lobby-dens.md, "The camera"): when
 * friends join, the fighters shrink to share the stage, and the camera
 * dollies back so the room shrinks with them and more of it comes into view,
 * instead of the same picture staying put behind smaller fighters (owner,
 * 6 Dec: Pal stood on the beanbag and Bo's feet on the wainscot).
 *
 * Alone, the den is drawn as it always was: 1600×720 covering the stage from
 * the bottom (xMidYMax slice). With friends the drawing is scaled by `z`
 * about the screen's bottom middle and lifted by `dy`, so the fighters'
 * feet land on the floor at y FLOOR_Y, well in front of the wall (its foot
 * at y 460) and of what stands against it (feet at or above y 500). The
 * room shrinks less than the fighters (their size goes 1 → 0.74 on a
 * phone, the room's 1 → 0.8): the far wall moves less than the near
 * fighters, as it would for a real camera.
 *
 * Pure numbers, no page: lobby-screen.ts measures the feet once when the
 * party changes size or the window does, and the den's CSS transition
 * moves the drawing (themes/poster/lobby-dens.css).
 */

/** How far each den is drawn past its 1600×720 box (docs/lobby-dens.md). */
export const DEN_BOUNDS = { x0: -400, x1: 2000, y0: -300, y1: 1000 } as const;
/** Where a party's feet stand on the floor (the wall's foot is at 460). */
export const FLOOR_Y = 600;
/** The room's scale for a party of 1 to 4. */
export const DEN_ZOOM = [1, 1, 0.92, 0.85, 0.8] as const;

/**
 * The drawing's scale in a box `w`×`h` (px per drawing unit) as its <svg>'s
 * `xMidYMax slice` draws it: the 1600×720 box covering the box.
 */
export const denScale = (w: number, h: number) => Math.max(w / 1600, h / 720);

export type DenCamera = { z: number; dy: number };
export const STILL_CAMERA: DenCamera = { z: 1, dy: 0 };

/**
 * The camera for a stage `w`×`h` (px) whose party of `count` stands with
 * its feet at `feet` px from the top. Alone (or unmeasured) the den stays
 * as drawn. The room zooms out no further than it is drawn: never a band of
 * empty field at an edge.
 */
export function denCamera(
  w: number,
  h: number,
  feet: number | null,
  count: number,
): DenCamera {
  if (count < 2 || feet === null || !(w > 0 && h > 0)) return STILL_CAMERA;
  // The slice's scale: px per drawing unit, alone.
  const s0 = denScale(w, h);
  const b = DEN_BOUNDS;
  const fits = Math.max(
    w / 2 / (s0 * (800 - b.x0)),
    w / 2 / (s0 * (b.x1 - 800)),
    feet / (s0 * (FLOOR_Y - b.y0)),
    (h - feet) / (s0 * (b.y1 - FLOOR_Y)),
  );
  const z = Math.min(1, Math.max(DEN_ZOOM[Math.min(4, count)], fits));
  // Floor point (800, FLOOR_Y) sits at h + (FLOOR_Y - 720)·s0 alone; scaled
  // by z about the bottom middle and lifted by dy, it lands on the feet.
  const dy = feet - h - (FLOOR_Y - 720) * s0 * z;
  return { z: Math.round(z * 1000) / 1000, dy: Math.round(dy * 10) / 10 };
}

/** The camera as the drawing's CSS transform (origin: its bottom middle). */
export const cameraTransform = (c: DenCamera) =>
  c.z === 1 && c.dy === 0 ? "" : `translateY(${c.dy}px) scale(${c.z})`;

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
 * the den draws (DEN_BOUNDS). Alone the slice shows up to y 0 (a tall
 * screen) or less (a wide one); with friends the camera pulls back and
 * shows more of the room, above its ceiling and past its sides. `party`:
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
  const left = Math.max(b.x0, 800 - w / 2 / s);
  const right = Math.min(b.x1, 800 + w / 2 / s);
  const top = Math.max(b.y0, 720 - (h + camera.dy) / s);
  const across = (px: number) => 800 + (px - w / 2) / s;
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
