// What the pictures for the owner say about each boss.
import type { RaidBossId } from "../../packages/shared/src/raid-roster";

export interface CastRow {
  boss: RaidBossId;
  name: string;
  /** The stand's strips to show (both twins have their own). */
  views: string[];
  /** What falls short of the painting. */
  falls: string;
  /** Where the raid picture is cut, in its pixels. */
  raidAt?: [number, number];
}
export const CAST: CastRow[] = [
  {
    boss: "grumblecrag",
    name: "Cragmuff",
    views: ["grumblecrag"],
    falls:
      "The painted cream curls and heavy spiral horns are smooth gray-green balls in the fight; its brow and topknot are lost.",
  },
  {
    boss: "tidewyrm",
    name: "Tidelotl",
    views: ["tidewyrm"],
    falls:
      "The idea is there, but the head is a plain ball, the gills are stiff feathers, and the body has little of the painting's depth.",
  },
  {
    boss: "gloomshade",
    name: "Inkpurr",
    views: ["gloomshade"],
    falls:
      "A dark smooth ball with stub paws: no swirling ink, no gold light on its edges, no grin, and it sinks into the violet floor.",
  },
  {
    boss: "somnara",
    name: "Snoozaku",
    views: ["somnara"],
    falls:
      "Flat lavender with little shading: the painting's soft, sunlit body is missing, and the trunk looks stuck on.",
  },
  {
    boss: "prismatail",
    name: "Prismell",
    views: ["prismatail"],
    falls:
      "The painted shell is cut opal with gold seams; in the fight it is pale, with thin lines.",
  },
  {
    boss: "emberwing",
    name: "Lumiwick",
    views: ["emberwing"],
    falls:
      "The closest of the seven, but the flame is small, the ribbons are thin, and the folded paper and gold crown are missing.",
  },
  {
    boss: "storm-twins",
    name: "Fizz and Crackle",
    views: ["fizz", "crackle"],
    falls:
      "Flat, solid bells with noodle arms: none of the painting's see-through glow or lightning inside.",
  },
];

export interface Direction {
  boss: RaidBossId;
  name: string;
  words: string[];
}
export const DIRECTIONS: Direction[] = [
  {
    boss: "grumblecrag",
    name: "Cragmuff",
    words: [
      "<b>A:</b> the ram in the painting. Cream wool in curled locks, amber spiral horns, a heavy brow, a woolly topknot, split hooves. The crescent on its chest stays where it is.",
      "<b>B:</b> a mountain that walks. Snow on its back, bands of stone below, a ridge of amber crystal and far bigger horns.",
      "<b>Recommended: A.</b> It is the painting, and the face and the crescent stay the first things you see. B's horns crowd the face, and the painting, posters and store pictures would need redoing.",
    ],
  },
  {
    boss: "gloomshade",
    name: "Inkpurr",
    words: [
      "<b>A:</b> the cat in the painting. Glossy ink with light turning in it, gold along the edges, tall lilac ears, sleepy eyes, a fanged grin, a thick tail that pours up to the moon.",
      "<b>B:</b> the night sky poured into a cat. It rises from its puddle with an arched, streaming back, stars inside it and a wide grin.",
      "<b>Recommended: A.</b> It matches the painting. B stands out more on the violet floor and is the more striking of the two, but the painting, posters and store pictures would need redoing.",
    ],
  },
];
