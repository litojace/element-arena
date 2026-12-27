/**
 * Orb Rush's gems: those lying on the court, and those a fighter carries in a
 * row under its feet. What they look like is the room's (GEM_LOOKS); where
 * they are and who has how many is the server's.
 */
import { CHARACTERS, type Fighter, type Snapshot } from "@arena/shared";
import type Phaser from "phaser";
import { stageGems, type GemLook } from "../story/stage-gems";
import { counterHeight, counterY, type CounterAt } from "./passive-marks";
import { hiddenFrom, type Viewer } from "./stealth";

type Pen = Phaser.GameObjects.Graphics;
type DrawGem = (g: Pen, x: number, y: number, r: number) => void;

/** Their sizes, by half their height: on the court, its glow, carried. */
const SIZE = { lying: 14, glow: 22, carried: 6 };
/** From one carried to the next, and the most drawn in the row. */
const APART = 9;
const MOST = 6;

/** A gem's shape, `r` tall each way from its middle. */
const diamond = (x: number, y: number, r: number) => [
  { x, y: y - r },
  { x: x + r * 0.7, y },
  { x, y: y + r },
  { x: x - r * 0.7, y },
];

/** The purple gem, its light edge `edge` thick. */
const gem =
  (edge: number): DrawGem =>
  (g, x, y, r) => {
    const shape = diamond(x, y, r);
    g.fillStyle(0xb06cff, 1).fillPoints(shape, true);
    g.lineStyle(edge, 0xf1e2ff, 0.9).strokePoints(shape, true);
  };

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
  gem: { glow: 0xc58cff, lying: gem(2), carried: gem(1) },
  pearl: {
    glow: 0xfdf6ee,
    lying: pearl,
    // Round, so wider than a gem as tall: smaller, or the row runs together.
    carried: (g, x, y, r) => pearl(g, x, y, r * 0.78),
  },
};

/** What a stage's gems are drawn with (outside the story: the purple gem). */
const lookOf = (stageId: string | undefined) => GEM_LOOKS[stageGems(stageId)];

/** The gems on the court at `time` ms, bobbing unless motion is reduced. */
export function drawLyingGems(
  g: Pen,
  gems: NonNullable<Snapshot["gems"]>,
  stageId: string | undefined,
  time: number,
  still: boolean,
) {
  const { glow, lying } = lookOf(stageId);
  const bob = still ? 0 : Math.sin(time / 200) * 3;
  for (const { x, y } of gems) {
    g.fillStyle(glow, 0.22).fillCircle(x, y + bob, SIZE.glow);
    lying(g, x, y + bob, SIZE.lying);
  }
}

/**
 * The gems a fighter carries, in a row under its feet: over its head its
 * nameplate hid them, and tall ears leave no room between. Under its
 * passive's counter, if it has one there.
 */
export function drawCarriedGems(
  g: Pen,
  viewer: Viewer,
  p: Fighter,
  at: CounterAt,
  stageId?: string,
) {
  if (hiddenFrom(viewer, p)) return;
  const n = Math.min(p.gems ?? 0, MOST);
  const above = counterHeight(CHARACTERS[p.character].passive);
  const y = counterY(at.feetY + above, SIZE.carried, at.echo);
  const { carried } = lookOf(stageId);
  for (let i = 0; i < n; i++)
    carried(g, at.x + (i - (n - 1) / 2) * APART, y, SIZE.carried);
}
