import { badgeClear, setBadgeClear, setTouchBoxes } from "./battle-state";
import { fitRenderer, placeArenaFrame } from "./battle-renderer";
import { type PlateBox } from "./arena-scene";
import type { BattleLayoutDeps as Deps } from "../main";

/*
 * The battle HUD's layout (docs/code-health-plan.md, step D5): one layout
 * pass a frame at most, the court's desktop layout and the HUD's place in
 * it set together, nameplates measured only when their title changes, and
 * the off-screen arrow kept clear of plates and badges.
 * Moved out of main.ts as it was; what it uses of main.ts is handed over
 * once (bindHudLayout).
 */

// main.ts's part, bound once by bindHudLayout.
let $!: Deps["$"];
export function bindHudLayout(deps: Deps) {
  ({ $ } = deps);
}

let battleLayoutFrame = 0;
/** Layout writes from a resize callback must wait until the next frame (Safari). */
export function scheduleBattleLayout() {
  if (battleLayoutFrame) return;
  battleLayoutFrame = requestAnimationFrame(() => {
    battleLayoutFrame = 0;
    if ($("battle").hidden) return;
    const raidHud = document.getElementById("raid-hud");
    if (raidHud)
      $("battle").style.setProperty(
        "--desktop-raid-hud-height",
        `${Math.ceil(raidHud.getBoundingClientRect().height)}px`,
      );
    const panel = $("hud").getBoundingClientRect();
    const callout = document
      .getElementById("phase-label")
      ?.getBoundingClientRect();
    const height = Math.ceil(
      Math.max(panel.bottom, callout?.bottom ?? panel.bottom) - panel.top,
    );
    $("battle").style.setProperty("--match-hud-height", `${height + 8}px`);
    // Where the PvP badge (and its note) covers the arena, in the arena's
    // own pixels: nameplates stay below it.
    const frame = $("game").parentElement?.getBoundingClientRect();
    if ($("hud").classList.contains("hud-badge") && frame && panel.width) {
      const note =
        callout && callout.height > 0 && !$("phase-label").hidden
          ? callout
          : panel;
      setBadgeClear({
        left: Math.min(panel.left, note.left) - frame.left,
        right: Math.max(panel.right, note.right) - frame.left,
        bottom: Math.max(panel.bottom, note.bottom) - frame.top + 4,
        boxes: [panel, note].map((r) => ({
          left: r.left - frame.left,
          right: r.right - frame.left,
          top: r.top - frame.top,
          bottom: r.bottom - frame.top + 4,
        })),
      });
    } else setBadgeClear(null);
    setTouchBoxes(
      Array.from(document.querySelectorAll(".touch-buttons button"))
        .map((button) => button.getBoundingClientRect())
        .filter((r) => frame && r.width > 0)
        .map((r) => ({
          left: r.left - frame!.left,
          right: r.right - frame!.left,
          top: r.top - frame!.top,
          bottom: r.bottom - frame!.top,
        })),
    );
    fitRenderer();
  });
}
/**
 * The court's desktop layout, set by the scene when its ground shows (CSS:
 * court-view grows the frame to show the stands, court-fill fills the
 * window). The frame moves with these classes, and the desktop HUD is
 * placed from where the frame was last measured (placeArenaFrame), so it is
 * measured again here, in the same step. Left to the next layout frame, the
 * score badge sat 20.5 px low and the gear inside the old frame's width
 * until that frame came: one frame on a fast machine, seconds on a slow
 * renderer (#1420). The renderer's buffer is still sized by the layout
 * frame, as on any resize: the scene is in the middle of its own frame here.
 */
export function setCourtLayout(stands: boolean, fill: boolean) {
  const body = document.body.classList;
  if (
    body.contains("court-view") === stands &&
    body.contains("court-fill") === fill
  )
    return;
  body.toggle("court-view", stands);
  body.toggle("court-fill", fill);
  placeArenaFrame();
  scheduleBattleLayout();
}
/** A nameplate's size, measured again only when its title changes (the
 * labels move every frame by transform alone). A hidden plate is never
 * measured (each read would force a layout): it keeps the size last
 * measured for its title, or 0 × 0 if it has none. Reading 0 × 0 for a
 * plate hidden during a round's break made it "fit" clear of the break's
 * words, show, overlap them and hide again, frame after frame. */
const nameplateSizes = new WeakMap<
  HTMLElement,
  { title: string; w: number; h: number }
>();
export function nameplateSize(label: HTMLElement, title: string) {
  let size = nameplateSizes.get(label);
  if (label.hidden) return size && size.title === title ? size : { w: 0, h: 0 };
  if (!size || size.title !== title) {
    const w = label.offsetWidth,
      h = label.offsetHeight;
    if (!w || !h) return { w: 0, h: 0 };
    size = { title, w, h };
    nameplateSizes.set(label, size);
  }
  return size;
}
/** The off-screen arrow, BEARING_SIZE across and placed by its middle. */
const BEARING_SIZE = 24;
const overlapsPlate = (x: number, y: number, half: number, plate?: PlateBox) =>
  !!plate &&
  plate.w > 0 &&
  x + half > plate.x - plate.w / 2 &&
  x - half < plate.x + plate.w / 2 &&
  y + half > plate.bottom - plate.h &&
  y - half < plate.bottom;
const underBadge = (x: number, y: number, half: number) =>
  !!badgeClear &&
  x + half > badgeClear.left &&
  x - half < badgeClear.right &&
  y - half < badgeClear.bottom;
/** Where the arrow goes: its spot on the circle, kept out from under the
 * PvP badge (just below it) and off your own name (above the name, or
 * beside it when above would be under the badge). `size` is how far across
 * the arrow reaches, turned any way (BEARING_SIZE for the enemy arrow). */
export function bearingSpot(
  x: number,
  y: number,
  plate?: PlateBox,
  size = BEARING_SIZE,
) {
  const half = size / 2;
  if (underBadge(x, y, half)) y = badgeClear!.bottom + half;
  if (plate && overlapsPlate(x, y, half, plate)) {
    const above = plate.bottom - plate.h - half - 3;
    if (!underBadge(x, above, half)) y = above;
    else x = plate.x + (x >= plate.x ? 1 : -1) * (plate.w / 2 + half + 3);
  }
  if (underBadge(x, y, half)) y = badgeClear!.bottom + half;
  return { x, y };
}
/** How high a nameplate's bottom may go: 54 px, or below the badge for a
 * plate that would reach under it. */
export function nameplateFloor(label: HTMLElement, title: string, x: number) {
  if (!badgeClear) return 54;
  const { w, h } = nameplateSize(label, title);
  return x + w / 2 > badgeClear.left && x - w / 2 < badgeClear.right
    ? Math.max(54, badgeClear.bottom + h)
    : 54;
}

/** The off-screen arrow circles the fighter at this distance (CSS px),
 * around a point this far (world px) above the feet. */
export const BEARING_RADIUS = 46;
export const BEARING_LIFT = 32;
