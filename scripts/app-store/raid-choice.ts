/**
 * Whose raid the first picture shows. RAID_BOSS picks another boss (by its
 * id in raid-roster.ts) to compare; the owner decides which one the store gets.
 */
type RaidChoice = {
  /** The attack it is winding up, and how many ticks into it the burst starts. */
  attack: string;
  ticks: number;
  /** The frame of the burst to keep (screenshots.spec.ts, PICK); the brightest if unset. */
  frame?: number;
  /** Per canvas: its painting's crop (object-position), and the spots of the
   * stickers clear of its face and over the road's end (fractions of the canvas). */
  iphone: RaidLayout;
  ipad: RaidLayout;
};
type Spot = { x: number; y: number };
type RaidLayout = { crop: string; danger: Spot; count: Spot };
const CHOICES: Record<string, RaidChoice> = {
  // Lumiwick whole with its flame pillar going up; the iPad's brightest
  // frame had Mind Maze's eye over the boss's head.
  emberwing: {
    attack: "flame-ring",
    ticks: 18,
    frame: 6,
    iphone: {
      crop: "52% 30%",
      danger: { x: 0.77, y: 0.63 },
      count: { x: 0.52, y: 0.42 },
    },
    ipad: {
      crop: "52% 30%",
      danger: { x: 0.71, y: 0.69 },
      count: { x: 0.83, y: 0.53 },
    },
  },
  // Cragmuff, in the coliseum made for 2.0: its slam's ring filling, the
  // whole squad clear of it and the pillar of fire at its tallest.
  grumblecrag: {
    attack: "slam",
    ticks: 18,
    frame: 2,
    iphone: {
      crop: "46% 50%",
      danger: { x: 0.77, y: 0.63 },
      count: { x: 0.505, y: 0.4 },
    },
    ipad: {
      crop: "58% 50%",
      danger: { x: 0.71, y: 0.69 },
      count: { x: 0.83, y: 0.53 },
    },
  },
};
const boss = process.env.RAID_BOSS ?? "emberwing";
const choice = CHOICES[boss];
if (!choice)
  throw new Error(
    `app store shots: RAID_BOSS "${boss}" has no picture here; add it to raid-choice.ts (it has ${Object.keys(CHOICES).join(", ")})`,
  );
export const RAID = {
  ...choice,
  boss,
  attack: process.env.RAID_ATTACK ?? choice.attack,
  ticks: Number(process.env.RAID_TICKS ?? choice.ticks),
};
