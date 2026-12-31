/** The room a comic's figure is painted in (still-painter.ts), in rig units
 *  round the point it is drawn at: what reaches past it is cut off. */
export interface Room {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** A champion and its pose's reach fit in this. */
export const ROOM: Room = { left: 100, top: 140, right: 100, bottom: 60 };
