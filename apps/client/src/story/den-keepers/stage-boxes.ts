/**
 * What the Lobby shows of the den now, measured (docs/den-keepers.md,
 * "Between the fighters"): as it changes, for where it all comes to rest,
 * and once more when it has. sight.ts judges places with it.
 */
import { denScale, type DenCamera } from "../../lobby-dens/camera";
import type { Box } from "./rooms/types";
import { figureBoxes } from "./figure-boxes";
import type { Sight } from "./sight";

const OFF_THE_RAIL =
  "#account-profile, #account-coins, #chat-button, #hub-scenes, #home-settings, #lobby-journey, #lobby-guide, .lobby-play-button, .lobby-play-status, .lobby-step, .lobby-party-bar";
const SIGNS = ".lobby-invite button";
/** What is pressed: a bubble never covers it, and no Keeper rests under it. */
export const CONTROLS = `.lobby-rail, ${OFF_THE_RAIL}, ${SIGNS}`;
export const FIGHTERS = ".lobby-fighter-art, .lobby-member-art";
const NAMES = "#lobby-fighter-tag";

/** Fliers stay this far from a control, px: 8 past its shadow. */
const BERTH = 12;

/** The seats in the party's row: each glides to its new place as a whole. */
const SEATS = ".lobby-party > *";
type Rect = Pick<DOMRect, "left" | "top" | "right" | "bottom">;

/** Where an element is laid out on the page, whatever moves it just now. */
function laidOut(el: HTMLElement): Rect {
  let [left, top] = [0, 0];
  for (
    let e: Element | null = el;
    e instanceof HTMLElement;
    e = e.offsetParent
  ) {
    left += e.offsetLeft;
    top += e.offsetTop;
  }
  const { offsetWidth: w, offsetHeight: h } = el;
  return { left, top, right: left + w, bottom: top + h };
}
/**
 * How boxes in `el` lie once its seat stands still: friends come in and all
 * of them glide (lobby-screen.ts), and the Keepers' places are chosen for
 * the end of it, not after it.
 */
function onceStill(el: Element) {
  const seat = el.closest<HTMLElement>(SEATS);
  if (!seat?.getAnimations().length) return (r: Rect) => r;
  const now = seat.getBoundingClientRect(),
    end = laidOut(seat),
    kx = (end.right - end.left) / now.width,
    ky = (end.bottom - end.top) / now.height;
  return ({ left, top, right, bottom }: Rect): Rect => ({
    left: end.left + (left - now.left) * kx,
    right: end.left + (right - now.left) * kx,
    top: end.top + (top - now.top) * ky,
    bottom: end.top + (bottom - now.top) * ky,
  });
}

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

/** The words in `el` as they are drawn, without the room round them. */
const wordsIn = (el: Element) =>
  Array.from(el.children).map((part) => {
    const range = document.createRange();
    range.selectNodeContents(part);
    return range.getBoundingClientRect();
  });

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
  const inDen = (r: Rect): Box => [
    x(r.left),
    y(r.top),
    x(r.right),
    y(r.bottom),
  ];
  const drawn = (r: DOMRect) => r.width > 1 && r.height > 1;
  const boxes = (selector: string): Box[] =>
    Array.from(document.querySelectorAll(selector))
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => drawn(r))
      .map(({ el, r }) => inDen(onceStill(el)(r)));
  return {
    view: [x(all.left), y(all.top), x(all.right), y(all.bottom)],
    fighters: Array.from(document.querySelectorAll<HTMLElement>(FIGHTERS))
      .filter((art) => art.getBoundingClientRect().width > 1)
      .map((art) => {
        const still = onceStill(art),
          { left, right } = still(art.getBoundingClientRect());
        return {
          x: x((left + right) / 2),
          parts: figureBoxes(art).map((r) => inDen(still(r))),
        };
      }),
    berth: BERTH / s,
    controls: [
      // The rail by its slab, which is wider and slants.
      ...boxes(`${OFF_THE_RAIL}, ${NAMES}`),
      ...slabSteps(stage).map(inDen),
    ],
    signs: Array.from(document.querySelectorAll(SIGNS))
      .filter((el) => drawn(el.getBoundingClientRect()))
      .map((el) => {
        const still = onceStill(el);
        return {
          press: inDen(still(el.getBoundingClientRect())),
          words: wordsIn(el)
            .filter(drawn)
            .map((r) => inDen(still(r))),
        };
      }),
  };
}
/** Whether two looks at the stage are the same to within a few units. */
export const sameSight = (a: Sight, b: Sight) => {
  const flat = ({ view, fighters, controls, signs }: Sight) =>
    [
      view,
      ...fighters.flatMap(({ x, parts }) => [[x], ...parts]),
      ...controls,
      ...signs.flatMap(({ press, words }) => [press, ...words]),
    ].flat();
  const p = flat(a),
    q = flat(b);
  return (
    a.fighters.length === b.fighters.length &&
    p.length === q.length &&
    p.every((v, i) => Math.abs(v - q[i]) < 5)
  );
};
