/// <reference lib="webworker" />
import "./worker-canvas";
import { paintJob, paintJobKey, paintJobSize, type PaintJob } from "./jobs";
import type { PaintReply, PaintRequest } from "./protocol";

/**
 * The court-paint worker (docs/match-preload.md, "The court is painted off
 * the frame"): paints one job at a time on an OffscreenCanvas and hands the
 * picture back as an ImageBitmap (moved, not copied).
 */
const post = (reply: PaintReply, transfer: Transferable[] = []) =>
  (self as unknown as DedicatedWorkerGlobalScope).postMessage(reply, transfer);

self.onmessage = (event: MessageEvent<PaintRequest>) => {
  const { id, job } = event.data;
  try {
    const bitmap = paint(job);
    post({ id, bitmap }, [bitmap]);
  } catch (error) {
    post({
      id,
      error: `${paintJobKey(job)}: ${error instanceof Error ? error.message : String(error)}`,
    });
  }
};

// Running: the page stops waiting for this worker to start.
post({ started: true });

function paint(job: PaintJob) {
  const { width, height } = paintJobSize(job);
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2D context on an OffscreenCanvas");
  paintJob(ctx as unknown as CanvasRenderingContext2D, job);
  return canvas.transferToImageBitmap();
}
