import { expect, type Page } from "@playwright/test";
import { HELD_S } from "../../apps/client/src/shop-stage/held-box";
import { COMING_IN } from "../../scripts/effect-spread/measure";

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
  /** The same without what shows for a moment alone (shop-stage/held-box.ts). */
  held: Box;
  /** For each of the canvas's edges: the most of it that had unbroken ink on
   *  it (a share of its length). Any at all is a cut, but for what a skin
   *  throws loose: confetti, a landing's sparks. */
  cut: Record<"left" | "right" | "top" | "bottom", number>;
  /** A unit of the fighter's art (px), its largest and its smallest. */
  unit: [number, number];
  frames: number;
  wide: boolean;
}

/** What shows at one moment of a scene: `t` ms in, by the scene's own clock. */
interface Shot {
  t: number;
  ink: Box;
}

/** The most of a scene one frame may pass over (ms). */
const STEP_MS = 50;
/** What a slow machine changes of a stage, and what the watch has instead. */
const PACE = [
  // It skips ahead, up to a quarter of a second a frame.
  ["frame-time", "FRAME_MS_MAX = 250", `FRAME_MS_MAX = ${STEP_MS}`],
  // It ends a scene that has taken twice its time.
  ["lobby/stage-aside", "SLOWEST = 2", "SLOWEST = 100"],
] as const;

/**
 * Has the stage play every scene whole, each moment of it drawn: in slow motion
 * where the machine is slow. Skipping ahead, what a scene holds could come and
 * go unseen by `watchInk`. Call it before the page opens.
 */
export async function drawEveryMoment(page: Page) {
  for (const [file, was, now] of PACE)
    await page.route(
      (url) => url.pathname.endsWith(`/src/${file}.ts`),
      async (route) => {
        const response = await route.fetch(),
          body = await response.text();
        expect(body, `${file}.ts`).toContain(was);
        await route.fulfill({ response, body: body.replace(was, now) });
      },
    );
}

/** Watches from here on, whichever scene plays; `readInk` tells and starts
 *  anew. A scene counts from where the game's own measure of it does
 *  (COMING_IN): the camera stands still by then, and what falls in from over
 *  the edge is there. */
export const watchInk = (page: Page) =>
  page.evaluate(
    ({ seen, comingIn }) => {
      const w = window as any,
        fresh = () => ({
          ink: { left: 1e9, right: -1e9, top: 1e9, bottom: -1e9 },
          shots: [] as Shot[],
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
      /** Notes what shows on the stage now, and the room and size it has. */
      const note = (
        live: HTMLElement,
        phase: string | undefined,
        ink: Box,
        t: number,
      ) => {
        const now = w.__stageInk,
          light = live.querySelector(".stage-light")!,
          unit =
            live.offsetWidth /
            Number(light.getAttribute("viewBox")!.split(" ")[2]);
        const shot = { ...ink };
        grow(
          shot,
          light.querySelector(".stage-light-outer")!.getBoundingClientRect(),
        );
        grow(now.ink, shot);
        // (Its clock went back: that was the end of the scene before it.)
        if (t < now.shots.at(-1)?.t) now.shots = [];
        now.shots.push({ t, ink: shot });
        now.free = freeRoom(live.closest<HTMLElement>(".fit-stage")!);
        now.unit = [Math.min(now.unit[0], unit), Math.max(now.unit[1], unit)];
        now.wide = phase === "open";
        now.frames++;
      };
      /** The box round the ink of a picture (its own pixels), and the longest
       *  run of ink on each of its edges. */
      const inkOf = (from: CanvasRenderingContext2D) => {
        const { width, height } = from.canvas,
          { data } = from.getImageData(0, 0, width, height);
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
        const run = (from: number, step: number, length: number) => {
          let most = 0,
            now = 0;
          for (let n = 0; n < length; n++) {
            now = data[(from + n * step) * 4 + 3] > seen ? now + 1 : 0;
            most = Math.max(most, now);
          }
          return most / length;
        };
        return {
          box: { left, right: right + 1, top, bottom: bottom + 1 },
          cut: {
            left: run(0, width, height),
            right: run(width - 1, width, height),
            top: run(0, 1, width),
            bottom: run((height - 1) * width, 1, width),
          },
        };
      };
      /** Where `box` of a picture is on the screen, the picture shown at `at`. */
      const onScreen = (box: Box, at: DOMRect, width: number): Box => {
        const px = at.width / width;
        return {
          left: at.left + box.left * px,
          right: at.left + box.right * px,
          top: at.top + box.top * px,
          bottom: at.top + box.bottom * px,
        };
      };
      const noteCut = (cut: Record<string, number>) => {
        for (const edge in cut)
          w.__stageInk.cut[edge] = Math.max(w.__stageInk.cut[edge], cut[edge]);
      };
      /** Low's still picture: its layers, painted once to be read. */
      const painted = new WeakSet<Element>();
      const noteStill = async (live: HTMLElement, phase?: string) => {
        const svg = live.querySelector<SVGSVGElement>(
          ".shop-preview-fallback:not([hidden]) > svg",
        );
        if (!svg || painted.has(svg) || live.getAnimations().length) return;
        const layers = [...svg.querySelectorAll("image")];
        // (They are made a moment after the markup.)
        if (!layers.length || layers.some((l) => !l.href.baseVal)) return;
        painted.add(svg);
        const at = svg.getBoundingClientRect(),
          canvas = document.createElement("canvas"),
          context = canvas.getContext("2d")!;
        canvas.width = Math.round(at.width);
        canvas.height = Math.round(at.height);
        for (const layer of layers) {
          const picture = new Image(),
            { left, top, width, height } = layer.getBoundingClientRect();
          picture.src = layer.href.baseVal;
          await picture.decode();
          context.drawImage(
            picture,
            left - at.left,
            top - at.top,
            width,
            height,
          );
        }
        const { box, cut } = inkOf(context);
        noteCut(cut);
        note(live, phase, onScreen(box, at, canvas.width), comingIn);
      };
      const watch = () => {
        requestAnimationFrame(watch);
        const live = document.querySelector<HTMLElement>(
            ".fit-room .shop-live-stage",
          ),
          canvas = live?.querySelector("canvas"),
          phase = live?.closest<HTMLElement>(".fit-room")!.dataset.wideStage,
          // Reduce motion holds one moment of the scene: its clock stands still.
          calm = document.documentElement.dataset.motion === "reduced",
          t = calm ? 1000 : Number(live?.dataset.animationTime);
        if (!live || phase === "closing") return;
        if (live.dataset.previewAction === "idle") return;
        if (live.classList.contains("is-still"))
          return void noteStill(live, phase);
        if (!canvas?.width || !(t < 3400)) return;
        if (t < comingIn) return;
        const { box, cut } = inkOf(canvas.getContext("2d")!);
        if (box.right <= 0) return;
        noteCut(cut);
        note(
          live,
          phase,
          onScreen(box, canvas.getBoundingClientRect(), canvas.width),
          t,
        );
      };
      watch();
    },
    { seen: SEEN, comingIn: COMING_IN * 1000 },
  );

/** How far `shots` go to a side for longer than `HELD_S` in all, as the game
 *  reckons it (sceneBoxOf): by the scene's own time, however few frames a slow
 *  machine draws. A shot stands for the time since the one before it, the first
 *  for the time since the scene came in. */
function heldTo(shots: readonly Shot[], side: keyof Box, out: 1 | -1) {
  const shown = shots.map(({ t, ink }, n) => ({
    to: ink[side] * out,
    ms: t - (shots[n - 1]?.t ?? COMING_IN * 1000),
  }));
  shown.sort((a, b) => b.to - a.to);
  let ms = 0;
  const held = shown.find((s) => (ms += s.ms) > HELD_S * 1000);
  return (held ?? shown.at(-1)!).to * out;
}
/** What was seen since it was last read. */
export async function readInk(page: Page): Promise<StageInk> {
  const { shots, ...seen } = await page.evaluate(() => {
    const w = window as any,
      was = w.__stageInk;
    w.__stageInk = w.__freshInk();
    return was;
  });
  const held = shots.length
    ? {
        left: heldTo(shots, "left", -1),
        right: heldTo(shots, "right", 1),
        top: heldTo(shots, "top", -1),
        bottom: heldTo(shots, "bottom", 1),
      }
    : seen.ink;
  return { ...seen, held };
}
/** The edges where more than `share` of the edge had ink in one piece. */
export const cutEdges = ({ cut }: StageInk, share = 0) =>
  Object.entries(cut).flatMap(([edge, most]) => (most > share ? [edge] : []));
