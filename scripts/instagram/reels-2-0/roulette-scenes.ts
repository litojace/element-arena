/**
 * The 19 Jan Reel, "you don't pick" (README.md here): one seat of a Roulette
 * match, round after round. Everybody is dealt another fighter each round
 * (packages/shared FILL_MATCH.roulette); each seat opens on its own spot, so
 * only the bodies change. Which body is dealt is laid here, as chance could.
 */
import type { Scene } from "./scene";
import type { Act, Place, Target } from "./script";
import { scripted } from "./scripted";

const YOU = "me";
const RIVAL = "p2";
const LEFT = "p3";
const RIGHT = "p4";
/** Where the seats open, the same every round. */
export const SPOTS: Record<"you" | "rival" | "left" | "right", Place> = {
  you: [806, 368],
  rival: [1000, 340],
  left: [772, 212],
  right: [1012, 208],
};
/** What the picture shows: x and y of its middle, and how high it is. */
export const VIEW = { x: 892, y: 318, high: 480 };
/** Straight down the picture: whoever looks there looks at us. */
const AT_US: Place = [892, 9000];

type Seat = { champion: string; acts: Act[]; health?: number; falls?: true };
const looks = (at: number, whom: Target): Act => ({ at, look: whom });
const runs = (at: number, to: Place): Act => ({ at, run: to });
/** One plain attack, and back to looking at `whom`. */
const shot = (at: number, aim: Target, whom: Target): Act[] => [
  { at, strike: aim },
  { at: at + 0.14, strike: null },
  looks(at + 0.24, whom),
];

/** Nobody fires this long (s) before and after the round's blow. */
const HUSH = 0.55;
/**
 * The two at the back fight on by themselves: they close in, zigzag, with a
 * shot now and then that passes under the other.
 */
function skirmish(seat: "left" | "right", blow: number, seconds: number) {
  // In a longer round they take their time, or they end under its words.
  const every = seconds > 4 ? 1.1 : 0.8;
  const [x, y] = SPOTS[seat];
  const other = seat === "left" ? RIGHT : LEFT;
  const inward = seat === "left" ? 1 : -1;
  const late = seat === "left" ? 0 : 0.22;
  const acts: Act[] = [looks(-0.4, other)];
  // Always closer, never straight up or down: it keeps its side to us.
  const step = (i: number): Place => [
    x + 13 * (i + 1) * inward,
    y + (i % 2 ? 0 : 10),
  ];
  for (let i = 0, at = 0.7 + late; at < seconds - 0.2; i++, at += every) {
    acts.push(runs(at, step(i)));
    const fires = at + 0.26;
    // Where the other stands by then, and well below its feet.
    const past: Place = [2 * VIEW.x - step(i)[0], y + 66];
    if (i % 2 === 0 && Math.abs(fires + 0.1 - blow) > HUSH + 0.1)
      acts.push(...shot(fires, past, other));
  }
  return acts;
}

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
      {
        name: "Left",
        starts: SPOTS.left,
        champion: left,
        acts: skirmish("left", blow, seconds),
      },
      {
        name: "Right",
        starts: SPOTS.right,
        champion: right,
        acts: skirmish("right", blow, seconds),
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
  // Mossloth walks up, turns to us, and gets an ember.
  "roulette-1": round(
    {
      champion: "mossloth",
      acts: [
        looks(-0.4, RIVAL),
        runs(0.75, [840, 384]),
        runs(1.25, [868, 370]),
        looks(1.5, AT_US),
      ],
      ...FALLS,
    },
    {
      champion: "pyranda",
      acts: [
        looks(-0.4, YOU),
        runs(0.85, [976, 352]),
        runs(1.4, [938, 370]),
        ...shot(1.95, YOU, YOU),
        runs(2.6, [905, 392]),
        looks(2.62, AT_US),
      ],
    },
    ["duskveil", "mystowl"],
    3.6,
    2,
  ),
  // Lumoth's one glint goes wide. Voltkit's lance does not.
  "roulette-2": round(
    {
      champion: "lumoth",
      acts: [
        looks(-0.4, RIVAL),
        runs(0.75, [840, 384]),
        ...shot(1.02, [948, 470], RIVAL),
        runs(1.4, [868, 372]),
      ],
      ...FALLS,
    },
    {
      champion: "voltkit",
      acts: [
        looks(-0.4, YOU),
        runs(0.85, [976, 352]),
        runs(1.4, [938, 370]),
        { at: 1.98, cast: 0, aim: YOU },
        runs(2.6, [905, 392]),
        looks(2.62, AT_US),
      ],
    },
    ["glacelle", "sunbara"],
    3.6,
    2,
  ),
  // Dealt the one who beat you, and it is dealt your sloth.
  "roulette-3": round(
    {
      champion: "pyranda",
      acts: [
        looks(-0.4, RIVAL),
        runs(0.75, [824, 382]),
        { at: 1.95, cast: 0, aim: RIVAL },
        looks(2.1, RIVAL),
        runs(3.25, [862, 402]),
        looks(3.27, AT_US),
      ],
    },
    {
      champion: "mossloth",
      acts: [
        looks(-0.4, YOU),
        runs(0.85, [965, 356]),
        runs(1.4, [920, 374]),
        looks(1.7, YOU),
      ],
      ...FALLS,
    },
    ["halcyra", "glacelle"],
    5,
    2.6,
  ),
  // And again.
  "roulette-4": round(
    { champion: "mossloth", acts: [looks(-0.4, AT_US)] },
    {
      champion: "pyranda",
      acts: [looks(-0.4, YOU), runs(0.8, [960, 356]), runs(1.4, [915, 376])],
    },
    ["sunbara", "duskveil"],
    2.6,
    9,
  ),
};
