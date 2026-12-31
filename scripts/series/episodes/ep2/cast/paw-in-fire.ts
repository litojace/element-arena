/** The paw that holds a burning nut, before the flame: without it the flame
 *  hides the paw, and the nut hangs in the air. Its arm goes on into the
 *  fire, and while it throws all of it is seen, to the shoulder. */
import { newCanvas } from "../../../engine/paint";
import { mix } from "../../../engine/time";

/** In cm round the nut: whole so far out, gone there. Its place: lower than
 *  the nut, where the paw is. */
const SEEN = { whole: 7, gone: 12.5, lower: 5 } as const,
  /** Longer than any arm. */
  ALL = 60,
  /** Round its shoulder the fire is gone, and there again, in cm. */
  SHOULDER = { gone: 7, there: 14 } as const;

/** Its paw, to draw with the nut at (0, 0), in cm. */
export type HeldBy = (c: CanvasRenderingContext2D) => void;

function opensAt(
  c: CanvasRenderingContext2D,
  { x, y }: { x: number; y: number },
  much: number,
) {
  const { gone, there } = SHOULDER,
    hole = c.createRadialGradient(x, y, gone, x, y, there);
  hole.addColorStop(0, `rgba(0,0,0,${much})`);
  hole.addColorStop(1, "transparent");
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = hole;
  c.fillRect(x - there, y - there, 2 * there, 2 * there);
  c.restore();
}
/** @param arm the arm alone, on its sheet
 *  @param nut where the nut's middle is on that sheet, in its dots
 *  @param dots how many of them are a cm
 *  @param throwing how much of the arm the fire leaves bare: 0, only the paw,
 *  to 1, all of it; and where its shoulder is on that sheet. (The fire opens
 *  there, so that the arm is seen to grow out of its body.) */
export function pawInFire(
  arm: CanvasImageSource,
  nut: { x: number; y: number },
  dots: number,
  { bare, shoulder } = { bare: 0, shoulder: nut },
): HeldBy {
  const seen = {
      whole: mix(SEEN.whole, ALL, bare),
      gone: mix(SEEN.gone, ALL + SEEN.gone - SEEN.whole, bare),
    },
    reach = (seen.gone + SEEN.lower) * dots,
    { canvas, c } = newCanvas(2 * reach, 2 * reach),
    middle = { x: reach, y: reach + SEEN.lower * dots };
  c.drawImage(arm, reach - nut.x, reach - nut.y);
  const fades = c.createRadialGradient(
    ...([middle.x, middle.y, seen.whole * dots] as const),
    ...([middle.x, middle.y, seen.gone * dots] as const),
  );
  fades.addColorStop(0, "#000");
  fades.addColorStop(1, "transparent");
  c.globalCompositeOperation = "destination-in";
  c.fillStyle = fades;
  c.fillRect(0, 0, 2 * reach, 2 * reach);
  const half = reach / dots;
  const x = (shoulder.x - nut.x) / dots,
    y = (shoulder.y - nut.y) / dots;
  return (on) => {
    if (bare > 0) opensAt(on, { x, y }, bare);
    on.drawImage(canvas, -half, -half, 2 * half, 2 * half);
  };
}
