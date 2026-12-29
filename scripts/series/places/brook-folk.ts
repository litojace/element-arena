/**
 * Whoever is on the bridge, in the water before it: a faint suggestion, upside
 * down and in pieces, that moves with them. Nothing in it can be read: no face,
 * no label, no second number.
 */
import type { CharacterId } from "@arena/shared";
import type { Placed } from "../engine/stage";
import { clamp } from "../engine/time";
import { DECK, DROP } from "./brook-ground";
import { LOWEST } from "./land";
import { EYE_LINE } from "./woods-ground";

/** A round or a square thing on it: its middle over its foot, half its width
 *  and height, all against how tall it is. */
interface Shape {
  color: string;
  x: number;
  up: number;
  wide: number;
  high: number;
  square?: boolean;
}
const FURS: Partial<Record<CharacterId, readonly [string, string]>> = {
  voltkit: ["236,180,72", "226,166,60"],
  pyranda: ["206,92,50", "160,66,40"],
  mossloth: ["156,130,104", "132,108,86"],
};
const WOOD = "132,86,54";
/** From the back to the front, as they are up there; they go to the right. */
function shapesOf({ id, crowned }: Placed): Shape[] {
  const [head, body] = FURS[id] ?? [];
  if (!head || !body) throw new Error(`The brook has no color for ${id} yet`);
  return [
    { color: body, x: 0, up: 0.24, wide: 0.19, high: 0.25 },
    ...(crowned
      ? [
          // The box as it is turned on a head from the side, and the near ear
          // behind it (props/ear-places.ts, against 85 rig units).
          { color: WOOD, x: 0, up: 0.94, wide: 0.38, high: 0.21, square: true },
          { color: head, x: -0.3, up: 0.66, wide: 0.14, high: 0.14 },
        ]
      : []),
    { color: head, x: 0, up: 0.6, wide: 0.32, high: 0.25 },
  ];
}
/** It is seen from the deck's edge in the water on; the ripples cut it in
 *  slices so high. */
const FROM = EYE_LINE + (1 + 2 * DROP) * DECK.near,
  SLICE = 2.6,
  STRONG = 0.26;

export function drawFolkInBrook(
  c: CanvasRenderingContext2D,
  t: number,
  placed: readonly Placed[],
) {
  c.save();
  for (const p of placed) {
    const foot = EYE_LINE + (1 + 2 * DROP) * p.tall;
    for (const { color, x, up, wide, high, square } of shapesOf(p))
      for (
        let y = Math.max(FROM, foot + (up - high) * p.tall);
        y < Math.min(LOWEST, foot + (up + high) * p.tall);
        y += SLICE
      ) {
        const off = ((y - foot) / p.tall - up) / high,
          half = wide * p.tall * (square ? 1 : Math.sqrt(clamp(1 - off * off))),
          aside = 3.4 * Math.sin(y / 3.1 + t * 1.7) + 2 * Math.sin(y / 7.3 - t),
          there = 0.88 + 0.12 * Math.sin(y * 1.9 + t * 1.3);
        c.fillStyle = `rgba(${color},${STRONG * there * clamp((y - FROM) / 14)})`;
        c.beginPath();
        c.ellipse(p.x + x * p.tall + aside, y, half, SLICE * 0.75, 0, 0, 7);
        c.fill();
      }
  }
  c.restore();
}
