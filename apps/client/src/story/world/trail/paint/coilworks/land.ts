/**
 * Coilworks' trail (land.ts says what the two layers are): the comic's split
 * storm with the Conductor Ring on its rise far off; one night's walk from
 * Auntie Rinse's street over the depot's roof, through the dark after the
 * surge, past the tram, the works and the Magnet Yard, under the Ring's wall
 * and up its stair to its deck. Blue storm light in the west, yellow in the
 * east, everything wet.
 */
import { css, type Ctx } from "../../../../comic/scenery/paint/brush";
import { stormShade } from "../../../../comic/scenery/paint/coilworks-form";
import { COIL } from "../../../../comic/scenery/paint/coilworks-palette";
import { layGround } from "../laid-ground";
import type { TrailLand } from "../land";
import { contactShadows, paintProps } from "../prop-paint";
import { scatter } from "../scatter";
import { HORIZON_Y } from "../trail-camera";
import { SHOWN_H, TRAIL_H, type TrailFrame } from "../trail-frame";
import { placeScenes } from "../trail-placement";
import { road } from "../trail-road";
import { coversAt, zoneOf } from "../zones";
import { roofEdge, tramLine, worksHall } from "./built";
import { groundAt } from "./cover";
import { coilArcs, deckX, landingX, ringDeck } from "./deck";
import { greatStair, ringWall } from "./ring-wall";
import { coilworksRoad } from "./road-look";
import { houses, overheadLine, ROWS, stormSky } from "./town";
import { BACK_Y, coilworksZones, type Zone } from "./zones";
import { yardFence } from "./yard";

/**
 * The stretches with a street behind them, how far short of its ends it
 * stops, and how many of its houses have power: most in the west, none in
 * the dark street, half in the east.
 */
const STREETS: readonly {
  scene: Zone["scene"];
  inset: readonly [number, number];
  lit: number;
  /** Seen over a wall, from above: only the row behind shows. */
  below?: true;
}[] = [
  { scene: "coilworksStreet", inset: [-30, -20], lit: 0.86 },
  { scene: "neonRoof", inset: [20, 10], lit: 0.86, below: true },
  { scene: "darkStreet", inset: [-10, -20], lit: 0 },
  { scene: "tramDepot", inset: [20, -10], lit: 0.8 },
  { scene: "worksFloor", inset: [10, -10], lit: 0.55 },
  { scene: "magnetYard", inset: [10, 40], lit: 0.5 },
];

/** One row of every street's houses. */
function row(
  c: Ctx,
  zones: readonly Zone[],
  w: number,
  which: keyof typeof ROWS,
) {
  for (const { scene, inset, lit, below } of STREETS) {
    if (below && which === "front") continue;
    const z = zoneOf(zones, scene);
    if (z) houses(c, ROWS[which], [z.x0 + inset[0], z.x1 - inset[1]], w, lit);
  }
}

function ground(c: Ctx, frame: TrailFrame) {
  const { layout, w } = frame;
  const { placements } = placeScenes(frame);
  const zones = coilworksZones(frame);
  const at = (scene: Zone["scene"]) => zoneOf(zones, scene);
  const roof = at("neonRoof"),
    dark = at("darkStreet"),
    depot = at("tramDepot"),
    works = at("worksFloor"),
    yard = at("magnetYard"),
    gate = at("yardGate"),
    stair = at("ringStair"),
    deck = at("conductorRing");
  // The town ends at the Ring: past its barrier is only the storm.
  const edge = deck ? deckX(deck) + 4 : w;
  row(c, zones, w, "back");
  const laid = (x: number, y: number) => groundAt(zones, x, y);
  layGround(c, BACK_Y, edge, laid);
  if (deck) {
    // Under the deck's front the yard's ground runs on.
    c.save();
    c.beginPath();
    c.rect(0, deck.y + 60, w, TRAIL_H);
    c.clip();
    layGround(c, BACK_Y, w, laid);
    c.restore();
  }
  row(c, zones, w, "front");
  if (gate && stair) ringWall(c, gate, stair);
  if (roof) roofEdge(c, roof);
  road(c, layout.bends.slice(0, -1), w, coilworksRoad(zones));
  scatter(
    frame,
    placements,
    { n: 900, seed: 733, top: HORIZON_Y + 160 },
    (x, y, k, i) => {
      if (deck && x > landingX(deck) - 20) return;
      const [[cover]] = coversAt(zones, x, y);
      if (cover === "cinders") coilworksRoad(zones).litter(c, x, y, 2.4 * k, i);
    },
  );
  if (dark)
    overheadLine(c, [dark.x - 236, dark.x - 118, dark.x + 118], 486, 128, 20);
  if (depot) tramLine(c, depot);
  if (works) worksHall(c, works);
  if (yard) yardFence(c, yard);
  if (stair) greatStair(c, stair);
  if (deck) ringDeck(c, frame, deck);
  contactShadows(c, placements, stormShade);
  paintProps(c, placements);
  if (deck) coilArcs(c, placements);
  // The night deepens along the picture's foot.
  c.save();
  c.globalCompositeOperation = "source-atop";
  const foot = c.createLinearGradient(0, SHOWN_H - 110, 0, SHOWN_H);
  foot.addColorStop(0, css(COIL.night, 0));
  foot.addColorStop(1, css(COIL.night, 0.45));
  c.fillStyle = foot;
  c.fillRect(0, SHOWN_H - 110, w, 110);
  c.restore();
}

export const COILWORKS_LAND: TrailLand = { far: stormSky, ground };
