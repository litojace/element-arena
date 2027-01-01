/** The mouths of the story's faces (story-faces.ts), each a small line or two. */
import type { StoryMouth } from "./story-faces";

/** A mouth's middle and half its width, as the head marks it (mouths.ts). */
interface MouthPlace {
  x: number;
  y: number;
  half: number;
}

/** How wide each is, of the champion's own smile; none under MIN_HALF. */
const WIDTH: Record<StoryMouth, number> = {
  low: 0.68,
  wavering: 0.8,
  smile: 0.86,
  oh: 0.42,
  pressed: 0.56,
  closed: 0.62,
  firm: 0.74,
  smirk: 0.84,
};
const MIN_HALF = 2.4;
const WEIGHT = 2.3;

const n = (v: number) => +v.toFixed(2);

/** A mouth's path: a line, or a round one `filled`. */
export function storyMouthPath(mouth: StoryMouth, { x, y, half }: MouthPlace) {
  const w = Math.max(MIN_HALF, half * WIDTH[mouth]);
  const at = (u: number, dy: number) => `${n(x + u * w)} ${n(y + dy)}`;
  const line = (d: string) => ({ d, filled: false });
  switch (mouth) {
    case "low":
      return line(`M${at(-1, 2.6)}Q${at(0, -1.8)} ${at(1, 2.6)}`);
    case "wavering":
      return line(
        `M${at(-1, 1.6)}Q${at(-0.67, -1.6)} ${at(-0.33, 0.6)}T${at(0.33, 0.6)}T${at(1, 0.4)}`,
      );
    case "smile":
      return line(`M${at(-1, -0.6)}Q${at(0, 4.6)} ${at(1, -0.6)}`);
    case "oh":
      return {
        d: `M${at(-1, 0)}a${n(w)} ${n(w * 1.22)} 0 1 0 ${n(2 * w)} 0a${n(w)} ${n(w * 1.22)} 0 1 0 ${n(-2 * w)} 0Z`,
        filled: true,
      };
    case "pressed":
      return line(`M${at(-0.7, 1.8)}Q${at(0.3, 0.2)} ${at(1.3, 0.2)}`);
    case "closed":
      return line(`M${at(-1, 0.4)}Q${at(0, 2.4)} ${at(1, 0.4)}`);
    case "firm":
      return line(`M${at(-1, 1.4)}Q${at(0, 0)} ${at(1, 1.4)}`);
    case "smirk":
      return line(`M${at(-1, 1.4)}Q${at(0.35, 3.6)} ${at(1, -1.6)}`);
  }
}

export function storyMouth(mouth: StoryMouth, place: MouthPlace, ink: string) {
  const { d, filled } = storyMouthPath(mouth, place);
  return filled
    ? `<path d="${d}" fill="${ink}" stroke="none"/>`
    : `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${WEIGHT}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
