/**
 * Orb Rush's gems: those lying on the court, and those a fighter carries
 * over its head. What they look like is the room's (GEM_LOOKS); where they
 * are and who has how many is the server's.
 */
import type Phaser from "phaser";
import type { Snapshot } from "../../../../packages/shared/src/index";
import { stageGems, type GemLook } from "../story/stage-gems";
import { hiddenFrom, type Viewer } from "./stealth";

type Pen = Phaser.GameObjects.Graphics;
type DrawGem = (g: Pen, x: number, y: number, r: number) => void;

/** Their sizes, by half their height: on the court, its glow, carried. */
const SIZE = { lying: 14, glow: 22, carried: 6 };
/** The most drawn over one head, and how far apart. */
const CARRIED = { most: 6, apart: 9, up: 62 };

const diamond = (x: number, y: number, r: number) => [
  { x, y: y - r },
  { x: x + r * 0.7, y },
  { x, y: y + r },
  { x: x - r * 0.7, y },
];

/** A pearl, lit from the upper left like its picture in the comic. */
const pearl: DrawGem = (g, x, y, r) => {
  const ball = (dx: number, dy: number, size: number, color: number) =>
    g.fillStyle(color, 1).fillCircle(x + dx * r, y + dy * r, size * r);
  ball(0, 0, 0.9, 0x6b5560);
  ball(0, 0, 0.78, 0xd6bac4);
  ball(-0.08, -0.1, 0.66, 0xf3e4e3);
  ball(-0.18, -0.2, 0.44, 0xfdf6ee);
  ball(-0.32, -0.36, 0.16, 0xffffff);
};

const GEM_LOOKS: Record<
  GemLook,
  { glow: number; lying: DrawGem; carried: DrawGem }
> = {
  gem: {
    glow: 0xc58cff,
    lying: (g, x, y, r) => {
      g.fillStyle(0xb06cff, 1).fillPoints(diamond(x, y, r), true);
      g.lineStyle(2, 0xf1e2ff, 0.9).strokePoints(diamond(x, y, r), true);
    },
    carried: (g, x, y, r) =>
      g.fillStyle(0xb06cff, 1).fillPoints(diamond(x, y, r), true),
  },
  pearl: { glow: 0xfdf6ee, lying: pearl, carried: pearl },
};

/** Draw the round's gems at `time` ms, bobbing unless motion is reduced. */
export function drawRushGems(
  g: Pen,
  state: Pick<Snapshot, "gems" | "players" | "story">,
  viewer: Viewer,
  time: number,
  still: boolean,
) {
  const look = GEM_LOOKS[stageGems(state.story?.stageId)];
  const bob = still ? 0 : Math.sin(time / 200) * 3;
  for (const gem of state.gems ?? []) {
    const y = gem.y + bob;
    g.fillStyle(look.glow, 0.22).fillCircle(gem.x, y, SIZE.glow);
    look.lying(g, gem.x, y, SIZE.lying);
  }
  for (const p of state.players) {
    if (hiddenFrom(viewer, p)) continue;
    const n = Math.min(p.gems ?? 0, CARRIED.most);
    const first = p.x - ((n - 1) * CARRIED.apart) / 2;
    for (let i = 0; i < n; i++)
      look.carried(
        g,
        first + i * CARRIED.apart,
        p.y - CARRIED.up,
        SIZE.carried,
      );
  }
}
