/**
 * How each champion makes a gesture (gestures.ts), in its own character: how
 * big its body goes, and how long it takes. Where its arms are built unlike
 * the others' (Mossloth's reach the floor), its own poses for them.
 */
import type { CharacterId } from "@arena/shared";
import { GESTURES, type Gesture, type GestureName } from "./gestures";

type OwnArms = Partial<Record<GestureName, Pick<Gesture, "front" | "side">>>;

export interface Manner {
  /** Of the body's usual angles. */
  big: number;
  /** Of the usual time. */
  slow: number;
  arms?: OwnArms;
  /** As it sits. */
  seated?: OwnArms;
}

/** Mossloth's, sitting: folded up before its belly. */
const SEATED_PAW = { upper: 58, fore: -78 };
/** Both of them, their claws clear of each other. */
const SEATED_PAIR = { upper: 76, fore: -70 };

const PLAIN: Manner = { big: 1, slow: 1 };
const MANNERS: Partial<Record<CharacterId, Manner>> = {
  // Quick, never quite still.
  voltkit: { big: 1.15, slow: 0.8 },
  coilemur: { big: 1.1, slow: 0.85 },
  astrabun: { big: 1.1, slow: 0.85 },
  // Shows off.
  tidefin: { big: 1.2, slow: 0.95 },
  pyranda: { big: 1.1, slow: 0.95 },
  cindrake: { big: 1.1, slow: 0.9 },
  // Shy: small and careful.
  lumoth: { big: 0.8, slow: 1.1 },
  duskveil: { big: 0.85, slow: 1.15 },
  // Calm.
  auralynx: { big: 0.75, slow: 1.2 },
  mystowl: { big: 0.8, slow: 1.1 },
  halcyra: { big: 0.9, slow: 1.05 },
  glacelle: { big: 0.7, slow: 1.1 },
  // Heavy.
  terradon: { big: 0.8, slow: 1.35 },
  wombolder: { big: 0.9, slow: 1.2 },
  pangrove: { big: 0.9, slow: 1.1 },
  // In no hurry at all.
  mossloth: {
    big: 0.85,
    slow: 1.7,
    arms: {
      think: {
        front: { lead: { upper: 50, fore: -35 } },
        side: { near: { upper: -10, fore: 68 } },
      },
      worry: {
        front: {
          lead: { upper: 50, fore: -35 },
          other: { upper: 50, fore: -35 },
        },
        side: { near: { upper: -10, fore: 68 } },
      },
      shy: {
        front: {
          lead: { upper: 50, fore: -35 },
          other: { upper: 50, fore: -35 },
        },
        side: { near: { upper: -10, fore: 68 } },
      },
      laugh: { front: { lead: { upper: 50, fore: -35 } } },
      // Any higher, its claws go behind its chin.
      wave: {
        front: GESTURES.wave.front,
        side: {
          ...GESTURES.wave.side,
          reach: { upper: 96, fore: 114, stretched: true },
          swings: { upper: 54, fore: 62, stretched: true },
        },
      },
    },
    // Its claws over its feet, not out from under them.
    seated: {
      think: { front: { lead: SEATED_PAW } },
      worry: { front: { lead: SEATED_PAIR, other: SEATED_PAIR } },
      shy: { front: { lead: SEATED_PAIR, other: SEATED_PAIR } },
      laugh: { front: { lead: SEATED_PAW } },
    },
  },
};

export const mannerOf = (id: CharacterId): Manner => MANNERS[id] ?? PLAIN;
