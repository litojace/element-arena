/**
 * Each clock hand's turn from 12 o'clock (degrees) at a time: the dens'
 * clocks (kit.ts clock()) and the Lobby's ticking (index.ts setClocks).
 * Its own module, so the startup script imports this and not the whole
 * drawing kit, which only the dens' own scripts load (verify-pwa.mjs,
 * STARTUP_BUDGET).
 */
export function handAngles(now: Date) {
  const s = now.getSeconds(),
    m = now.getMinutes() + s / 60,
    h = (now.getHours() % 12) + m / 60;
  return { h: h * 30, m: m * 6, s: s * 6 };
}
