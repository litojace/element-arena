/**
 * The two previews' screens, landscape. Each is filmed at the device's own
 * size in points (its UI as players see it) and at a pixel ratio that
 * lands on App Store Connect's accepted preview size for that display
 * (developer.apple.com, "App preview specifications", read 18 Dec 2026):
 *
 * - iPhone with Dynamic Island: 1920 x 886. Filmed at 960 x 443 points at
 *   2x, exactly 1920 x 886 with no scaling: an iPhone Pro Max held sideways
 *   (956 x 440 points, the same 2.17:1 within 0.3 %) with its insets.
 * - iPad 13": 1600 x 1200. Filmed as an iPad Pro 13" (1376 x 1032 points,
 *   its web view a Mac with touch, as scripts/app-store/scenes.ts), at the
 *   pixel ratio 1600 / 1376, so it is framed for 4:3, never letterboxed.
 */
/** Where the previews' footage, pictures and videos go (not committed). */
export const OUT = process.env.OUT ?? "app-preview";

export type PreviewDevice = {
  name: "iphone" | "ipad";
  viewport: { width: number; height: number };
  scale: number;
  ipad: boolean;
  inset: { left: number; right: number; bottom: number; top: number };
  /** App Store Connect's accepted landscape size. */
  out: { width: number; height: number };
};

export const PREVIEW_DEVICES: readonly PreviewDevice[] = [
  {
    name: "iphone",
    viewport: { width: 960, height: 443 },
    scale: 2,
    ipad: false,
    inset: { left: 62, right: 62, bottom: 21, top: 0 },
    out: { width: 1920, height: 886 },
  },
  {
    name: "ipad",
    viewport: { width: 1376, height: 1032 },
    scale: 1600 / 1376,
    ipad: true,
    inset: { left: 0, right: 0, bottom: 20, top: 0 },
    out: { width: 1600, height: 1200 },
  },
];
