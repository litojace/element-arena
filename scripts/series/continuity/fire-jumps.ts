/** Inside a shot: a fire, or its light, that goes on in another drawing, and
 *  is all at once smaller, larger or of another color. */
import { FPS } from "../engine/scene";

export interface FireSeen {
  whose: string;
  what: "fire" | "glow";
  /** In the picture's pixels, past its edge too. */
  area: number;
  /** Its mean color, 0 to 255 each. */
  color: readonly [number, number, number];
}
export interface FireJump {
  /** The first frame that has it so. */
  frame: number;
  was: FireSeen;
  now: FireSeen;
}
/** The most it changes from one picture to the next: times as large, or by so
 *  many pixels (a small one grows fast), and in color, 0 to 441. */
export const STEADY = { times: 1.35, pixels: 15000, color: 22 } as const;
/** One no larger than this is only a spark. */
const A_SPARK = 2500;

const apart = (a: FireSeen["color"], b: FireSeen["color"]) =>
  Math.hypot(...a.map((it, i) => it - b[i]));

export const fireJumps = (frames: readonly (readonly FireSeen[])[]) =>
  frames.slice(1).flatMap((now, i) =>
    now.flatMap((it): FireJump[] => {
      const was = frames[i].find(
        ({ whose, what }) => whose === it.whose && what === it.what,
      );
      if (!was || Math.max(was.area, it.area) < A_SPARK) return [];
      const least = Math.max(1, Math.min(was.area, it.area)),
        most = Math.max(was.area, it.area),
        leaps = most / least > STEADY.times && most - least > STEADY.pixels;
      return leaps || apart(was.color, it.color) > STEADY.color
        ? [{ frame: i + 1, was, now: it }]
        : [];
    }),
  );
const told = ({ area, color }: FireSeen) =>
  `${Math.round(area)} px, rgb ${color.map(Math.round).join(" ")}`;
export const fireJumpTold = ({ frame, was, now }: FireJump) =>
  `${now.whose}'s ${now.what} at ${(frame / FPS).toFixed(2)} s (frame ${frame}): ${told(was)}, then ${told(now)}`;
