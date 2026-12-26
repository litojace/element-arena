/**
 * The 12 Jan Reel, "watch the floor": five courts, one hero, five foes
 * (README.md here). They trade blows on 1.2's own courts; on the first four
 * the floor gets the foe, on the fifth the hero, pleased with itself. Each
 * trick goes off by the court's own clock (packages/shared ARENAS): only
 * where the two walk, and when the film opens, is laid.
 */
import type { Scene } from "./scene";
import { scripted, type Fight } from "./scripted";

/** From then on it only stands, and looks at the other. */
const rests = (at: number, whom: string) => [
  { at, strike: null },
  { at, look: whom },
  { at, hold: null },
];
type Fighter = Omit<Fight["actors"][number], "name" | "side" | "champion">;
const HERO = "me";
const FOE = "p2";
/** From before the film on, whenever it stands. */
const strikes = (whom: string) => ({ at: -0.4, strike: whom }) as const;
const holds = (at: number, spot: [number, number] | null) =>
  ({ at, hold: spot }) as const;

const duel = (
  arena: string,
  hero: Fighter,
  [champion, foe]: [string, Fighter],
  rest: Omit<Fight, "on" | "actors">,
): Scene =>
  scripted({
    on: { arena },
    actors: [
      { name: "Volt", champion: "voltkit", side: 0, ...hero },
      { name: "Foe", champion, side: 1, ...foe },
    ],
    ...rest,
  });

export const COURT_SCENES: Record<string, Scene> = {
  // The pond surges at 3.5 s and splashes everyone out: Cindrake, who came
  // through it to get at the hero.
  "court-lily": duel(
    "tide-pools",
    {
      starts: [500, 372],
      acts: [
        strikes(FOE),
        holds(-0.4, [500, 372]),
        // It lets Cindrake come up, and strike.
        { at: 0.6, strike: null },
        { at: 1.6, strike: FOE },
        ...rests(2.1, FOE),
      ],
    },
    [
      "cindrake",
      {
        starts: [735, 300],
        acts: [strikes(HERO), holds(0.1, [614, 334]), ...rests(2.05, HERO)],
      },
    ],
    { opens: 1.4, seconds: 3.4, blow: 2.1, path: [[0, 617, 352, 610]] },
  ),
  // Both on a burner as it glows. At 4 s it flares: the hero hops over it.
  "court-kitchen": duel(
    "ember-forge",
    {
      starts: [756, 200],
      acts: [
        strikes(FOE),
        holds(-0.4, [756, 200]),
        { at: 1.87, jump: true },
        ...rests(2.1, FOE),
      ],
    },
    [
      "mossloth",
      {
        starts: [935, 250],
        acts: [strikes(HERO), holds(0.1, [846, 200]), ...rests(2.05, HERO)],
      },
    ],
    { opens: 2, seconds: 3.3, blow: 2, path: [[0, 806, 215, 400]] },
  ),
  // The first rail zaps at 4 s: Tidefin stepped on it to aim.
  "court-neon": duel(
    "neon-rooftop",
    {
      starts: [712, 326],
      acts: [strikes(FOE), holds(-0.4, [712, 326]), ...rests(2.1, FOE)],
    },
    [
      "tidefin",
      {
        starts: [935, 222],
        acts: [strikes(HERO), holds(0.1, [838, 250]), ...rests(2.05, HERO)],
      },
    ],
    { opens: 2, seconds: 3.3, blow: 2, path: [[0, 775, 285, 400]] },
  ),
  // The top band blows left from 4 s: it carries Lumoth off, still firing.
  "court-sand": duel(
    "sandstorm-canyon",
    {
      starts: [1008, 318],
      acts: [strikes(FOE), holds(-0.4, [1008, 318]), { at: 1.9, strike: null }],
    },
    [
      "lumoth",
      {
        starts: [800, 236],
        acts: [strikes(HERO), holds(0.1, [902, 252]), holds(1.7, null)],
      },
    ],
    { opens: 2.2, seconds: 3.6, blow: 1.8, path: [[0, 918, 285, 480]] },
  ),
  // The toy box is down till 12 s. The hero stops on its star, looks at us...
  "court-toys": duel(
    "shifting-ruins",
    {
      starts: [862, 566],
      acts: [
        strikes(FOE),
        holds(-0.4, [862, 566]),
        { at: 0.7, strike: null },
        holds(0.7, [808, 454]),
        { at: 1.25, look: [808, 9000] },
        holds(2, null),
      ],
    },
    [
      "mystowl",
      {
        starts: [728, 562],
        acts: [
          strikes(HERO),
          holds(-0.4, [728, 562]),
          { at: 0.6, strike: null },
          // It stays side-on to us, whatever the hero is up to.
          { at: 0.6, look: [9000, 562] },
        ],
      },
    ],
    { opens: 9.7, seconds: 3.9, blow: 2.3, path: [[0, 801, 463, 445]] },
  ),
};
