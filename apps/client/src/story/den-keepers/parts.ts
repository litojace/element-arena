/** A painted part of a Keeper, in drawing units (painted/sheets.ts). */
export interface PaintedPart {
  name: string;
  /** Its box round the point the Keeper's feet stand on. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Where it lies on its sheet. */
  u: number;
  v: number;
  /** A strip: so many pictures of this size side by side. */
  frames?: number;
}
export interface KeeperSheet {
  w: number;
  h: number;
  parts: readonly PaintedPart[];
}
