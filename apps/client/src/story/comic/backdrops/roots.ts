/**
 * The Roots, under the Raid Coliseum (the finale; painted by
 * scenery/paint/roots.ts): the hall round the Spire's foot, dark but for
 * one light on its floor, which a panel turns down and up
 * (ComicPanel.lamp), and the shadows that light throws. One picture, three
 * shots:
 *
 * - `root-cavern`: its middle, the light, the cast round it;
 * - `root-west`: the tunnel's mouth and the Long Root coming down;
 * - `root-east`: the Nest and the Old Garden.
 *
 * And the tunnel that leads there (scenery/paint/roots-tunnel.ts), by the
 * light the hunt carries: `root-tunnel`, the two old Echoes on their moss.
 */
import type { Backdrop } from "./backdrop";

const hall = (across: number): Backdrop => ({
  layers: {
    mid: [
      { picture: "roots-hall", across },
      { picture: "roots-shade", across, lamplit: true },
    ],
  },
  ground: "painted",
  lamp: { x: 50, bottom: 29 },
});

export const ROOTS_BACKDROPS = {
  "root-cavern": hall(50),
  "root-west": hall(22),
  "root-east": hall(78),
  "root-tunnel": {
    layers: {
      mid: [
        { picture: "roots-tunnel", across: 56 },
        { picture: "roots-tunnel-shade", across: 56, lamplit: true },
      ],
    },
    ground: "painted",
    // Cindrake's flame.
    lamp: { x: 50, bottom: 29, carried: true },
  },
} satisfies Record<string, Backdrop>;
