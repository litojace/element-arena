/**
 * The Keeper's lair: Snoozaku's nest on the Cloud Deck (world-art/
 * cloud-deck.ts paints it up close), its marble deck standing on the last
 * stone, wide steps up to a gap in its balustrade, and the great heap of
 * cushions under the gilded crescent.
 */
import { css, ink, type Ctx } from "../../../../comic/scenery/paint/brush";
import { form, lampLight } from "../../../../comic/scenery/paint/heights-form";
import { DUSK, HEIGHTS } from "../../../../comic/scenery/paint/heights-light";
import {
  balustrade,
  nestHeap,
} from "../../../../comic/scenery/paint/heights-nest-far";
import type { Stand } from "../stand";
import { HEIGHTS_SHAPES } from "./shapes";

/** Its steps: how many, how high each, how wide the flight is at the top. */
const STEPS = 5;
const RISE = 9;
const FLIGHT = 116;

export function nest(c: Ctx, s: Stand) {
  const w = HEIGHTS_SHAPES.nest.w * 0.92 * s.k;
  const k = w / 600; // the deck's own units (heights-nest-far.ts)
  const plinth = 12 * s.k;
  const deckY = s.y - plinth - 40 * k;
  nestHeap(c, s.x, deckY, k * 1.06, DUSK, 0);
  balustrade(c, s.x, deckY, w, k, DUSK, 0, (FLIGHT * s.k) / 2);
  const slab = (
    x: number,
    y: number,
    wide: number,
    h: number,
    col = HEIGHTS.marble,
  ) =>
    form(
      c,
      (p) => {
        p.beginPath();
        p.roundRect(x - wide / 2, y, wide, h, 2);
      },
      { x: x - wide / 2, y, w: wide, h },
      col,
      DUSK,
      { line: 1.8, grain: 0.35 },
    );
  slab(s.x, s.y - plinth, w * 1.05, plinth, HEIGHTS.marbleShade);
  // The flight, its top step first: each one wider and nearer.
  const top = deckY - 2 * k,
    drop = (s.y + 6 * s.k - top) / STEPS;
  for (let i = 0; i < STEPS; i++) {
    const wide = (FLIGHT + i * RISE) * s.k;
    slab(s.x, top + i * drop, wide, drop * 0.45);
    slab(s.x, top + (i + 0.45) * drop, wide, drop * 0.55, HEIGHTS.marbleShade);
  }
  // A lantern on a post each side of its foot.
  for (const side of [-1, 1]) {
    const x = s.x + side * (FLIGHT / 2 + STEPS * RISE * 0.5 + 9) * s.k,
      h = 46 * s.k;
    form(
      c,
      (p) => {
        p.beginPath();
        p.rect(x - 7 * s.k, s.y + 6 * s.k - h, 14 * s.k, h);
      },
      { x: x - 7 * s.k, y: s.y - h, w: 14 * s.k, h: h + 6 * s.k },
      HEIGHTS.marble,
      DUSK,
      { line: 1.8, grain: 0.3 },
    );
    const ly = s.y - h - 1 * s.k,
      r = 7.5 * s.k;
    c.beginPath();
    c.arc(x, ly, r, 0, Math.PI * 2);
    c.fillStyle = css(HEIGHTS.lampCore);
    c.fill();
    ink(c, 1.7, 0.8);
    lampLight(c, x, ly, r, DUSK);
  }
}
