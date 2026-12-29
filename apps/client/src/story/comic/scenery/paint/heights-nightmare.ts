/**
 * Nightmares (chapter 4). Asleep, Snoozaku holds them in: a curl of dark
 * smoke seeps out of it (from panel 9), and the comic makes it drift out and
 * back. Let out in the morning, they are small.
 */
import { blob, css, fbm, mix, type Ctx, type RGB } from "./brush";
import { HEIGHTS } from "./heights-light";

export const WISP_BOX = { w: 200, h: 260 } as const;

export function nightmareWisp(c: Ctx) {
  // Up an S from a thread at its foot to a rolled head, in soft round puffs.
  const puffs = 46;
  for (let pass = 0; pass < 2; pass++)
    for (let i = 0; i < puffs; i++) {
      const t = i / (puffs - 1);
      const curl = Math.max(0, t - 0.62) / 0.38;
      const a = curl * Math.PI * 1.7;
      const x =
        100 + Math.sin(t * Math.PI * 1.7) * 34 - Math.sin(a) * 26 * curl;
      const y = 246 - Math.min(t, 0.8) * 236 + (1 - Math.cos(a)) * 16 * curl;
      const r =
        (5 + 25 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62)) *
        (1 - curl * 0.42);
      const n = fbm(t * 9, 3, 811, 2) - 0.5;
      // First a paler edge all round, so it shows on a dark sky; then it.
      const col = pass
        ? mix(HEIGHTS.plumDeep, HEIGHTS.rockDeep, 0.55 + n)
        : HEIGHTS.crystal;
      const rr = (pass ? r : r + 5) * (1 + n * 0.3);
      const g = c.createRadialGradient(x, y, 0, x, y, rr);
      // Thin as smoke at its foot, and at its very head.
      const thin = Math.min(1, t * 2.2) * (1 - curl * 0.35);
      const a0 = (pass ? 0.28 : 0.07) * thin;
      g.addColorStop(0, css(col, a0));
      g.addColorStop(0.45, css(col, a0 * 0.62));
      g.addColorStop(1, css(col, 0));
      c.fillStyle = g;
      c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
}

export const SMALL_BOX = { w: 90, h: 84 } as const;
/**
 * The same smoke, let out (the morning after): no more than a round puff
 * with a wisp of a tail, looking round it with two shy eyes.
 */
export function smallNightmare(c: Ctx) {
  const body = (grow: number, col: RGB, a: number) => {
    // A tail curling up off its back, thick to thin, then the puff.
    const puffs = [
      ...Array.from({ length: 12 }, (_, i) => {
        const t = i / 11,
          turn = t * 2.6;
        return [
          62 + Math.sin(turn) * 13,
          46 - t * 26 - Math.cos(turn) * 3,
          9 - t * 6,
        ];
      }),
      [42, 52, 25],
      [28, 60, 15],
      [56, 61, 16],
      [42, 66, 17],
    ];
    for (const [x, y, r] of puffs) {
      const R = r + grow;
      const g = c.createRadialGradient(x, y, R * 0.55, x, y, R);
      g.addColorStop(0, css(col, a));
      g.addColorStop(1, css(col, 0));
      c.fillStyle = g;
      c.fillRect(x - R, y - R, R * 2, R * 2);
    }
  };
  // First a paler edge all round, so it shows on a dark sky; then it.
  body(5, HEIGHTS.crystal, 0.32);
  body(0, mix(HEIGHTS.plumDeep, HEIGHTS.rockDeep, 0.5), 0.92);
  blob(c, 32, 40, 12, 7, HEIGHTS.crystal, 0.35);
  for (const x of [34, 51]) {
    c.beginPath();
    c.ellipse(x, 54, 5, 6.4, 0, 0, Math.PI * 2);
    c.fillStyle = css(HEIGHTS.cream);
    c.fill();
    c.beginPath();
    c.ellipse(x + 1.2, 55.4, 2.5, 3.6, 0, 0, Math.PI * 2);
    c.fillStyle = css(HEIGHTS.rockDeep);
    c.fill();
  }
}
