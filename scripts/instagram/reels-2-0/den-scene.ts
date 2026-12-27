/**
 * The 16 Jan Reel, "flat hunting" (README.md here): Mossloth stands on the
 * Lobby's stage and the den changes round it, as when a player taps one in
 * "Your den"; it answers with the moves a tap gives it. It stays in the
 * Treehouse, and three friends join its party.
 */
import type { CharacterId } from "@arena/shared";
import type { DenId } from "../../../packages/shared/src/lobby-dens";
import type { QuipMove } from "../../../apps/client/src/lobby-quips";
import { token } from "../../tiktok/tokens";
import { beatFrames } from "./beats";
import { FPS } from "./plan";

export const DEN_FILM = "den-hunt";
/** Every change falls on the song's beat (s). */
const beat = (n: number) => Math.round(n * beatFrames("pvp")) / FPS;
/** Each den: when it comes (s), what Mossloth says to it, and the poster's
 *  colour round it. */
export const STAYS: {
  den: DenId;
  at: number;
  answers?: [after: number, move: QuipMove];
  colour: string;
}[] = [
  { den: "club", at: 0, colour: token("--el-fire") },
  {
    den: "beach",
    at: beat(4),
    answers: [0.5, "wave"],
    colour: token("--pz-act"),
  },
  {
    den: "space",
    at: beat(10),
    answers: [0.9, "hurt"],
    colour: token("--el-shadow"),
  },
  {
    den: "roof",
    at: beat(16),
    answers: [0.8, "jump"],
    colour: token("--mode-ffa"),
  },
  {
    den: "tree",
    at: beat(22),
    answers: [0.35, "victory"],
    colour: token("--el-nature"),
  },
];
/** Who moves in, and when (s). */
export const FRIENDS: { champion: CharacterId; at: number }[] = [
  { champion: "pyranda", at: beat(28) },
  { champion: "voltkit", at: beat(29.5) },
  { champion: "cindrake", at: beat(31) },
];
export const SECONDS = beat(36);

/** The room's picture in the Reel (px), the poster round it. */
export const ROOM = { x: 0, y: 430, width: 1080, height: 980, edge: 8 };
/** The page that is filmed, in CSS px. */
export const SCALE = 1.25;
export const STAGE = {
  width: ROOM.width / SCALE,
  height: ROOM.height / SCALE,
  /** Where everybody's feet stand. */
  feet: 544,
};
/**
 * The camera for a party of 1 to 4: CSS px per unit of the den's drawing,
 * the floor under the feet, and a fighter's frame in the same units, as
 * the game lays them out on an 844 x 390 phone (docs/lobby-dens.md, "The
 * camera"). It pulls back as friends come, as the game's.
 */
export const VIEWS = [
  { scale: STAGE.width / 1000, floor: 540, frame: 393 },
  { scale: STAGE.width / 1125, floor: 575, frame: 380 },
  { scale: STAGE.width / 1270, floor: 590, frame: 368 },
  { scale: STAGE.width / 1420, floor: 600, frame: 358 },
];
