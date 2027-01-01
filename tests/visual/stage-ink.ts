import type { Page } from "@playwright/test";

/**
 * Where the Shop's and the Wardrobe's stage has ink while an entrance or a
 * victory plays on it, and what room it has: read from the live canvas, frame
 * by frame.
 */

/** Ink fainter than this (of 255) isn't counted: a floor's shade fades out
 *  over many pixels, and its last tenth can't be seen to end. */
const SEEN = 40;

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
export interface StageInk {
  /** The box round the fighter, its scene and the rings under it, over every
   *  frame, and the room free of buttons and words (px on the screen). */
  ink: Box;
  free: Box;
  /** For each of the canvas's edges: the most of it that had unbroken ink on
   *  it (a share of its length). Any at all is a cut, but for what a skin
   *  throws loose: confetti, a landing's sparks. */
  cut: Record<"left" | "right" | "top" | "bottom", number>;
  /** A unit of the fighter's art (px), its largest and its smallest. */
  unit: [number, number];
  frames: number;
  wide: boolean;
}

/** Watches from here on, whichever scene plays; `readInk` tells and starts
 *  anew. The first moments count only for the edges: the camera is on its way. */
export const watchInk = (page: Page) =>
  page.evaluate((seen) => {
    const w = window as any,
      fresh = () => ({
        ink: { left: 1e9, right: -1e9, top: 1e9, bottom: -1e9 },
        free: undefined as any,
        cut: { left: 0, right: 0, top: 0, bottom: 0 } as any,
        unit: [1e9, -1e9],
        frames: 0,
        wide: false,
      });
    w.__stageInk = fresh();
    w.__freshInk = fresh;
    const grow = (a: any, b: any) => {
      a.left = Math.min(a.left, b.left);
      a.top = Math.min(a.top, b.top);
      a.right = Math.max(a.right, b.right);
      a.bottom = Math.max(a.bottom, b.bottom);
    };
    /** The stage less its rows of buttons and words, where they show. */
    const freeRoom = (stage: HTMLElement) => {
      const { left, right, top, bottom } = stage.getBoundingClientRect(),
        room = { left, right, top, bottom },
        shown = (s: string) =>
          [...stage.parentElement!.querySelectorAll<HTMLElement>(s)].filter(
            (el) =>
              el.offsetWidth &&
              el.closest<HTMLElement>(".fit-stage > *")! &&
              getComputedStyle(el.closest(".fit-stage > *")!).opacity !== "0",
          );
      for (const el of shown(".fit-plays .ui-btn"))
        room.top = Math.max(room.top, el.getBoundingClientRect().bottom);
      // (A Mythical's awakening stages stand in a rail on the right.)
      if (innerHeight <= 500)
        for (const el of shown(".has-tall-rail .fit-awaken .ui-btn"))
          room.right = Math.min(room.right, el.getBoundingClientRect().left);
      for (const el of shown(".fit-stage-info"))
        room.bottom = Math.min(room.bottom, el.getBoundingClientRect().top);
      return room;
    };
    const watch = () => {
      requestAnimationFrame(watch);
      const live = document.querySelector<HTMLElement>(
          ".fit-room .shop-live-stage",
        ),
        canvas = live?.querySelector("canvas"),
        phase = live?.closest<HTMLElement>(".fit-room")!.dataset.wideStage,
        t = Number(live?.dataset.animationTime);
      if (!live || !canvas?.width || phase === "closing") return;
      if (live.dataset.previewAction === "idle" || !(t < 3400)) return;
      const { width, height } = canvas,
        { data } = canvas.getContext("2d")!.getImageData(0, 0, width, height);
      let left = width,
        right = -1,
        top = height,
        bottom = -1;
      for (let i = 3, p = 0; i < data.length; i += 4, p++)
        if (data[i] > seen) {
          const x = p % width,
            y = (p / width) | 0;
          if (x < left) left = x;
          if (x > right) right = x;
          if (y < top) top = y;
          if (y > bottom) bottom = y;
        }
      if (right < 0) return;
      const now = w.__stageInk;
      // In its own stage the camera is on its way to a scene at first.
      if (phase !== "open" && t < 350) return;
      /** The longest run of ink on an edge, from pixel `from` in steps. */
      const run = (from: number, step: number, length: number) => {
        let most = 0,
          now = 0;
        for (let n = 0; n < length; n++) {
          now = data[(from + n * step) * 4 + 3] > seen ? now + 1 : 0;
          most = Math.max(most, now);
        }
        return most / length;
      };
      for (const [edge, from, step, length] of [
        ["left", 0, width, height],
        ["right", width - 1, width, height],
        ["top", 0, 1, width],
        ["bottom", (height - 1) * width, 1, width],
      ] as const)
        now.cut[edge] = Math.max(now.cut[edge], run(from, step, length));
      if (t < 350) return;
      const box = canvas.getBoundingClientRect(),
        px = box.width / width,
        light = live.querySelector(".stage-light")!,
        unit =
          live.offsetWidth /
          Number(light.getAttribute("viewBox")!.split(" ")[2]);
      grow(now.ink, {
        left: box.left + left * px,
        right: box.left + (right + 1) * px,
        top: box.top + top * px,
        bottom: box.top + (bottom + 1) * px,
      });
      grow(
        now.ink,
        light.querySelector(".stage-light-outer")!.getBoundingClientRect(),
      );
      now.free = freeRoom(live.closest<HTMLElement>(".fit-stage")!);
      now.unit = [Math.min(now.unit[0], unit), Math.max(now.unit[1], unit)];
      now.wide = phase === "open";
      now.frames++;
    };
    watch();
  }, SEEN);

/** What was seen since it was last read. */
export const readInk = (page: Page): Promise<StageInk> =>
  page.evaluate(() => {
    const w = window as any,
      was = w.__stageInk;
    w.__stageInk = w.__freshInk();
    return was;
  });
/** The edges where more than `share` of the edge had ink in one piece. */
export const cutEdges = ({ cut }: StageInk, share = 0) =>
  Object.entries(cut).flatMap(([edge, most]) => (most > share ? [edge] : []));
