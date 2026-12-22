/**
 * A wisp of nightmare (chapter 4, from panel 9): a curl of dark smoke that
 * seeps out of Snoozaku in its sleep. A picture of its own; the comic makes
 * it drift out and back.
 */
import { css, fbm, mix, type Ctx } from "./brush";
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
