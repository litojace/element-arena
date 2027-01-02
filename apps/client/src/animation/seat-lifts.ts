import type { SeatView } from "./champion-sits";

/**
 * What a costume holds or wears low, lifted while its champion sits
 * (champion-sits.ts): sitting brings the paws and the back nearer the ground,
 * and a ring of keys, a staff's end or a wing's tip would go into it. How it
 * looks standing doesn't change. What hangs on the body itself is marked in
 * its art instead (`liftedSeated`, skins/drape.ts). From behind the paws are
 * the other way round for who has them so (REAR_ARMS_MIRRORED).
 */
export type LiftedPart =
  "armL" | "armR" | "wings" | "body" | "scarf" | "backpiece";
/** Rig units a part comes up: in every view, or in those named. */
type Lift = number | Partial<Record<SeatView, number>>;
type Lifts = Partial<Record<LiftedPart, Lift>>;
/** How high `part` comes up in that view. */
export const liftIn = (
  lifts: Lifts | undefined,
  part: LiftedPart,
  view: SeatView,
) => {
  const lift = lifts?.[part] ?? 0;
  return typeof lift === "number" ? lift : (lift[view] ?? 0);
};
/** Those lifts, by costume. */
export const SEAT_LIFTS: Readonly<Record<string, Lifts>> = {
  // The ring at the end of its anchor's shaft.
  "tidefin-moontide": { armL: { front: 3, side: 2, back: 4 } },
  // The staff's lower end.
  "auralynx-hon-viet": { armR: 2 },
  // The lantern under its halberd.
  "auralynx-celestial-sage": { armL: { front: 3.5, side: 7, back: 3.5 } },
  // The torn tips of its lower wings.
  "lumoth-starweaver": { wings: { front: 6.5, side: 5, back: 6 } },
  // A full skirt's hem: a little higher on its feet.
  "lumoth-arirang": { body: 1.6 },
  // (And its fan, from the side.)
  "astrabun-arirang": { body: 1.6, armR: { side: 4.5 } },
  // Its armor's skirt and the shards behind it; its drum.
  "astrabun-full-moon": { body: { back: 2.2 }, backpiece: { side: 1.6 } },
  "astrabun-goldmend": { armR: { back: 2.5 } },
  // Its staff's lower end.
  "pangrove-evergrove": { armL: { front: 2.5, side: 1 }, armR: { back: 3.5 } },
  // What it has in its paw: berries, a basket, a watering can, a spade.
  "pangrove-sun-dynasty": { armL: { side: 1.5 } },
  "pangrove-alma-mexicana": { armL: { side: 3.5 } },
  "pangrove-goldmend": {
    armL: { side: 3 },
    backpiece: { front: 1.5, side: 1.5, back: 2 },
  },
  "wombolder-goldmend": { armL: { side: 3 } },
  // The ends of its bow.
  "pyranda-goldmend": { body: { back: 1.6 } },
  // The long point of its train.
  "glacelle-goldmend": { wings: 5 },
  // The spikes round the hem of its cloak.
  "glacelle-polaris": { wings: 5 },
  // Its plated wings' longest feathers.
  "mystowl-oracle": { wings: 2.5 },
  // What it wears across its back: the lower end, and its bow's.
  "halcyra-starfletch": { wings: 3, scarf: { back: 3.5 } },
  // The bow's lower end.
  "halcyra-wa-no-kokoro": { armR: 2 },
  // The umbrella's crook.
  "duskveil-rainy-day": { armL: 2.5, armR: { back: 3.5 } },
  // The jail's keys.
  "terradon-stars-stripes": {
    armL: { front: 3.5, side: 5.5 },
    armR: { back: 4 },
  },
  // The lamp on its rope.
  "coilemur-abyssal-expedition": {
    armL: { front: 3, side: 4.5 },
    armR: { back: 5.5 },
  },
  // Its wheel.
  "coilemur-grand-prix": { armL: 1.2, armR: { back: 1.8 } },
  // The shield's point.
  "terradon-world-shell": {
    armL: { front: 2.5, side: 6 },
    armR: { back: 3.5 },
  },
  // The water that runs out of its jug.
  "tidefin-goldmend": { armL: { front: 1, side: 1.5, back: 6 } },
  // The drop under its lamp, and the beads on its wings.
  "lumoth-goldmend": { armL: { side: 5.5 }, wings: 3.2 },
  // Its jar.
  "lumoth-hero-squad": { armL: 1.5, armR: { back: 2 } },
  // The fringe of its sleeves.
  "glacelle-deep-glow": {
    armL: { front: 3, back: 3 },
    armR: { front: 3, side: 4, back: 3 },
  },
  // The bolt's lower end.
  "voltkit-stormcrown": { armL: { front: 2 }, armR: { back: 2.5 } },
  // The blade on its back: the point.
  "tidefin-sky-pirates": { backpiece: { side: 2 } },
  "tidefin-nova-vanguard": { backpiece: { side: 1 } },
  "tidefin-hydro-frame": { backpiece: { side: 1.2 } },
};
