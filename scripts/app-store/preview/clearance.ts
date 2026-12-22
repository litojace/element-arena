/**
 * Whether an ultimate's name (the callout over its caster,
 * apps/client/src/battle/ult-callout.ts) runs into any other words on the
 * screen (README.md here, "Callouts clear the HUD"). The director's push
 * can put a caster near the screen's edge, and the callout rises above
 * the caster, under the HUD's corner words (the raid clock, the hints).
 *
 * Each filmed frame, `calloutFrame` lists every callout's box on the
 * screen and in the world, and every visible HUD element it touches (one
 * with words of its own, a bar, a timer, the party list), except the
 * fighters' own name plates (the callout is drawn over them on purpose).
 * Every so often it also lists the HUD's elements, so the director (director.ts, `keepClear`) knows where the
 * HUD is. The overlays the edit lays on top (the captions, the wordmark)
 * are not in the page: they come in as `overlays` (callout-room.ts,
 * `overlayBoxes`) and are checked the same way.
 */
import type { Page } from "@playwright/test";

/** A box on the screen (CSS px) or in the world (world units). */
export type Box = { x: number; y: number; w: number; h: number };
export type Clash = { callout: string; with: string; box: Box };
export type FrameCallouts = {
  callouts: { text: string; box: Box; world: Box }[];
  clashes: Clash[];
  /** The HUD's words, on the frames they are listed (else absent). */
  hud?: { label: string; box: Box }[];
  /** The battle canvas's box on the page, on those frames too. */
  canvas?: Box;
};

/** Room a callout keeps from other words, in CSS px. */
export const CLEARANCE_PX = 6;
/** How often the HUD's words are listed, in frames. */
export const HUD_EVERY = 10;

export async function calloutFrame(
  page: Page,
  frame: number,
  overlays: { label: string; box: Box }[] = [],
): Promise<FrameCallouts> {
  return page.evaluate(
    ({ gap, listHud, overlays }) => {
      const round = (n: number) => +n.toFixed(1);
      const boxOf = (r: {
        x: number;
        y: number;
        width: number;
        height: number;
      }) => ({
        x: round(r.x),
        y: round(r.y),
        w: round(r.width),
        h: round(r.height),
      });
      const visible = (el: Element) => {
        const s = getComputedStyle(el);
        return (
          s.visibility !== "hidden" &&
          s.display !== "none" &&
          +s.opacity > 0.05 &&
          (el as HTMLElement).offsetParent !== null
        );
      };
      const labelOf = (el: Element) =>
        `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${
          typeof el.className === "string" && el.className.trim()
            ? "." + el.className.trim().split(/\s+/).join(".")
            : ""
        } "${(el.textContent ?? "").trim().slice(0, 30)}"`;
      // Screen to world through the arena camera and the canvas's place.
      const w = window as any;
      const scene = w.__edgeGame?.scene.getScene("arena");
      const canvas = document.querySelector("#game canvas");
      const toWorld = (r: DOMRect) => {
        if (!scene || !canvas)
          return boxOf({ x: 0, y: 0, width: 0, height: 0 });
        const v = scene.cameras.main.worldView;
        const c = canvas.getBoundingClientRect();
        const sx = v.width / c.width,
          sy = v.height / c.height;
        return boxOf({
          x: v.x + (r.x - c.x) * sx,
          y: v.y + (r.y - c.y) * sy,
          width: r.width * sx,
          height: r.height * sy,
        });
      };
      const callouts = [...document.querySelectorAll(".ult-callout-name")]
        .filter(visible)
        .map((el) => ({
          text: el.textContent ?? "",
          rect: el.getBoundingClientRect(),
        }))
        .filter((c) => c.rect.width > 0);
      // Words of their own and the HUD's bars, timers and party list,
      // outside the callouts and the fighters' plates (they move with the
      // fighters; the callout is drawn over them).
      const words =
        callouts.length || listHud
          ? [...document.body.querySelectorAll("*")].filter(
              (el) =>
                !el.closest(".ult-callout, .player-nameplate") &&
                (el.matches(
                  '[role="progressbar"], [role="timer"], .raid-party',
                ) ||
                  [...el.childNodes].some(
                    (n) => n.nodeType === 3 && (n.textContent ?? "").trim(),
                  )) &&
                visible(el),
            )
          : [];
      const clashes = [];
      for (const c of callouts)
        for (const el of words) {
          const r = el.getBoundingClientRect();
          if (
            r.width > 0 &&
            r.left < c.rect.right + gap &&
            r.right > c.rect.left - gap &&
            r.top < c.rect.bottom + gap &&
            r.bottom > c.rect.top - gap
          )
            clashes.push({ callout: c.text, with: labelOf(el), box: boxOf(r) });
        }
      for (const c of callouts)
        for (const o of overlays)
          if (
            o.box.x < c.rect.right + gap &&
            o.box.x + o.box.w > c.rect.left - gap &&
            o.box.y < c.rect.bottom + gap &&
            o.box.y + o.box.h > c.rect.top - gap
          )
            clashes.push({ callout: c.text, with: o.label, box: o.box });
      return {
        callouts: callouts.map((c) => ({
          text: c.text,
          box: boxOf(c.rect),
          world: toWorld(c.rect),
        })),
        clashes,
        ...(listHud
          ? {
              canvas: canvas
                ? boxOf(canvas.getBoundingClientRect())
                : undefined,
              hud: words
                .map((el) => ({
                  label: labelOf(el),
                  box: boxOf(el.getBoundingClientRect()),
                }))
                .filter((h) => h.box.w > 0 && h.box.h > 0),
            }
          : {}),
      };
    },
    { gap: CLEARANCE_PX, listHud: frame % HUD_EVERY === 0, overlays },
  );
}

/** Whether two boxes come within `gap` of each other. */
export function touches(a: Box, b: Box, gap = CLEARANCE_PX) {
  return (
    a.x < b.x + b.w + gap &&
    a.x + a.w > b.x - gap &&
    a.y < b.y + b.h + gap &&
    a.y + a.h > b.y - gap
  );
}
