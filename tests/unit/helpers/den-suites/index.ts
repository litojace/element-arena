// All that must be so in every den, on every stage the Lobby has shown.
import { vi } from "vitest";
import type { Den } from "../den-lives";
import { neverStill } from "./doings";
import { friendsComeIn } from "./friends";
import { getAbout } from "./minds";
import { opensWell } from "./openings";
import { drawnInOrder } from "./order";
import { livesAtEveryPace } from "./paces";

/** Minutes of life each: up to 11 s here, and CI takes twice as long. */
const LIMIT_MS = 60_000;

export function livesIn(den: Den) {
  vi.setConfig({ testTimeout: LIMIT_MS });
  opensWell(den);
  getAbout(den);
  friendsComeIn(den);
  neverStill(den);
  drawnInOrder(den);
  livesAtEveryPace(den);
}
