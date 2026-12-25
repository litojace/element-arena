/**
 * The champion Reels' fights: three shots each, one move a shot, its blow on
 * the shot's second beat. Everybody else only uses their basic attack, so the
 * move is the one thing to look at.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { Battle } from "../../app-store/preview/battle-sim";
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
  lands?: Scene["lands"];
  /** Where each fighter starts, the champion first. */
  starts: Place[];
  camera: Scene["camera"];
};
type Champion = {
  mode: Battle["mode"];
  arena: string;
  fighters: Battle["fighters"];
  /** Seconds each shot is filmed. */
  seconds: number;
  moves: Move[];
};

const CHAMPIONS: Champion[] = [
  // Reel 3: the shy red panda with the loud chestnuts.
  {
    mode: "ffa",
    arena: "tide-pools",
    fighters: [
      ["marron", "pyranda"],
      ["zappy_z", "voltkit"],
      ["lullabye", "duskveil"],
    ],
    seconds: 4.6,
    moves: [
      {
        film: "pyranda-mortar",
        slot: 0,
        cast: 0.1,
        lands: { ability: "chestnut-mortar", from: 0.6, to: 1.1 },
        starts: [
          [800, 610],
          [740, 400],
          [860, 400],
        ],
        camera: { closest: 430, widest: 620 },
      },
      {
        film: "pyranda-curtain",
        slot: 2,
        cast: 0.5,
        lands: { ability: "ember-curtain", from: 0.5, to: 1.6 },
        starts: [
          [800, 600],
          [730, 380],
          [870, 380],
        ],
        camera: { closest: 430, widest: 620 },
      },
      {
        film: "pyranda-storm",
        slot: ULT_SLOT,
        cast: -0.1,
        lands: { ability: "chestnut-storm", from: 0.6, to: 1.2 },
        starts: [
          [800, 640],
          [770, 380],
          [850, 300],
        ],
        camera: { closest: 480, widest: 700 },
      },
    ],
  },
  // Reel 5: the sleepy tortoise who should have been left to nap.
  {
    mode: "ffa",
    arena: "frostbite-lake",
    fighters: [
      ["tofu_tank", "terradon"],
      ["cocoa_", "pyranda"],
      ["lullabye", "duskveil"],
    ],
    seconds: 4.4,
    moves: [
      {
        film: "terradon-ricochet",
        slot: 0,
        cast: 0.45,
        lands: { ability: "shell-ricochet", from: 0.5, to: 1.1 },
        starts: [
          [780, 560],
          [820, 400],
          [860, 320],
        ],
        camera: { closest: 480, widest: 700 },
      },
      {
        film: "terradon-nap",
        slot: 1,
        cast: 0.4,
        starts: [
          [800, 470],
          [730, 400],
          [870, 400],
        ],
        camera: { closest: 380, widest: 560 },
      },
      {
        film: "terradon-mountain",
        slot: ULT_SLOT,
        cast: 0.4,
        lands: { ability: "mountain-wake", from: 0.6, to: 1.6 },
        starts: [
          [800, 540],
          [730, 400],
          [870, 400],
        ],
        camera: { closest: 480, widest: 700 },
      },
    ],
  },
  // Reel 6: the capybara everybody wants on their team.
  {
    mode: "teams",
    arena: "crystal-hollow",
    fighters: [
      ["biscuit", "sunbara"],
      ["pebble", "wombolder"],
      ["zappy_z", "voltkit"],
      ["lullabye", "duskveil"],
    ],
    seconds: 4.6,
    moves: [
      {
        film: "sunbara-daybreak",
        slot: 2,
        cast: 0.5,
        lands: { ability: "daybreak", from: 0.4, to: 1.2 },
        starts: [
          [780, 520],
          [860, 560],
          [760, 400],
          [860, 400],
        ],
        camera: { closest: 420, widest: 600 },
      },
      {
        film: "sunbara-spring",
        slot: 1,
        cast: 0.5,
        starts: [
          [780, 600],
          [830, 470],
          [760, 360],
          [880, 360],
        ],
        camera: { closest: 450, widest: 640 },
      },
      {
        film: "sunbara-sunlink",
        slot: ULT_SLOT,
        cast: 0.5,
        starts: [
          [780, 620],
          [830, 470],
          [760, 360],
          [880, 360],
        ],
        camera: { closest: 450, widest: 640 },
      },
    ],
  },
];

function moveScene(
  { mode, arena, fighters, seconds }: Champion,
  { seed, slot, cast, lands, starts, camera }: Move,
): Scene {
  return {
    seed,
    battle: {
      kind: "pvp",
      mode,
      arena,
      level: "normal",
      fighters,
      floors: fighters.map(() => 0.4),
      starts,
    },
    seconds,
    warm: 20,
    cues: [[cast, "me", slot]],
    lands,
    basicsOnly: true,
    // Far enough to dodge and to close in, never out of the picture.
    leash: 80,
    camera,
    ultNames: false,
  };
}

/** By film. */
export const CHAMPION_SCENES: Record<string, Scene> = Object.fromEntries(
  CHAMPIONS.flatMap((champion) =>
    champion.moves.map((move) => [move.film, moveScene(champion, move)]),
  ),
);
