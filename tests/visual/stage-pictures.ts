import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Page } from "@playwright/test";

/**
 * What the menus' stages (shop-preview.ts) draw at set moments, kept in the
 * page: the same worn pieces photographed twice, with something done in
 * between, can then be compared pixel by pixel. Time and chance are the
 * test's while it photographs, so two rounds differ only if the drawing does.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

/** The stages: the wardrobe's, a fighter's page's and the Lobby's. */
export type Stage = "shop" | "selection" | "lobby";
export type Slot = "entrance" | "victory" | "aura";
export interface Worn {
  slot: Slot;
  id: string;
}
/** A piece on a stage, `ms` after it began, against the first time. */
export interface Moment {
  stage: Stage;
  piece: string;
  ms: number;
  /** Pixels drawn on at all. */
  ink: number;
  /** What the stage threw instead of drawing: a player's stands still. */
  threw?: string;
  /** Pixels that differ from the first round's, and the most by which one
   *  does (0–255). */
  changed: number;
  largest: number;
}

/** Holds the page's frames, clock and chance once asked. Before it opens. */
export async function holdStages(page: Page) {
  await page.addInitScript(() => {
    const w = window as any,
      raf = window.requestAnimationFrame.bind(window),
      cancel = window.cancelAnimationFrame.bind(window),
      now = performance.now.bind(performance),
      random = Math.random,
      /** Held frames, by their number: under 0, as the browser's never are. */
      waiting = new Map<number, FrameRequestCallback>();
    let held = false,
      at = 0,
      seed = 1,
      steps = 1,
      last = 0;
    window.requestAnimationFrame = (run) => {
      if (!held) return raf(run);
      waiting.set(--last, run);
      return last;
    };
    window.cancelAnimationFrame = (id) => {
      if (!waiting.delete(id)) cancel(id);
    };
    performance.now = () => (held ? at : now());
    w.__stages = {
      kept: new Map<string, ImageData[]>(),
      async hold() {
        held = true;
        at = now();
        // What waits for the browser's next frame runs there once more, and
        // from then on asks here.
        for (let i = 0; i < 2; i++) await new Promise((next) => raf(next));
        // A whole number: every step is then as long to the last digit.
        at = Math.ceil(now());
        Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      },
      /** The last frame asked for so far, and calling off every later one. */
      mark: () => last,
      callOff(mark: number) {
        for (const id of [...waiting.keys()]) if (id < mark) waiting.delete(id);
      },
      /** The same chances again from here. */
      reseed: () => (steps = seed = 1),
      step(ms: number) {
        at += ms;
        steps++;
        for (const [id, run] of [...waiting]) {
          // (One of them may have been called off by one before it.)
          if (!waiting.delete(id)) continue;
          // Each its own chances, whoever else draws in this step.
          seed = steps;
          run(at);
        }
      },
      release() {
        held = false;
        Math.random = random;
        for (const run of waiting.values()) raf(run);
        waiting.clear();
      },
    };
  });
}

/**
 * Photograph every piece of `worn` on `stage` at each of `moments` (ms). The
 * first round's pictures are kept; each later one is compared with them.
 */
export const photograph = (
  page: Page,
  stage: Stage,
  worn: readonly Worn[],
  moments: readonly number[],
): Promise<Moment[]> =>
  page.evaluate(
    async ({ stage, worn, moments, url }) => {
      const { mountShopPreview } = await import(url);
      const { kept, hold, mark, callOff, reseed, step, release } = (
        window as any
      ).__stages;
      const FRAME = 50,
        SETTLED = 1000;
      // The Lobby's own fighter rests meanwhile: it takes chances too.
      const lobby = (window as any).__lobbyPreview;
      lobby.suspend(true);
      const panel = document.createElement("div");
      panel.style.cssText =
        "position:fixed;inset:0;z-index:99999;background:#223";
      const host = document.createElement("div");
      host.className = "shop-live-stage fighter-rig-stage";
      host.style.cssText =
        "position:absolute;left:60px;top:20px;width:320px;height:333px";
      Object.assign(host.dataset, {
        previewChampion: "voltkit",
        previewItem: "",
        previewSkin: "",
        previewStage: "1",
        previewLook: "%7B%7D",
        previewAction: "idle",
      });
      panel.append(host);
      document.body.append(panel);
      const until = async (what: string, done: () => boolean) => {
        const end = Date.now() + 30_000;
        while (!done()) {
          if (Date.now() > end)
            throw new Error(`stage "${stage}": ${what} never came`);
          await new Promise((next) => setTimeout(next, 5));
          // Frames that take no time: the rig stands as it was made.
          step(0);
        }
      };
      /** How two pictures of the same moment differ. */
      const difference = (p: ImageData[], q: ImageData[]) => {
        let changed = 0,
          largest = 0;
        for (let n = 0; p !== q && n < Math.max(p.length, q.length); n++) {
          const a = p[n]?.data ?? [],
            b = q[n]?.data ?? [];
          for (let i = 0; i < Math.max(a.length, b.length); i += 4) {
            let most = 0;
            for (let c = i; c < i + 4; c++)
              most = Math.max(most, Math.abs((a[c] ?? 0) - (b[c] ?? 0)));
            if (most) changed++;
            largest = Math.max(largest, most);
          }
        }
        return { changed, largest };
      };
      const taken: Moment[] = [];
      let preview: ReturnType<typeof mountShopPreview> | undefined;
      let before = 0;
      /** A stage whose fighter is drawn as finely as it will be. */
      const mount = async () => {
        before = mark();
        preview = mountShopPreview(panel, stage);
        await until("the first frame", () => !host.ariaBusy);
        // Its parts are painted again for its size, and then no more.
        const settled = Date.now() + SETTLED;
        await until("its finest drawing", () => Date.now() > settled);
      };
      /** Take the stage down: Phaser does on its next frame, in which one
       *  that threw may throw once more. */
      const close = () => {
        try {
          preview?.();
          step(0);
        } catch {
          // Told already, with the piece it drew.
        }
        callOff(before);
        host.querySelectorAll("canvas").forEach((canvas) => canvas.remove());
        preview = undefined;
      };
      await hold();
      try {
        for (const { slot, id } of worn) {
          host.dataset.previewLook = encodeURIComponent(
            JSON.stringify({ [slot]: id }),
          );
          // The Lobby plays a move when asked; the others loop their action.
          const loops = stage !== "lobby" && slot !== "aura";
          host.dataset.previewAction = loops ? slot : "idle";
          try {
            if (!preview) await mount();
            reseed();
            preview!.update(panel, stage);
            // Busy from a look's choice until its first frame is drawn.
            await until(`${id}'s first frame`, () => !host.ariaBusy);
            reseed();
            preview!.replay();
            // A replay's first frame is its time zero, however late it comes
            // (shop-preview.ts), and forgets any move: count and ask after it.
            step(0);
            if (
              stage === "lobby" &&
              slot !== "aura" &&
              !preview!.play(slot === "entrance" ? "wave" : "victory", 3000)
            )
              throw new Error(`stage "lobby": ${id} was refused`);
            let ms = 0;
            for (const moment of moments) {
              for (; ms < moment; ms += FRAME) step(FRAME);
              const at = Number(host.dataset.animationTime);
              if (at !== ms)
                throw new Error(
                  `stage "${stage}", ${id}: at ${at}, not ${ms} ms`,
                );
              // The fighter's canvas, and the scene's own if it has one.
              const pictures = [...panel.querySelectorAll("canvas")]
                .filter((c) => c.width && c.height)
                .map((c) =>
                  c.getContext("2d")!.getImageData(0, 0, c.width, c.height),
                );
              const key = [stage, id, moment].join(" ");
              if (!kept.has(key)) kept.set(key, pictures);
              let ink = 0;
              for (const { data } of pictures)
                for (let i = 3; i < data.length; i += 4) if (data[i]) ink++;
              taken.push({
                stage,
                piece: id,
                ms: moment,
                ink,
                ...difference(kept.get(key), pictures),
              });
            }
          } catch (error) {
            for (const ms of moments)
              if (!taken.some((m) => m.piece === id && m.ms === ms))
                taken.push({
                  stage,
                  piece: id,
                  ms,
                  ink: 0,
                  threw: `${error}`,
                  changed: 0,
                  largest: 0,
                });
            // It draws no more: a new stage for the next piece.
            close();
          }
        }
      } finally {
        close();
        release();
        panel.remove();
        lobby.suspend(false);
      }
      return taken;
    },
    {
      stage,
      worn: [...worn],
      moments: [...moments],
      url: `/@fs${ROOT}/apps/client/src/shop-preview.ts`,
    },
  );
