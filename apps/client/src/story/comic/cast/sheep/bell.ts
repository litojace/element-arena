/** The bell it wears on a cord, at the foot of its neck. Its joint: where
 *  the cord holds it. */
import { form, line, oval } from "./brush";
import { lock } from "./fleece";
import type { SheepLook } from "./look";

/** (One end goes up behind its chin, the other into its wool.) */
const CORD = "M-10.5 -7.6C-7 -1.4 3 1.4 8.6 -7.6";

export const bell = (k: SheepLook, width: number) =>
  // (Wider than a line: the cord's own edge keeps these widths.)
  line(CORD, k.ink, 4.6) +
  line(CORD, "#c9564c", 2.3) +
  line("M-6 -3.4C-2 -.6 3 -1 7 -4.2", "#f09a86", 0.9, 'opacity=".8"') +
  lock(-10.6, -7.8, 4, -12, k) +
  oval(-10.6, -7.8, 4.1, 4.1, k.wool.under, 'opacity=".13"') +
  form(
    "bell",
    "M-1.7 0C-1.7 -1.7 1.7 -1.7 1.7 0C4 .8 4.2 3.6 4.5 6.4C4.7 7.4 5.3 7.6 5.3 8.4C5.3 9.3 -5.3 9.3 -5.3 8.4C-5.3 7.6 -4.7 7.4 -4.5 6.4C-4.2 3.6 -4 .8 -1.7 0Z",
    "url(#brass)",
    line("M-4.8 6.9Q0 8 4.8 6.9", "#8a5518", 0.9, 'opacity=".7"') +
      line("M-2.5 2.2Q-3.1 4 -3.2 5.6", "#fffbe0", 1.2, 'opacity=".9"'),
    k.ink,
    width * 0.9,
  ) +
  oval(
    0,
    9.9,
    1.5,
    1.3,
    "#8a5518",
    `stroke="${k.ink}" stroke-width="${width * 0.7}"`,
  );
