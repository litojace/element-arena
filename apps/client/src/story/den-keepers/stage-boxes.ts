/**
 * What the Lobby shows of the den now, measured (docs/den-keepers.md,
 * "Between the fighters"): once after the stage has settled, never while
 * anything moves. sight.ts judges places with it.
 */
import { denScale, type DenCamera } from "../../lobby-dens/camera";
import type { Box } from "./rooms/types";
import type { Sight } from "./sight";

const OFF_THE_RAIL =
  "#account-profile, #account-coins, #chat-button, #hub-scenes, #home-settings, #lobby-journey, #lobby-guide, .lobby-play-button, .lobby-play-status, .lobby-step, .lobby-party-bar, .lobby-invite button";
/** What is pressed: a bubble never covers it, and no Keeper rests under it. */
export const CONTROLS = `.lobby-rail, ${OFF_THE_RAIL}`;
export const FIGHTERS = ".lobby-fighter-art, .lobby-member-art";
const NAMES = "#lobby-fighter-tag";

/** A fighter's own body in its picture: the middle of it. */
const BESIDE = 0.22;
/** All of it, ears and tail: a little empty margin is left out. */
const WHOLE = 0.1;
/** Fliers stay this far from a control, px: 8 past its shadow. */
const BERTH = 12;

/** The slanted slab under the rail, as steps: [left, top, right, bottom], px. */
function slabSteps(stage: HTMLElement, steps = 6) {
  // Its white edge's own shape (themes/poster/lobby.css): the outer corner
  // at the top and at the bottom.
  const shape = getComputedStyle(
      stage.querySelector(".lobby-backdrop")!,
      "::after",
    ).clipPath,
    at = shape.match(/-?[\d.]+(?=px [\d.]+(px|%))/g)?.map(Number);
  if (!at || at.length < 3)
    throw new Error(`den keepers: the slab's edge reads "${shape}"`);
  const [, top, bottom] = at,
    { left, top: y0, height } = stage.getBoundingClientRect();
  return Array.from({ length: steps }, (_, i) => ({
    left,
    top: y0 + (height * i) / steps,
    right: left + top + ((bottom - top) * i) / steps,
    bottom: y0 + (height * (i + 1)) / steps,
  }));
}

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
  const inDen = (
    r: Pick<DOMRect, "left" | "top" | "right" | "bottom">,
  ): Box => [x(r.left), y(r.top), x(r.right), y(r.bottom)];
  const boxes = (selector: string): Box[] =>
    Array.from(document.querySelectorAll(selector))
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 1 && r.height > 1)
      .map(inDen);
  const fighters = boxes(FIGHTERS);
  const slimmer = ([x0, y0, x1, y1]: Box, by: number): Box => [
    x0 + (x1 - x0) * by,
    y0,
    x1 - (x1 - x0) * by,
    y1,
  ];
  return {
    view: [x(all.left), y(all.top), x(all.right), y(all.bottom)],
    fighters: fighters.map((f) => slimmer(f, BESIDE)),
    figures: fighters.map((f) => slimmer(f, WHOLE)),
    berth: BERTH / s,
    controls: [
      // The rail by its slab, which is wider and slants.
      ...boxes(`${OFF_THE_RAIL}, ${NAMES}`),
      ...slabSteps(stage).map(inDen),
    ],
  };
}
/** Whether two looks at the stage are the same to within a few units. */
export const sameSight = (a: Sight, b: Sight) => {
  // The whole figures move with the bodies.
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
