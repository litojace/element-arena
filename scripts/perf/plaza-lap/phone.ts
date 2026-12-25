/** The owner's phone's screen (Chrome, Android). */
export const PHONE = {
  viewport: { width: 832, height: 384 },
  deviceScaleFactor: Number(process.env.DPR ?? 2.8125),
  isMobile: true,
  hasTouch: true,
  userAgent:
    "Mozilla/5.0 (Linux; Android 16; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36",
};
