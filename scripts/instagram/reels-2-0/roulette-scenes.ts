/**
 * The 19 Jan Reel, "you don't pick" (README.md here): one seat of a Roulette
 * match, round after round. Everybody is dealt another fighter each round
 * (packages/shared FILL_MATCH.roulette); each seat keeps its spot, so only
 * the bodies change. Which body is dealt is laid here, as chance could.
 */
import type { Scene } from "./scene";
import type { Act, Place } from "./script";
import { scripted } from "./scripted";

const YOU = "me";
const RIVAL = "p2";
/** The seats' spots, the same every round; the other two keep out of it. */
export const SPOTS: Record<"you" | "rival" | "left" | "right", Place> = {
  you: [829, 374],
  rival: [948, 346],
  left: [782, 218],
  right: [1012, 216],
};
/** What the picture shows: x and y of its middle, and how high it is. */
export const VIEW = { x: 892, y: 296, high: 550 };
/** Turned to us. */
const AT_US: Place = [SPOTS.you[0], 9000];

type Seat = { champion: string; acts: Act[]; health?: number; falls?: true };
const looks = (at: number, whom: string | Place): Act => ({ at, look: whom });
const round = (
  you: Seat,
  rival: Seat,
  [left, right]: [string, string],
  seconds: number,
  blow: number,
): Scene =>
  scripted({
    on: { arena: "crystal-hollow", mode: "ffa" },
    actors: [
      { name: "You", starts: SPOTS.you, ...you },
      { name: "Rival", starts: SPOTS.rival, ...rival },
      // They only watch each other.
      {
        name: "Left",
        starts: SPOTS.left,
        champion: left,
        acts: [looks(-0.4, "p4")],
      },
      {
        name: "Right",
        starts: SPOTS.right,
        champion: right,
        acts: [looks(-0.4, "p3")],
      },
    ],
    seconds,
    blow,
    // One plain shot each: it is the story.
    aloud: true,
    path: [[0, VIEW.x, VIEW.y, VIEW.high]],
  });

/** Nearly out: one blow is enough, whatever Mossloth's moss heals first. */
const FALLS = { health: 0.004, falls: true } as const;
export const ROULETTE_SCENES: Record<string, Scene> = {
  // Mossloth turns to us, and gets an ember.
  "roulette-1": round(
    {
      champion: "mossloth",
      acts: [looks(-0.4, RIVAL), looks(0.85, AT_US)],
      ...FALLS,
    },
    {
      champion: "pyranda",
      acts: [
        looks(-0.4, YOU),
        { at: 1.4, strike: YOU },
        { at: 1.55, strike: null },
      ],
    },
    ["tidefin", "cindrake"],
    3.2,
    1.6,
  ),
  // Lumoth's one glint goes wide. Voltkit's lance does not.
  "roulette-2": round(
    {
      champion: "lumoth",
      acts: [
        looks(-0.4, RIVAL),
        { at: 0.75, strike: [948, 446] },
        { at: 0.9, strike: null },
        looks(1, RIVAL),
      ],
      ...FALLS,
    },
    {
      champion: "voltkit",
      acts: [looks(-0.4, YOU), { at: 1.4, cast: 0, aim: YOU }],
    },
    ["terradon", "mystowl"],
    3.2,
    1.5,
  ),
  // Dealt the one who beat you, and it is dealt your sloth.
  "roulette-3": round(
    {
      champion: "pyranda",
      acts: [
        looks(-0.4, RIVAL),
        { at: 1.25, cast: 0, aim: RIVAL },
        looks(1.4, RIVAL),
      ],
    },
    { champion: "mossloth", acts: [looks(-0.4, YOU)], ...FALLS },
    ["coilemur", "tidefin"],
    4.4,
    2.2,
  ),
  // And again.
  "roulette-4": round(
    { champion: "mossloth", acts: [looks(-0.4, AT_US)] },
    { champion: "pyranda", acts: [looks(-0.4, YOU)] },
    ["cindrake", "lumoth"],
    2.6,
    1,
  ),
};
