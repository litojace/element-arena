/**
 * The champion Reels' fights: three shots each, one move a shot, its blow on
 * the shot's second beat. Everybody else only uses their basic attack, so the
 * move is the one thing to look at.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { Battle, Cue } from "../../app-store/preview/battle-sim";
import type { Scene } from "./scene";

type Place = [x: number, y: number];
type Move = {
  /** The film's name. */
  film: string;
  /** The take chosen by eye. */
  seed?: number;
  /** Which skill, and when it is cast (s into the shot). */
  slot: number;
  cast: number;
  /** When it is at its best in the picture (s). */
  blow: number;
  at?: Cue["at"];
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
      // Two of them hide behind a stone frog. It lobs over it.
      {
        film: "pyranda-mortar",
        slot: 0,
        cast: 0.35,
        blow: 1.0,
        seconds: 5.4,
        lands: { ability: "chestnut-mortar", from: 0.9, to: 1.2 },
        starts: [
          [800, 780],
          [765, 600],
          [850, 590],
        ],
        over: [805, 660],
        high: [470, 430],
        roam: 90,
      },
      // Their shots burn up in it.
      {
        film: "pyranda-curtain",
        slot: 2,
        cast: 0.9,
        blow: 0.9,
        seconds: 4.8,
        starts: [
          [800, 590],
          [770, 400],
          [835, 390],
        ],
        over: [800, 456],
        high: [520, 490],
        roam: 90,
      },
      // Its chestnuts walk away from it, up the picture.
      {
        film: "pyranda-storm",
        slot: ULT_SLOT,
        cast: 0.1,
        blow: 1.03,
        seconds: 4.7,
        lands: { ability: "chestnut-storm", from: 0.8, to: 1.3 },
        starts: [
          [800, 640],
          [800, 500],
          [805, 400],
        ],
        over: [800, 480],
        high: [600, 550],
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
      // Up through both of them, off the top rock and back.
      {
        film: "terradon-ricochet",
        slot: 0,
        cast: 0.8,
        blow: 0.87,
        seconds: 5.1,
        lands: { ability: "shell-ricochet", from: 0.85, to: 1.3 },
        starts: [
          [800, 590],
          [800, 460],
          [810, 360],
        ],
        over: [800, 440],
        high: [580, 540],
        roam: 90,
      },
      {
        film: "terradon-nap",
        slot: 1,
        cast: 0.9,
        blow: 0.9,
        seconds: 4.3,
        starts: [
          [800, 480],
          [750, 370],
          [855, 375],
        ],
        over: [800, 410],
        high: [430, 390],
        roam: 90,
      },
      {
        film: "terradon-mountain",
        slot: ULT_SLOT,
        cast: 0.9,
        blow: 0.9,
        seconds: 5.6,
        lands: { ability: "mountain-wake", from: 1.0, to: 3 },
        starts: [
          [800, 510],
          [748, 420],
          [855, 420],
        ],
        over: [800, 462],
        high: [480, 430],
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
        slot: 2,
        cast: 0.9,
        blow: 0.9,
        seconds: 5.3,
        lands: { ability: "daybreak", from: 0.85, to: 1.2 },
        starts: [
          [800, 640],
          [765, 560],
          [800, 735],
          [845, 565],
        ],
        over: [800, 620],
        high: [540, 490],
        roam: 90,
      },
      {
        film: "sunbara-spring",
        slot: 1,
        cast: 0.75,
        blow: 1.0,
        seconds: 5.4,
        at: "friend",
        starts: [
          [800, 730],
          [750, 545],
          [800, 640],
          [850, 545],
        ],
        over: [800, 600],
        high: [500, 460],
        roam: 90,
      },
      {
        film: "sunbara-sunlink",
        slot: ULT_SLOT,
        cast: 0.9,
        blow: 0.9,
        seconds: 5.7,
        at: "friend",
        starts: [
          [800, 730],
          [745, 540],
          [800, 598],
          [855, 540],
        ],
        over: [800, 590],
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
    lands,
    starts,
    over,
    high,
    roam,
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
    warm: 20,
    // Once its move is done they move about; they fight from the first frame.
    opens: { steps: blow + 0.2, fire: 0 },
    charges,
    cues: [[cast, "me", slot, at]],
    lands,
    blow,
    basicsOnly: true,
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
