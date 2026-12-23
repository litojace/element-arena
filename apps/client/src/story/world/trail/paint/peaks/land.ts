/**
 * Candlewax Peaks' trail (land.ts says what the two layers are): the
 * comic's dusk over the volcanic field with its far cones; the climb from
 * Hearthhollow through the red canyon, past the Wish Wall and the grove, up
 * the High Steps to the Sky Terrace. The sun is low in the west, and it is
 * a little darker toward the Terrace.
 */
import { css, type Ctx } from "../../../../comic/scenery/paint/brush";
import { fallen } from "../../../../comic/scenery/paint/hearthhollow-woodpile";
import { DUSK } from "../../../../comic/scenery/paint/peaks-light";
import { boulder } from "../../../../comic/scenery/paint/peaks-rock";
import {
  farCone,
  lavaField,
  peaksDome,
  smokeBanks,
} from "../../../../comic/scenery/paint/peaks-sky";
import { rock } from "../../../../comic/scenery/paint/sandstorm-rock";
import type { TrailLand } from "../land";
import { contactShadows, paintProps } from "../prop-paint";
import { scatter } from "../scatter";
import { HORIZON_Y } from "../trail-camera";
import { SHOWN_H, TRAIL_H, type TrailFrame } from "../trail-frame";
import { placeScenes } from "../trail-placement";
import { road } from "../trail-road";
import { layGround } from "../laid-ground";
import { groundAt } from "./cover";
import { emberRain } from "./embers";
import { festivalRing, shutFlight, terraceStair } from "./high-steps";
import { peaksRoad } from "./road-look";
import { farSlope, slopes, wallShade } from "./slopes";
import { skyTerrace, stepsX } from "./terrace";
import { wishWall } from "./wish-wall";
import { coversAt, zoneOf } from "../zones";
import { BACK_Y, peaksZones, type Cover } from "./zones";

/** Thin smoke over the dusk: across, down, how long, how thick. */
const SMOKE = [
  [420, 120, 760, 16],
  [1180, 70, 900, 18],
  [2060, 150, 820, 15],
  [2700, 60, 700, 16],
  [3260, 128, 760, 18],
] as const;
/** The cones on the horizon: across, how wide, how tall, seed, haze. */
const CONES = [
  [340, 620, 112, 15, 0.62],
  [1240, 760, 138, 25, 0.58],
  [1700, 400, 62, 29, 0.74],
  [2480, 840, 150, 28, 0.54],
  [3240, 560, 104, 38, 0.64],
] as const;

function far(c: Ctx) {
  peaksDome(c, DUSK, HORIZON_Y);
  smokeBanks(c, SMOKE, DUSK, 31);
  for (const [x, w, h, seed, haze] of CONES)
    farCone(c, { x, foot: HORIZON_Y + 8, w, h, seed, far: haze }, DUSK);
  lavaField(
    c,
    TRAIL_H,
    [
      { from: 2280, to: 1900, seed: 3, w: 40 },
      { from: 2940, to: 3240, seed: 5, w: 34 },
    ],
    DUSK,
    HORIZON_Y,
  );
}

/** What lies about on each cover, `s` big: stones, or the grove's leaves. */
const LYING: Readonly<
  Record<Cover, (c: Ctx, x: number, y: number, s: number, seed: number) => void>
> = {
  flags: (c, x, y, s, seed) => boulder(c, x, y, s * 0.6, seed, DUSK),
  sand: (c, x, y, s, seed) => rock(c, x, y, s, seed, DUSK),
  ash: (c, x, y, s, seed) => boulder(c, x, y, s, seed, DUSK),
  leaves: (c, x, y, s, seed) => fallen(c, x, y, s * 1.2, seed, DUSK),
};

function ground(c: Ctx, frame: TrailFrame) {
  const { layout, w } = frame;
  const { placements } = placeScenes(frame);
  const zones = peaksZones(frame);
  const wall = zoneOf(zones, "wishWall"),
    ring = zoneOf(zones, "brazierRing"),
    stair = zoneOf(zones, "terraceStair"),
    deck = zoneOf(zones, "skyTerrace");
  // The mount ends at the Terrace: past its parapet is only the sky.
  const edge = deck ? stepsX(deck) + 60 : w;
  farSlope(c, edge - 40);
  slopes(c, zones);
  if (wall) wishWall(c, wall);
  const laid = (x: number, y: number) => groundAt(zones, x, y);
  layGround(c, BACK_Y, edge, laid);
  if (deck) {
    c.save();
    c.beginPath();
    c.rect(0, deck.y + 60, w, TRAIL_H);
    c.clip();
    layGround(c, BACK_Y, w, laid);
    c.restore();
  }
  for (const z of [wall, stair]) if (z) wallShade(c, z.x0 + 26, z.x1 - 26);
  road(c, layout.bends.slice(0, -1), w, peaksRoad(zones));
  for (const [n, seed, size] of [
    [150, 733, 4],
    [3400, 734, 5.5],
  ])
    scatter(
      frame,
      placements,
      { n, seed, top: HORIZON_Y + 150 },
      (x, y, k, i) => {
        if (deck && x > stepsX(deck) - 20) return;
        const [[cover]] = coversAt(zones, x, y);
        // The second, thicker fall is the grove's leaves alone.
        if (seed === 734 ? cover === "leaves" : cover !== "leaves")
          LYING[cover](c, x, y, size * k * (0.6 + (i % 5) * 0.16), seed + i);
      },
    );
  // What is built stands on it all, no stone of the slope on top.
  if (ring) shutFlight(c, ring);
  if (stair) terraceStair(c, stair);
  if (ring) festivalRing(c, ring);
  if (deck) skyTerrace(c, frame, deck, placements);
  contactShadows(c, placements);
  paintProps(c, placements);
  const embers = zoneOf(zones, "emberRain");
  if (embers) emberRain(c, embers);
  // Evening comes on toward the Terrace, and along the picture's foot.
  c.save();
  c.globalCompositeOperation = "source-atop";
  const dusk = c.createLinearGradient(w * 0.45, 0, w * 0.86, 0);
  dusk.addColorStop(0, css(DUSK.shade, 0));
  dusk.addColorStop(1, css(DUSK.shade, 0.16));
  c.fillStyle = dusk;
  c.fillRect(0, 0, w, TRAIL_H);
  const foot = c.createLinearGradient(0, SHOWN_H - 90, 0, SHOWN_H);
  foot.addColorStop(0, css(DUSK.shade, 0));
  foot.addColorStop(1, css(DUSK.shade, 0.3));
  c.fillStyle = foot;
  c.fillRect(0, SHOWN_H - 90, w, 90);
  c.restore();
}

export const PEAKS_LAND: TrailLand = { far, ground };
