/**
 * The 12 Jan Reel, "watch the floor": five courts, one hero, five foes
 * (README.md here). They trade blows on 1.2's own courts; on the first four
 * the floor gets the foe, on the fifth the hero, pleased with itself. Each
 * trick goes off by the court's own clock (packages/shared ARENAS): only
 * where the two walk, and when the film opens, is laid.
 */
import type { Scene } from "./scene";
import type { Act, Place, Target } from "./script";
import { scripted, type Fight } from "./scripted";

type Fighter = Omit<Fight["actors"][number], "name" | "side" | "champion">;
const HERO = "me";
const FOE = "p2";
const looks = (at: number, whom: Target): Act => ({ at, look: whom });
const runs = (at: number, to: Place): Act => ({ at, run: to });
/** One swing, no more. At where the other WAS, it misses: most do, or the
 *  floor's own blow would be one flash among many (LEAD, 26 Dec). */
const shot = (at: number, aim: Target, whom: string): Act[] => [
  { at, strike: aim },
  { at: at + 0.14, strike: null },
  looks(at + 0.24, whom),
];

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

/** Each opens calm, both whole; they trade a shot or two; and from 0.6 s
 *  before the floor strikes till 0.5 s after, nobody fires. */
export const COURT_SCENES: Record<string, Scene> = {
  // Under the title (opening.ts): two at it on the one court whose floor
  // lies still, above its middle pillar.
  "court-open": duel(
    "classic",
    {
      starts: [728, 380],
      acts: [
        looks(-0.4, FOE),
        ...shot(0.3, [872, 310], FOE),
        runs(0.7, [734, 306]),
        ...shot(1.35, [872, 380], FOE),
        runs(1.75, [728, 380]),
      ],
    },
    [
      "glacelle",
      {
        starts: [872, 310],
        acts: [
          looks(-0.4, HERO),
          runs(0.4, [866, 380]),
          ...shot(0.95, [728, 380], HERO),
          runs(1.45, [872, 306]),
          ...shot(2.05, [728, 306], HERO),
        ],
      },
    ],
    { seconds: 3.2, blow: 9, path: [[0, 800, 350, 480]] },
  ),
  // The pond surges at 3.5 s and splashes everyone out: Cindrake, who came
  // through it to get at the hero.
  "court-lily": duel(
    "tide-pools",
    {
      starts: [500, 372],
      acts: [
        looks(-0.4, FOE),
        ...shot(0.5, [735, 290], FOE),
        runs(1.02, [494, 432]),
      ],
    },
    [
      "cindrake",
      {
        starts: [735, 290],
        acts: [
          looks(-0.4, HERO),
          runs(0.35, [702, 368]),
          runs(0.62, [626, 331]),
          looks(1.44, HERO),
        ],
      },
    ],
    { opens: 1.35, seconds: 3.4, blow: 2.15, path: [[0, 617, 352, 610]] },
  ),
  // Both step on a burner as it glows. At 4 s it flares: the hero hops.
  "court-kitchen": duel(
    "ember-forge",
    {
      starts: [700, 265],
      acts: [
        looks(-0.4, FOE),
        ...shot(0.45, [898, 290], FOE),
        runs(0.8, [752, 190]),
        ...shot(1.25, FOE, FOE),
        { at: 1.87, jump: true },
      ],
    },
    [
      "mossloth",
      {
        starts: [898, 290],
        acts: [
          looks(-0.4, HERO),
          runs(0.35, [850, 200]),
          ...shot(1, [700, 265], HERO),
        ],
      },
    ],
    { opens: 2, seconds: 3.3, blow: 2, path: [[0, 800, 245, 480]] },
  ),
  // The first rail zaps at 4 s: Tidefin stepped on it to aim.
  "court-neon": duel(
    "neon-rooftop",
    {
      starts: [674, 382],
      acts: [looks(-0.4, FOE), runs(0.85, [688, 328]), ...shot(1.25, FOE, FOE)],
    },
    [
      "tidefin",
      {
        starts: [882, 195],
        acts: [
          looks(-0.4, HERO),
          runs(0.3, [838, 250]),
          ...shot(0.95, [674, 382], HERO),
        ],
      },
    ],
    { opens: 1.9, seconds: 3.4, blow: 2.1, path: [[0, 775, 300, 520]] },
  ),
  // The top band blows left from 4 s: it carries Lumoth off, still firing
  // (over the hero's head).
  "court-sand": duel(
    "sandstorm-canyon",
    {
      starts: [1058, 300],
      acts: [
        looks(-0.4, FOE),
        ...shot(0.45, [800, 385], FOE),
        runs(0.92, [1058, 365]),
        ...shot(1.25, FOE, FOE),
      ],
    },
    [
      "lumoth",
      {
        starts: [800, 330],
        acts: [
          looks(-0.4, HERO),
          runs(0.35, [900, 245]),
          ...shot(1.05, [1058, 300], HERO),
          { at: 2.6, strike: [1500, 245] },
          { at: 3.5, strike: null },
        ],
      },
    ],
    { opens: 1.9, seconds: 4, blow: 2.1, path: [[0, 930, 305, 600]] },
  ),
  // The toy box is down till 12 s. The hero stops on its star, looks at us...
  "court-toys": duel(
    "shifting-ruins",
    {
      starts: [880, 590],
      acts: [
        looks(-0.4, FOE),
        runs(0.35, [868, 520]),
        ...shot(0.82, FOE, FOE),
        runs(1.1, [820, 456]),
        looks(1.42, [815, 9000]),
      ],
    },
    [
      "mystowl",
      {
        starts: [742, 562],
        acts: [
          looks(-0.4, HERO),
          ...shot(0.55, [880, 590], HERO),
          // It stays side-on to us, whatever the hero is up to.
          looks(1.1, [9000, 562]),
        ],
      },
    ],
    { opens: 9.6, seconds: 4, blow: 2.4, path: [[0, 801, 463, 445]] },
  ),
};
