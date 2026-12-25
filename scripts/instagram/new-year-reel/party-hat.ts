/**
 * A paper party hat for the New Year film (not a Shop item: drawn only into
 * this post). A cone built with the head-fit kit (skins/head-fit.ts,
 * coneOn): its rim is the champion's own head where it sits, in each view,
 * and its point stands over the skull, with a pompom on top.
 */
import { coneOn } from "../../../apps/client/src/skins/head-fit";
import type { CharacterId } from "../../../packages/shared/src/index";
import type { Facing } from "../../../apps/client/src/animation/controller";

const INK = "#3a2a24";
export const PAPERS = {
  gold: ["#ffcf4a", "#e8a722", "#fff3c4"],
  blue: ["#4aa3ff", "#2f74c8", "#d9f0ff"],
  pink: ["#ff7fb3", "#d94f8c", "#ffe1ee"],
} as const;

export function partyHat(
  id: CharacterId,
  dir: Facing,
  paper: keyof typeof PAPERS,
): string {
  const k = {
    id,
    side: dir === "left" ? -1 : dir === "right" ? 1 : 0,
    back: dir === "up",
  } as const;
  const cone = coneOn(k as never, { depth: 6, lift: 34, brim: 1, fit: 1 });
  const [fill, shade, stripe] = PAPERS[paper];
  // Stripes wound round the cone, and dots between them.
  const stripes = [0.28, 0.52, 0.76]
    .map(
      (v) =>
        `<path d="${cone.ring(v, -1, 1)}" fill="none" stroke="${stripe}" stroke-width="${2.6 + 2 * v}" stroke-linecap="round"/>`,
    )
    .join("");
  const [px, py] = cone.on(0, 0);
  return (
    `<g class="party-hat">` +
    `<path d="${cone.outline}" fill="${fill}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>` +
    // Its far side in shade, for roundness.
    `<path d="M${px} ${py}L${cone.on(1, 0.2).join(" ")}L${cone.on(1, 1).join(" ")}Z" fill="${shade}" opacity=".35"/>` +
    stripes +
    `<path d="${cone.ring(1, -1, 1)}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>` +
    // A pompom of paper fringe on the point.
    `<circle cx="${px}" cy="${py - 3}" r="6" fill="${stripe}" stroke="${INK}" stroke-width="1.5"/>` +
    `<circle cx="${px - 2}" cy="${py - 5}" r="2" fill="#fff"/>` +
    `</g>`
  );
}
