import type { PaintJob } from "./jobs";

/** The page asks the court-paint worker for one picture. */
export interface PaintRequest {
  id: number;
  job: PaintJob;
}
/** The worker's answer: the picture, or what failed. */
export type PaintReply =
  | { id: number; bitmap: ImageBitmap; error?: undefined }
  | { id: number; error: string; bitmap?: undefined };
