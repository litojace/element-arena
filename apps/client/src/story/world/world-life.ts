/**
 * What moves over the painted world: clouds and their shadows drifting with
 * the wind, light catching the water, smoke over the lands that are awake,
 * and the mist of the eighth. Pictures moved by the compositor only
 * (transform and opacity; themes/poster/story-world.css), standing still
 * with Reduce motion and on Low graphics.
 */
import { lowGraphics } from "../../graphics-quality";
import { reducedMotion } from "../../reduced-motion";
import { PLACES, pictureUrl, type Land, type Spot } from "./world-pictures";

interface Drift {
  /** Which of the painted clouds. */
  cloud: 0 | 1 | 2 | 3;
  /** Its height in the picture, in percent. */
  y: number;
  /** Seconds from one side to the other. */
  seconds: number;
  /** How far across it starts, 0 to 1: where it stands when all is still. */
  from: number;
  /** Over the land only a cloud's shadow passes, so it hides nothing. */
  shadowOnly?: boolean;
}
const DRIFTS: readonly Drift[] = [
  { cloud: 0, y: 1, seconds: 190, from: 0.72 },
  { cloud: 3, y: 11, seconds: 240, from: 0.17 },
  { cloud: 2, y: 88, seconds: 170, from: 0.13 },
  { cloud: 1, y: 82, seconds: 210, from: 0.68 },
  { cloud: 0, y: 30, seconds: 150, from: 0.3, shadowOnly: true },
  { cloud: 2, y: 58, seconds: 180, from: 0.62, shadowOnly: true },
];

/** Where light catches the water, in percent of the picture: all open sea. */
const GLINTS: readonly Spot[] = [
  [8, 24],
  [5, 60],
  [17, 88],
  [20, 8],
  [37, 95],
  [45, 5],
  [58, 91],
  [62, 61],
  [66, 34],
  [70, 76],
  [64, 13],
];
/** Puffs following each other over one chimney. */
const PUFFS = 3;

const picture = (name: string, cls: string, style = "") =>
  `<img class="${cls}" src="${pictureUrl(name)}" alt=""${style && ` style="${style}"`}>`;

function drift({ cloud, y, seconds, from, shadowOnly }: Drift) {
  const [width] = PLACES.clouds[cloud];
  // One crossing, in the cloud's own widths: from just past the left side.
  const across = Math.round((100 / width + 1) * 100);
  const style = `top:${y}%;width:${width}%;--across:${across}%;--from:${from};--t:${seconds}s`;
  return `<span class="ww-drift" style="${style}">${picture(`shadow-${cloud}`, "ww-shadow")}${shadowOnly ? "" : picture(`cloud-${cloud}`, "ww-cloud")}</span>`;
}

const smoke = ([x, y]: Spot) =>
  Array.from({ length: PUFFS }, (_, i) =>
    picture("smoke", "ww-smoke", `left:${x}%;top:${y}%;--n:${i / PUFFS}`),
  ).join("");

/** `awake`: the lands that are open. */
export function worldLife(awake: readonly Land[]): string {
  const glints = GLINTS.map(([x, y], i) =>
    picture(
      "glint",
      "ww-glint",
      `left:${x}%;top:${y}%;--n:${((i * 7) % GLINTS.length) / GLINTS.length}`,
    ),
  );
  const fires = awake.flatMap((land) => {
    const spot = PLACES.smoke[land];
    return spot ? [smoke(spot)] : [];
  });
  return [...glints, ...fires, ...DRIFTS.map(drift)].join("");
}

/** Whether the world stands still: the player's switch, or a weak phone. */
export const worldStill = () => reducedMotion() || lowGraphics();
