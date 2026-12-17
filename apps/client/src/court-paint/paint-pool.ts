import { paintJob, paintJobKey, paintJobSize, type PaintJob } from "./jobs";
import type { PaintReply, PaintRequest } from "./protocol";

/** A finished picture: from the worker, or painted on the page. */
export type PaintedPicture = ImageBitmap | HTMLCanvasElement;

/**
 * How long a worker may take over one picture before the page paints it
 * itself (a worker that never started, a phone that stopped it).
 */
export const WORKER_PAINT_TIMEOUT_MS = 20_000;
/**
 * How long a new worker may take to start (fetch and run its script) before
 * the page paints instead: a WebView that never runs it must not hold the
 * loading screen for a whole WORKER_PAINT_TIMEOUT_MS per picture.
 */
export const WORKER_START_TIMEOUT_MS = 8_000;
/** A worker with nothing to do for this long is stopped (its memory back). */
export const WORKER_IDLE_MS = 30_000;

interface Waiting {
  job: PaintJob;
  resolve: (picture: PaintedPicture) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
  worker: Worker;
}

/**
 * Paints a match's ground off the frame (docs/match-preload.md, "The court
 * is painted off the frame"). Each picture is painted in a worker on an
 * OffscreenCanvas; where there is none (an older WebView), or a worker
 * fails or takes too long, the page paints it with the same painters, each
 * picture in a task of its own so frames still come between them.
 */
class PaintPool {
  private workers: Worker[] = [];
  private next = 0;
  private serial = 0;
  private waiting = new Map<number, Waiting>();
  private idleTimer?: ReturnType<typeof setTimeout>;
  /** Off once a worker can't start here: the page paints from then on. */
  private workersWork = workersAvailable();

  paint(job: PaintJob): Promise<PaintedPicture> {
    const worker = this.workersWork ? this.worker() : undefined;
    if (!worker) return paintOnPage(job);
    clearTimeout(this.idleTimer);
    return new Promise<PaintedPicture>((resolve, reject) => {
      const id = ++this.serial;
      const timer = setTimeout(
        () =>
          this.fallBack(id, `timed out after ${WORKER_PAINT_TIMEOUT_MS} ms`),
        WORKER_PAINT_TIMEOUT_MS,
      );
      this.waiting.set(id, { job, resolve, reject, timer, worker });
      worker.postMessage({ id, job } satisfies PaintRequest);
    });
  }

  /** One worker per two spare cores, at most two, made when first needed. */
  private worker() {
    const want = Math.min(
      2,
      Math.max(1, Math.floor(((navigator.hardwareConcurrency || 2) - 1) / 2)),
    );
    if (this.workers.length < want) {
      try {
        const worker = new Worker(
          new URL("./paint.worker.ts", import.meta.url),
          { type: "module", name: "court-paint" },
        );
        const start = setTimeout(
          () =>
            this.broken(
              worker,
              `not started after ${WORKER_START_TIMEOUT_MS} ms`,
            ),
          WORKER_START_TIMEOUT_MS,
        );
        worker.onmessage = (event: MessageEvent<PaintReply>) => {
          const reply = event.data;
          if (reply.started) clearTimeout(start);
          else this.answer(reply);
        };
        worker.onerror = (event) => {
          clearTimeout(start);
          this.broken(worker, event.message);
        };
        this.workers.push(worker);
      } catch (error) {
        this.workersWork = false;
        console.warn("court-paint: no worker, painting on the page", error);
        return this.workers[0];
      }
    }
    return this.workers[this.next++ % this.workers.length];
  }

  private answer(reply: Exclude<PaintReply, { started: true }>) {
    const waiting = this.waiting.get(reply.id);
    if (!waiting) {
      reply.bitmap?.close();
      return;
    }
    if (reply.error !== undefined) {
      this.fallBack(reply.id, reply.error);
      return;
    }
    clearTimeout(waiting.timer);
    this.waiting.delete(reply.id);
    waiting.resolve(reply.bitmap);
    this.idleSoon();
  }

  /** A worker failed as a whole (it couldn't load, or threw outside a job). */
  private broken(worker: Worker, message: string) {
    console.warn(
      `court-paint: worker failed (${message}), painting on the page`,
    );
    this.workersWork = false;
    worker.terminate();
    this.workers = this.workers.filter((w) => w !== worker);
    for (const [id, w] of this.waiting)
      if (w.worker === worker) this.fallBack(id, "its worker failed");
  }

  /** This one picture is painted on the page after all. */
  private fallBack(id: number, why: string) {
    const waiting = this.waiting.get(id);
    if (!waiting) return;
    clearTimeout(waiting.timer);
    this.waiting.delete(id);
    console.warn(
      `court-paint: ${paintJobKey(waiting.job)} painted on the page (${why})`,
    );
    paintOnPage(waiting.job).then(waiting.resolve, waiting.reject);
    this.idleSoon();
  }

  private idleSoon() {
    if (this.waiting.size) return;
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => {
      if (this.waiting.size) return;
      for (const worker of this.workers) worker.terminate();
      this.workers = [];
    }, WORKER_IDLE_MS);
  }
}

/** Workers that can paint: module workers and a 2D OffscreenCanvas. */
function workersAvailable() {
  try {
    return (
      typeof Worker === "function" &&
      typeof OffscreenCanvas === "function" &&
      typeof OffscreenCanvas.prototype.transferToImageBitmap === "function" &&
      !!new OffscreenCanvas(1, 1).getContext("2d")
    );
  } catch {
    return false;
  }
}

/** The page paints one picture, in a task of its own. */
function paintOnPage(job: PaintJob) {
  return new Promise<PaintedPicture>((resolve, reject) =>
    setTimeout(() => {
      try {
        const { width, height } = paintJobSize(job);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        paintJob(canvas.getContext("2d")!, job);
        resolve(canvas);
      } catch (error) {
        reject(
          new Error(
            `court-paint: ${paintJobKey(job)} failed on the page: ${error instanceof Error ? error.message : String(error)}`,
          ),
        );
      }
    }, 0),
  );
}

/** The one pool every battle scene shares. */
export const paintPool = new PaintPool();
