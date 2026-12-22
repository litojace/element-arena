/** A painted part of a Keeper, in drawing units (keepers/painted/sheets.ts). */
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
}
export interface KeeperSheet {
  w: number;
  h: number;
  parts: readonly PaintedPart[];
}
