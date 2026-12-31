/**
 * What a costume holds or wears low, lifted while its champion sits
 * (champion-sits.ts): sitting brings the paws and the back nearer the ground,
 * and a ring of keys, a staff's end or a wing's tip would go into it. How it
 * looks standing doesn't change. What hangs on the body itself is marked in
 * its art instead (`liftedSeated`, skins/drape.ts).
 */
export type LiftedPart = "armL" | "armR" | "wings" | "body";
/** Rig units each part comes up, by costume. */
export const SEAT_LIFTS: Readonly<
  Record<string, Partial<Record<LiftedPart, number>>>
> = {
  // The ring at the end of its anchor's shaft.
  "tidefin-moontide": { armL: 2 },
  // The staff's lower end.
  "auralynx-hon-viet": { armR: 2 },
  // The lantern under its halberd.
  "auralynx-celestial-sage": { armL: 3.5 },
  // The torn tips of its lower wings.
  "lumoth-starweaver": { wings: 3.5 },
  // A full skirt's hem: a little higher on its feet.
  "lumoth-arirang": { body: 0.6 },
  "astrabun-arirang": { body: 0.6 },
  // Its staff's lower end.
  "pangrove-evergrove": { armL: 1 },
  // The long point of its train.
  "glacelle-goldmend": { wings: 5 },
  // The spikes round the hem of its cloak.
  "glacelle-polaris": { wings: 5 },
  // Its plated wings' longest feathers.
  "mystowl-oracle": { wings: 2.5 },
  // What it wears across its back: the lower end.
  "halcyra-starfletch": { wings: 3 },
  // The bow's lower end.
  "halcyra-wa-no-kokoro": { armR: 2 },
  // The umbrella's crook.
  "duskveil-rainy-day": { armL: 2.5 },
  // The jail's keys.
  "terradon-stars-stripes": { armL: 2 },
};
