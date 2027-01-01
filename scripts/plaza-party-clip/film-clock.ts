/** The film's frames a second, and when a frame is (ms): whole, as both the
 * pages' clocks and the server's count, so they never drift apart. */
export const FPS = 30;
export const frameAt = (frame: number) => Math.round((frame * 1000) / FPS);
