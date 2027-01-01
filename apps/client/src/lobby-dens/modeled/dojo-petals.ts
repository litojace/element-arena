/**
 * The Dojo's cherry petals: ten fall, five lie on the floor. One petal, like
 * a real one, everywhere in the hall (owner, 8 Dec), pale or pink; its two
 * pictures are modeled (scripts/den-blender/dojo/hanging.py).
 */
import { fallback, n, paintSlot, rng, type PaintRect } from "../kit";

const OUTLINE = "M0 9C-6.5 5-7.5-3.5-3.2-8.6L0-6 3.2-8.6C7.5-3.5 6.5 5 0 9Z";
const PETAL: PaintRect = { x: -9, y: -10, w: 18, h: 20 };
/** A petal about its own middle. */
function petal(pale: boolean) {
  const name = pale ? "petal-pale" : "petal";
  return `${fallback(name, `<path d="${OUTLINE}" fill="${pale ? "#fde3ea" : "#f6b8cb"}" stroke="#e98fae" stroke-width=".8"/>`)}${paintSlot(name, PETAL)}`;
}

/** Where some lie on the mat, how turned and how big: flat, so seen
 * foreshortened. */
const FALLEN = [
  [300, 612, 30, 2.1],
  [462, 548, 120, 1.8],
  [1210, 566, 160, 1.9],
  [1132, 646, 70, 2.3],
  [1384, 598, 10, 1.9],
] as const;
export const fallenPetals = () =>
  FALLEN.map(
    ([x, y, turn, size], i) =>
      `<g transform="translate(${x} ${y}) scale(${size} ${n(size * 0.55)}) rotate(${turn})">${petal(i % 2 === 1)}</g>`,
  ).join("");

/**
 * How a falling petal keeps clear of the party, whose bodies stand from
 * --den-lane-l to --den-lane-r across the den (lobby-screen.ts measures
 * them, camera.ts denView): a petal on the left starts `before` short of
 * them (its sway and size), one on the right `after` past them (it also
 * drifts up to 90 left as it falls), so none crosses a champion (owner,
 * 8 Dec). `edge`: how far inside the den's left edge, as seen, the
 * leftmost starts (it drifts off it as it falls).
 */
const LANE = { before: 55, after: 140, edge: 70 } as const;

/**
 * Petals fall from the very top of the den as seen, across its width (owner,
 * 9 Dec: "cho những cánh đào rơi từ trên cùng của den xuống"), fluttering
 * (sway, a slow turn, the flip of a petal showing its edge), land on the
 * floor by the wall, lie there about 5 s, fade, and fall again (owner, 8 Dec:
 * "vừa chạm đất, nằm đó khoảng 5s xong tự biến mất").
 *
 * What the stage shows of the den changes with the screen and the party (a
 * party of four pulls the camera back, camera.ts), so a petal starts from
 * what it shows (--den-left, --den-width, --den-top, set on .den-petals by
 * index.ts), not from fixed numbers: --x0 where it starts across, --fl where
 * it lands. Five fall either side of the party, out to the den's edges as
 * seen; each lands at y 478 to 556, behind where the fighters stand (their
 * feet at 600). Where a side has no room (a party wide across a phone), its
 * petals fall past the edge, out of sight, never over a fighter. Under Reduce
 * motion, Low graphics or in a thumbnail none falls: only the fallen show.
 */
export function fallingPetals() {
  const r = rng(31);
  // Places across each side, shuffled, so neighbours don't fall in turn.
  const places = [2, 0, 4, 1, 3];
  let petals = "";
  for (let i = 0; i < 10; i++) {
    const across = Math.round((places[i >> 1]! + 0.2 + r() * 0.6) * 200) / 1000;
    const drift = -(30 + r() * 60);
    const lands = 478 + r() * 78;
    const seconds = 15 + r() * 2;
    const size = 1.7 + r() * 0.8;
    const clock = `--t:${n(seconds)}s;--d:${n(-i * 1.6)}s`;
    const start =
      i % 2 === 0
        ? `min(calc(var(--den-lane-l) - ${LANE.before}), calc(var(--den-left) + ${LANE.edge} + ${across} * (var(--den-lane-l) - ${LANE.before + LANE.edge} - var(--den-left))))`
        : `max(calc(var(--den-lane-r) + ${LANE.after}), calc(var(--den-lane-r) + ${LANE.after} + ${across} * (var(--den-left) + var(--den-width) - 10 - ${LANE.after} - var(--den-lane-r))))`;
    petals += `<g class="den-petal" style="--x0:${start};--fl:${n(lands)}"><g class="den-m den-sakura" style="${clock};--fx:${n(drift)}px"><g class="den-m den-sakura-turn" style="${clock};--sw:${n(0.6 + r() * 0.8)};--ra:${n(r() * 360)}deg"><g transform="scale(${n(size)})">${petal(i % 3 === 0)}</g></g></g></g>`;
  }
  return `<g class="den-petals">${petals}</g>`;
}
