/**
 * What the Lobby shows of the den now, measured (docs/den-keepers.md,
 * "Between the fighters"): once after the stage has settled, never while
 * anything moves. sight.ts judges places with it.
 */
import { denScale, type DenCamera } from "../../lobby-dens/camera";
import type { Box } from "./rooms/types";
import type { Sight } from "./sight";

/** What is pressed: a bubble never covers it, and no Keeper rests under it. */
export const CONTROLS =
  "#account-profile, #account-coins, #chat-button, #hub-scenes, #home-settings, .lobby-rail, #lobby-journey, #lobby-guide, .lobby-play-button, .lobby-play-status, .lobby-step, .lobby-party-bar, .lobby-invite button";
export const FIGHTERS = ".lobby-fighter-art, .lobby-member-art";
const NAMES = "#lobby-fighter-tag";

/** A fighter's own body in its picture: the middle of it. */
const BESIDE = 0.22;

export function measureSight(
  stage: HTMLElement,
  camera: DenCamera,
): Sight | undefined {
  const all = stage.getBoundingClientRect(),
    { width: w, height: h } = all;
  if (!w || !h) return undefined;
  const s = denScale(w, h) * camera.z;
  const x = (px: number) => 800 + (px - all.left - w / 2) / s,
    y = (px: number) => 720 - (h + camera.dy - (px - all.top)) / s;
  const boxes = (selector: string): Box[] =>
    Array.from(document.querySelectorAll(selector))
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 1 && r.height > 1)
      .map((r) => [x(r.left), y(r.top), x(r.right), y(r.bottom)]);
  return {
    view: [x(all.left), y(all.top), x(all.right), y(all.bottom)],
    fighters: boxes(FIGHTERS).map(([x0, y0, x1, y1]) => {
      const in_ = (x1 - x0) * BESIDE;
      return [x0 + in_, y0, x1 - in_, y1];
    }),
    controls: boxes(`${CONTROLS}, ${NAMES}`),
  };
}
/** Whether two looks at the stage are the same to within a few units. */
export const sameSight = (a: Sight, b: Sight) => {
  const flat = ({ view, fighters, controls }: Sight) =>
    [view, ...fighters, ...controls].flat();
  const p = flat(a),
    q = flat(b);
  return (
    a.fighters.length === b.fighters.length &&
    p.length === q.length &&
    p.every((v, i) => Math.abs(v - q[i]) < 5)
  );
};
