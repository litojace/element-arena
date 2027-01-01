/** How long a knocked-out champion takes to fall over (s). */
export const FAINTS = 0.45;
/** How far over it is (0–1) `t` seconds after it was knocked out. */
export const fainting = (t: number) => Math.min(1, t / FAINTS);
/** How much of its hover a floating one has left then: it drops as things
 *  fall, slowly first, and is on the ground as it lies. */
export const stillAloft = (t: number) => 1 - fainting(t) ** 2;
