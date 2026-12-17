import type { PaintJob } from "./jobs";

/** The page asks the court-paint worker for one picture. */
export interface PaintRequest {
  id: number;
  job: PaintJob;
}
/** The worker's answer: the picture, or what failed; or that it has started. */
export type PaintReply =
  | { id: number; bitmap: ImageBitmap; error?: undefined; started?: undefined }
  | { id: number; error: string; bitmap?: undefined; started?: undefined }
  | { started: true; id?: undefined; bitmap?: undefined; error?: undefined };
