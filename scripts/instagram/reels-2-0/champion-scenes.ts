/**
 * The champion Reels' fights: three shots each, one move a shot, its blow on
 * the shot's second beat. Everybody else only uses their basic attack, so the
 * move is the one thing to look at. The champion stands above its foes in the
 * picture, so it faces us.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { Battle, Cue } from "../../app-store/preview/battle-sim";
import type { Scene } from "./scene";

type Place = [x: number, y: number];
type Move = {
  /** The film's name. */
  film: string;
  /** The take: nobody cut off at an edge or under the words, and the champion
   * comes off well. */
  seed?: number;
  /** Which skill, and when it is cast (s into the shot). */
  slot: number;
  cast: number;
  /** When it is at its best in the picture (s). */
  blow: number;
  at?: Cue["at"];
  /** A second skill, which chases what the first one started. */
  then?: { slot: number; cast: number };
  /** By seat: how long a foe takes to run from a warning circle (s). */
  leaves?: Scene["leaves"];
  lands?: Scene["lands"];
  /** Where each fighter starts, the champion first. */
  starts: Place[];
  /** The spot of the court the picture stays over. */
  over: Place;
  /** World units the picture is high, as it opens and at the end. */
  high: [first: number, last: number];
  /** Seconds filmed. */
  seconds: number;
  /** How far each may roam (footwork.ts). */
  roam: number;
  /** When they start on each other (s): from the first frame if left out. */
  fire?: number;
  /** It walks into its foes. */
  charges?: true;
};
type Champion = {
  /** Each fighter's side: the champion's is 0. */
  sides: number[];
  arena: string;
  fighters: Battle["fighters"];
  moves: Move[];
};

const CHAMPIONS: Champion[] = [
  // Reel 3: the shy red panda with the loud chestnuts.
  {
    sides: [0, 1, 1],
    arena: "tide-pools",
    fighters: [
      ["marron", "pyranda"],
      ["zappy_z", "voltkit"],
      ["lullabye", "duskveil"],
    ],
    moves: [
      // One hides behind a stone frog, one beside it. It lobs over it; the
      // other has a clear way to fight back afterwards.
      {
        film: "pyranda-mortar",
        seed: 47,
        slot: 0,
        cast: 0.35,
        blow: 1.0,
        seconds: 4.95,
        lands: { ability: "chestnut-mortar", from: 0.9, to: 1.2 },
        starts: [
          [745, 600],
          [785, 785],
          [705, 780],
        ],
        over: [757, 708],
        high: [550, 510],
        // Both run, and are caught at its edge.
        leaves: { p2: 0.48, p3: 0.3 },
        fire: 1.3,
        roam: 90,
      },
      // Their shots burn up in it.
      {
        film: "pyranda-curtain",
        seed: 48,
        slot: 2,
        cast: 0.9,
        blow: 0.9,
        seconds: 4.6,
        starts: [
          [800, 400],
          [765, 575],
          [835, 585],
        ],
        over: [790, 475],
        high: [560, 530],
        roam: 90,
      },
      // Its chestnuts walk away from it, down the picture, at us.
      {
        film: "pyranda-storm",
        seed: 98,
        slot: ULT_SLOT,
        cast: 0.1,
        blow: 1.03,
        seconds: 4.7,
        lands: { ability: "chestnut-storm", from: 0.8, to: 1.3 },
        starts: [
          [800, 340],
          [790, 480],
          [812, 580],
        ],
        over: [795, 472],
        high: [620, 580],
        leaves: { p2: 0.45, p3: 0.4 },
        fire: 1.3,
        roam: 90,
      },
    ],
  },
  // Reel 5: the sleepy tortoise who should have been left to nap.
  {
    sides: [0, 1, 1],
    arena: "frostbite-lake",
    fighters: [
      ["tofu_tank", "terradon"],
      ["cocoa_", "pyranda"],
      ["lullabye", "duskveil"],
    ],
    moves: [
      // Down through both of them, off the bottom rock and back.
      {
        film: "terradon-ricochet",
        seed: 152,
        slot: 0,
        cast: 0.8,
        blow: 0.87,
        seconds: 3.6,
        lands: { ability: "shell-ricochet", from: 0.8, to: 1.3 },
        starts: [
          [800, 240],
          [800, 400],
          [812, 505],
        ],
        over: [800, 368],
        high: [660, 620],
        roam: 90,
      },
      // A nap against the top rock; waking up throws both of them right out.
      {
        film: "terradon-nap",
        seed: 187,
        slot: 1,
        cast: 0.9,
        blow: 0.9,
        seconds: 4.3,
        starts: [
          [800, 232],
          [757, 328],
          [846, 324],
        ],
        over: [800, 275],
        high: [480, 440],
        roam: 90,
      },
      {
        film: "terradon-mountain",
        seed: 57,
        slot: ULT_SLOT,
        cast: 0.9,
        blow: 0.9,
        seconds: 4.8,
        lands: { ability: "mountain-wake", from: 1.0, to: 3 },
        starts: [
          [800, 340],
          [750, 425],
          [852, 425],
        ],
        over: [800, 400],
        high: [560, 510],
        roam: 90,
        charges: true,
      },
    ],
  },
  // Reel 6: the capybara everybody wants on their team.
  {
    sides: [0, 1, 0, 1],
    arena: "crystal-hollow",
    fighters: [
      ["biscuit", "sunbara"],
      ["zappy_z", "voltkit"],
      ["bubbles", "tidefin"],
      ["snowdrop", "glacelle"],
    ],
    moves: [
      {
        film: "sunbara-daybreak",
        seed: 7,
        slot: 2,
        cast: 0.9,
        blow: 0.9,
        seconds: 3.3,
        lands: { ability: "daybreak", from: 0.85, to: 1.2 },
        starts: [
          [800, 560],
          [765, 650],
          [725, 490],
          [845, 645],
        ],
        over: [800, 578],
        high: [540, 490],
        roam: 90,
      },
      {
        film: "sunbara-spring",
        seed: 93,
        slot: 1,
        cast: 0.75,
        blow: 1.0,
        seconds: 5.4,
        at: "friend",
        starts: [
          [800, 480],
          [750, 665],
          [800, 570],
          [850, 665],
        ],
        over: [800, 565],
        high: [500, 460],
        roam: 90,
      },
      {
        film: "sunbara-sunlink",
        seed: 25,
        slot: ULT_SLOT,
        cast: 0.9,
        blow: 0.9,
        seconds: 5.7,
        at: "friend",
        starts: [
          [800, 470],
          [745, 660],
          [800, 602],
          [855, 660],
        ],
        over: [800, 560],
        high: [490, 450],
        roam: 90,
      },
    ],
  },
];

function moveScene(
  { sides, arena, fighters }: Champion,
  {
    seed,
    slot,
    cast,
    blow,
    seconds,
    at,
    then,
    leaves,
    lands,
    starts,
    over,
    high,
    roam,
    fire = 0,
    charges,
  }: Move,
): Scene {
  return {
    seed,
    battle: {
      kind: "pvp",
      mode: "teams",
      sides,
      arena,
      level: "normal",
      fighters,
      floors: fighters.map(() => 0.4),
      starts,
    },
    seconds,
    warm: 50,
    // Once its move is done they move about.
    opens: { steps: blow + 0.2, fire },
    charges,
    cues: [
      [cast, "me", slot, at],
      ...(then ? [[then.cast, "me", then.slot] as Scene["cues"][number]] : []),
    ],
    leaves,
    lands,
    blow,
    basicsOnly: true,
    hero: true,
    roam,
    camera: { widest: high[0], closest: high[1], over },
    ultNames: false,
  };
}

/** By film. */
export const CHAMPION_SCENES: Record<string, Scene> = Object.fromEntries(
  CHAMPIONS.flatMap((champion) =>
    champion.moves.map((move) => [move.film, moveScene(champion, move)]),
  ),
);
