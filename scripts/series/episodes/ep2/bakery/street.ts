/** The street before the bakery, lit for the evening, with whoever is in it. */
import { FRAME } from "../../../engine/camera";
import { createLighting, type Light } from "../../../engine/light";
import { newCanvas } from "../../../engine/paint";
import {
  DOOR,
  DOOR_LAMP,
  openTheDoor,
  paintBakeryFront,
  PANE,
  STREET,
} from "./front";

const WHOLE = {
  x: STREET.wide / 2,
  y: STREET.tall / 2,
  zoom: FRAME.width / STREET.wide,
} as const;
const WARM = [1, 0.74, 0.42] as const;
const NIGHT = [0.6, 0.53, 0.66] as const;
const PANE_MIDDLE = { x: PANE.x + PANE.w / 2, y: PANE.y + PANE.h / 2 };
const LIGHTS: readonly Light[] = [
  { ...PANE_MIDDLE, reach: 150, color: WARM, power: 0.95, flat: 0.8 },
  { x: PANE_MIDDLE.x, y: 838, reach: 170, color: WARM, power: 0.6, flat: 0.42 },
  { ...DOOR_LAMP, reach: 130, color: WARM, power: 0.75 },
  { x: 190, y: 822, reach: 130, color: WARM, power: 0.42, flat: 0.4 },
  // The sky keeps its own light, down to the roofs.
  { x: 270, y: 180, reach: 560, color: [0.5, 0.44, 0.48], power: 1 },
];
/** What falls out of the shop once its door is open. */
const fromTheDoor = (open: number): Light => ({
  ...{ x: DOOR.x + DOOR.w * 0.7, y: DOOR.y + DOOR.h * 0.8 },
  ...{ reach: 140, color: WARM, power: 0.7 * open },
});

export interface InStreet {
  /** 0 (shut) to 1. */
  doorOpen: number;
  /** Draws whoever stands there, in the street's own units. */
  stand: (c: CanvasRenderingContext2D) => void;
  /** What they shine with. */
  lights?: readonly Light[];
}
export async function createStreet() {
  const front = await paintBakeryFront(WHOLE.zoom),
    lighting = createLighting();
  return {
    picture({ doorOpen, stand, lights = [] }: InStreet) {
      const { canvas, c } = newCanvas(FRAME.width, FRAME.height);
      c.drawImage(
        openTheDoor(front, doorOpen),
        ...([0, 0, FRAME.width, FRAME.height] as const),
      );
      c.setTransform(WHOLE.zoom, 0, 0, WHOLE.zoom, 0, 0);
      stand(c);
      lighting.lay(c, WHOLE, NIGHT, [
        ...LIGHTS,
        ...lights,
        ...(doorOpen > 0 ? [fromTheDoor(doorOpen)] : []),
      ]);
      c.setTransform(WHOLE.zoom, 0, 0, WHOLE.zoom, 0, 0);
      lighting.glow(
        c,
        { ...PANE_MIDDLE, reach: 120, color: WARM, power: 0.34 },
        1,
      );
      lighting.glow(c, { ...DOOR_LAMP, reach: 46, color: WARM, power: 0.7 }, 1);
      return canvas;
    },
  };
}
