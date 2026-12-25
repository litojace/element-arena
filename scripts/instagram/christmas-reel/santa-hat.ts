/**
 * A Santa hat for the holiday pictures (not a Shop item: drawn only into the
 * Christmas post). Built with the head-fit kit (skins/head-fit.ts): its
 * opening is the champion's own head at the brim line in that view, its
 * crown covers the skull, and the white fur band rings the head above the
 * brow. The red tip flops to one side and ends in a pompom.
 * (First drawn on claude/instagram-christmas; its tip is redrawn here.)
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
  const k = {
    id,
    side: dir === "left" ? -1 : dir === "right" ? 1 : 0,
    back: dir === "up",
  } as const;
  const hat = hatOn(k as never, { depth: 7, rise: 33, taper: 0.42, round: 8 });
  const [tl, tr] = hat.edges(hat.rise - 7);
  const span = tr - tl;
  // The floppy tip folds over the crown and hangs against its side: its
  // inner edge lies on the crown, so nothing shows between the two.
  const tipX = hat.x + flop * span * 0.74,
    tipY = hat.top + 25;
  const from = hat.x - flop * span * 0.4,
    to = hat.x + flop * span * 0.16;
  const over = `C${from + flop * 2} ${hat.top - 16} ${tipX - flop * 4} ${hat.top - 17} ${tipX + flop * 3} ${tipY}`;
  const under = `C${tipX - flop * 9} ${tipY - 8} ${to + flop * 9} ${hat.top + 7} ${to} ${hat.top + 9}`;
  const tip = `M${from} ${hat.top + 11}${over}L${tipX - flop * 4} ${tipY + 1}${under}`;
  const fold = `M${tipX - flop * 4} ${tipY + 1}${under}`;
  const band = hat.band(-2.5, 4.5);
  return (
    `<g class="santa-hat">` +
    `<path d="${hat.crown}" fill="${RED}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>` +
    // The fold's shade on the crown, then the tip: open where it grows out
    // of the crown, so no line parts them.
    `<path d="${fold}" fill="none" stroke="${RED_D}" stroke-width="5" stroke-linecap="round" opacity=".75"/>` +
    `<path d="${tip}" fill="${RED}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>` +
    `<path d="M${from + flop * 5} ${hat.top + 3}C${from + flop * 9} ${hat.top - 8} ${hat.x + flop * 6} ${hat.top - 10} ${hat.x + flop * span * 0.3} ${hat.top - 6}" fill="none" stroke="#f0646a" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>` +
    `<path d="${band}" fill="${FUR}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>` +
    `<path d="${hat.ring(1)}" fill="none" stroke="${FUR_D}" stroke-width="1.2" stroke-linecap="round"/>` +
    `<circle cx="${tipX}" cy="${tipY + 1}" r="5.2" fill="${FUR}" stroke="${INK}" stroke-width="1.6"/>` +
    `<circle cx="${tipX - 1.6}" cy="${tipY - 0.6}" r="1.6" fill="#fff"/>` +
    `</g>`
  );
}
