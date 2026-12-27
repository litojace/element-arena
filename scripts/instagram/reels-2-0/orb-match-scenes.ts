/**
 * Orb Ball as the pitch's own four bots play it, with nobody else there
 * (owner, 26 Dec: "Làm trận thật giữa 4 bot đi, ko có người chơi"): real
 * stretches found by tools/orb-match-search.ts, played on from the moment
 * they were found at. Nothing in them is placed or nudged.
 */
import { readFileSync } from "node:fs";
import type { MatchMove } from "./match-camera";
import type { MatchState, PlazaScene } from "./plaza-scene";

const found = (seed: number): { open: MatchState; ball: [number, number][] } =>
  JSON.parse(
    readFileSync(
      new URL(`./orb-matches/seed-${seed}.json`, import.meta.url),
      "utf8",
    ),
  );

const real = (
  seed: number,
  seconds: number,
  match: MatchMove[],
): PlazaScene => {
  const { open, ball } = found(seed);
  return {
    seconds,
    warm: 2,
    tod: 0.42,
    seed: 3,
    pitch: true,
    clearSky: true,
    match: open,
    // (Whoever watches stands left of the pitch, off the picture.)
    look: { ball, match, y: 868, watchedFrom: [2280, 900] },
    people: [],
  };
};

/** Both goals, their colours and the board. */
const WIDE = 0.525;

export const ORB_MATCH_SCENES: Record<string, PlazaScene> = {
  // 2:2. Voltkit misses twice, has two saved, and Tidelotl wins it 3.3 s
  // after the last save.
  "match-101976": real(101976, 22.4, [
    { at: 0, zoom: WIDE, lean: 0.1 },
    // Cindrake's save (3.8).
    { at: 3, zoom: 0.61, lean: 0.4 },
    { at: 4.9, zoom: WIDE, lean: 0.15 },
    // Voltkit's second miss (9.1), then the ball rolls loose along the top
    // (to 11): out, both goals in.
    { at: 9.4, zoom: 0.51, lean: 0.1 },
    // The first wrestle for it (11.2 to 12.8).
    { at: 11, zoom: 0.68, lean: 0.45 },
    { at: 12.6, zoom: WIDE, lean: 0.2 },
    // Duskveil's save (16.5), its word, and the wrestle in midfield (to 19.2).
    { at: 15.7, zoom: 0.61, lean: 0.4 },
    { at: 17.7, zoom: 0.72, lean: 0.5 },
    // Out in time for the shot (19.3) and its goal (19.8).
    { at: 18.7, zoom: 0.58, lean: 0.35 },
    // The net, whoever scored and the board at 2:3.
    { at: 20.2, zoom: 0.66, on: [2145, 860] },
  ]),
};
