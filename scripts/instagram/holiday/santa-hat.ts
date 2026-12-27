/**
 * A Santa hat for the holiday pictures (not a Shop item: drawn only into the
 * Christmas post). Built with the head-fit kit (skins/head-fit.ts): its
 * opening is the champion's own head at the brim line in that view, its
 * crown covers the skull, and the white fur band rings the head above the
 * brow. The red tip flops to one side and ends in a pompom.
 */
import { hatOn } from "../../../apps/client/src/skins/head-fit";
import type { CharacterId } from "../../../packages/shared/src/characters";
import type { Facing } from "../../../apps/client/src/animation/controller";

const INK = "#3a2a24";
const RED = "#d8323a",
  RED_D = "#a3202a",
  FUR = "#fbf6ee",
  FUR_D = "#d9d2c8";

/** The hat's SVG in the creature's own picture units (CREATURE_VIEWBOX). */
export function santaHat(id: CharacterId, dir: Facing, flop = 1): string {
  return santaHatFit(id, dir, flop).svg;
}

/** The hat and the height of its brim (for what pokes out above it). */
export function santaHatFit(
  id: CharacterId,
  dir: Facing,
  flop = 1,
): { svg: string; brimY: number; shapes: string[] } {
  const k = {
    id,
    side: dir === "left" ? -1 : dir === "right" ? 1 : 0,
    back: dir === "up",
  } as const;
  const hat = hatOn(k as never, { depth: 7, rise: 33, taper: 0.42, round: 8 });
  const [tl, tr] = hat.edges(hat.rise - 7);
  const span = tr - tl;
  // The floppy tip: rising from the crown, over and down past one side.
  const tipX = hat.x + flop * span * 0.95,
    tipY = hat.top + 18;
  const a = hat.x - flop * span * 0.34,
    b = hat.x + flop * span * 0.3;
  const tip =
    `M${a} ${hat.top + 10}` +
    `C${a} ${hat.top - 14} ${tipX - flop * 2} ${hat.top - 18} ${tipX} ${tipY}` +
    `C${tipX - flop * 10} ${tipY - 10} ${b} ${hat.top - 2} ${b} ${hat.top + 12}Z`;
  const fold = `M${hat.x - flop * 4} ${hat.top - 2}C${hat.x + flop * 8} ${hat.top - 8} ${tipX - flop * 8} ${hat.top - 6} ${tipX - flop * 3} ${tipY - 4}`;
  const band = hat.band(-2.5, 4.5);
  const svg =
    `<g class="santa-hat">` +
    `<path d="${tip}" fill="${RED}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>` +
    `<path d="${hat.crown}" fill="${RED}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>` +
    // The crown's top flows into the tip: no line between them.
    `<path d="M${a + flop * 1.5} ${hat.top + 9}C${a} ${hat.top - 10} ${tipX - flop * 6} ${hat.top - 12} ${tipX - flop * 2} ${tipY - 2}L${b} ${hat.top + 10}Z" fill="${RED}"/>` +
    `<path d="${fold}" fill="none" stroke="${RED_D}" stroke-width="1.4" stroke-linecap="round"/>` +
    `<path d="${band}" fill="${FUR}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>` +
    `<path d="${hat.ring(1)}" fill="none" stroke="${FUR_D}" stroke-width="1.2" stroke-linecap="round"/>` +
    `<circle cx="${tipX}" cy="${tipY + 1}" r="5.2" fill="${FUR}" stroke="${INK}" stroke-width="1.6"/>` +
    `<circle cx="${tipX - 1.6}" cy="${tipY - 0.6}" r="1.6" fill="#fff"/>` +
    `</g>`;
  return { svg, brimY: hat.y, shapes: [hat.crown, tip, band] };
}
