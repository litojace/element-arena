import type Phaser from "phaser";
import type { TrialRound } from "./asked";

/** A scene object, as far as a switch looks at it. */
export interface Drawn {
  type: string;
  depth: number;
  visible: boolean;
  texture?: { key: string };
}
export interface TrialSwitch {
  id: string;
  /** The table's words: what the battle went without. */
  label: string;
  /** Court objects left undrawn. */
  hides?: (object: Drawn) => boolean;
  /** Page elements over the canvas drawn another way, or not (battle-trial.ts,
   * PAGE_RULES). */
  page?: "all" | "plates" | "sweeps" | "names";
  /** Canvas pixels per CSS pixel. */
  density?: number;
  freshBuffers?: boolean;
  /** The floor marks as pictures (battle/floor-marks.ts). */
  markPictures?: boolean;
}

/** Glows, smoke and an ultimate's dimming (fx-engine.ts). */
const LIGHT = new Set(["fx-glow", "fx-vignette"]);

/** Mends that look the same, alone and together, against the whole page gone:
 * what the owner's Moto left in question on 25 Dec 2026. */
const MENDS: readonly TrialSwitch[] = [
  { id: "page", label: "no page over canvas", page: "all" },
  {
    id: "mends",
    label: "all three mends",
    freshBuffers: true,
    markPictures: true,
    page: "plates",
  },
  // A plate's glow is drawn off-screen and blurred anew in every frame.
  { id: "plates", label: "name plates' glow kept", page: "plates" },
  { id: "buffers", label: "fresh vertex buffers", freshBuffers: true },
  { id: "marks", label: "floor marks as pictures", markPictures: true },
  {
    id: "canvas",
    label: "fresh buffers + marks",
    freshBuffers: true,
    markPictures: true,
  },
];
/** Whole parts of the battle left out. */
const PARTS: readonly TrialSwitch[] = [
  // A cooling button paints the touch controls again at every tick.
  { id: "sweeps", label: "no cooldown sweeps", page: "sweeps" },
  { id: "density", label: "density 1", density: 1 },
  { id: "fighters", label: "no fighters, pets", hides: isFighter },
  {
    id: "light",
    label: "no glow, smoke, dimming",
    hides: (o) => !!o.texture && LIGHT.has(o.texture.key),
  },
  {
    id: "lines",
    label: "no rings, auras, shapes",
    hides: (o) => o.type === "Graphics",
  },
  { id: "names", label: "no names, health bars", page: "names" },
  { id: "court", label: "no court picture", hides: (o) => o.depth <= -10 },
  {
    id: "particles",
    label: "no particles",
    hides: (o) => o.type === "ParticleEmitter",
  },
  { id: "empty", label: "nothing on the canvas", hides: () => true },
];

export const switchesFor = (round: TrialRound): readonly TrialSwitch[] =>
  round === "all" ? [...MENDS, ...PARTS] : MENDS;

function isFighter(o: Drawn) {
  return o.type === "Container" || !!o.texture?.key.startsWith("pet-art-");
}

/**
 * Leaves the objects `hides` names out of one paint: call before it, and
 * what it returns after. The game itself never sees them gone.
 */
export function leaveOut(
  objects: readonly Drawn[],
  hides: ((object: Drawn) => boolean) | undefined,
) {
  const gone = hides ? objects.filter((o) => o.visible && hides(o)) : [];
  for (const o of gone) o.visible = false;
  return () => {
    for (const o of gone) o.visible = true;
  };
}

export const sceneObjects = (game: Phaser.Game) =>
  (game.scene.scenes[0]?.children.list ?? []) as unknown as Drawn[];
