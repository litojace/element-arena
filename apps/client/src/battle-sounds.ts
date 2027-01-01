import type { GameEvent } from "@arena/shared";
import type { RoundOutcome } from "./battle/round-outcome";
import type { HazardId } from "./game-audio/court-sounds";
import type { FightSoundId } from "./game-audio/fight-sounds";
import type { RecordedSound } from "./game-audio/game-audio";
import type { MatchSoundId } from "./game-audio/match-sounds";
import type { Lane } from "./game-audio/mix-bus";
import type { SfxRecipe } from "./sfx";
import {
  castRecipe,
  castRecipeOf,
  CHIP_DAMAGE,
  CUES,
  hitRecipe,
  skillSound,
  type CueId,
  type HitRole,
} from "./sfx-recipes";

/**
 * Who gives way when many sound at once: 1, other players' (dropped first);
 * 2, yours, or about you; 3, what you must hear (a hit on you, a boss's
 * warning), which always finds a voice free.
 */
export type SoundPriority = 1 | 2 | 3;

/** One sound to play: what, how loud, where, and how often at most. */
export interface SoundCall {
  recipe: SfxRecipe;
  /** Sounds sharing a key play at most once per `gap` seconds. */
  key: string;
  gap: number;
  volume: number;
  pan: number;
  priority: SoundPriority;
  /**
   * Its recordings, played together instead of the recipe once they are
   * decoded, `volume` times their own level.
   */
  recorded?: { sounds: readonly RecordedSound[]; volume: number };
  /** Its lane of the mix, when not its priority's (game-audio/mix-bus.ts). */
  lane?: Lane;
  /** A little random pitch, so repeated casts and hits don't sound stamped. */
  vary: boolean;
  /** Its pitch against its own, as a ratio (2: an octave up): 1 unless given. */
  pitch?: number;
  /** Fall silent this long after it starts (s): somebody stopped it. */
  cut?: number;
  /** From `cut` it dies away over this long (s): at once unless given. */
  cutFade?: number;
}
/** Where you are and which casts already sounded on the key press. */
export interface SoundView {
  me?: string | null;
  x?: number;
  y?: number;
  /** This cast or dash was played on the press (cast-prediction.ts). */
  echo?: boolean;
  /** In a raid: the party's hits on the boss are not yours to hear. */
  raid?: boolean;
  /** How the round that just ended went for you. */
  round?: RoundOutcome;
}
/** Other players' casts sit under yours, and fade a little with distance. */
export const OTHERS_VOLUME = 0.42;
/** The arena's middle, for a spectator (the round event's spot). */
const MIDDLE = { x: 800, y: 450 };
/** Others' hits, against yours. */
const OTHERS_HIT = 0.5;
/** A hit this big has weight (Boulder Swipe's 15): another, louder sound. */
export const HEAVY_DAMAGE = 15;
/** The cues with a recording, and which. */
const RECORDED_CUES: Partial<Record<CueId, RecordedSound>> = {
  dash: { sheet: "fight", part: "dash" },
  jump: { sheet: "fight", part: "jump" },
  land: { sheet: "fight", part: "land" },
  count: { sheet: "fight", part: "count" },
  go: { sheet: "fight", part: "go" },
  "ult-ready": { sheet: "fight", part: "ult-ready" },
  "ex-armed": { sheet: "fight", part: "ex-armed" },
  ui: { sheet: "menus", part: "tap" },
};
/** A skill's later pulses: a short shot of its element, made once per skill. */
const bursts = new Map<string, SfxRecipe>();

export function cueCall(id: CueId, volume = 1): SoundCall {
  const recorded = RECORDED_CUES[id];
  return {
    recipe: CUES[id],
    recorded: recorded && { sounds: [recorded], volume },
    key: `cue:${id}`,
    gap: id === "ui" ? 0.04 : 0.08,
    volume,
    pan: 0,
    priority: 2,
    vary: false,
  };
}
/** Your own cast, played on the key press (before the server's echo). */
export function ownCastCall(abilityId: string, me: string): SoundCall | null {
  const recipe = castRecipeOf(abilityId);
  if (!recipe) return null;
  return {
    recipe,
    key: `cast:${me}`,
    gap: 0.06,
    volume: 1,
    pan: 0,
    priority: 2,
    lane: "skills",
    vary: true,
  };
}

/**
 * Where a sound at `at` is heard from: its side (-0.6 to 0.6), and how near
 * (1 beside you, 0.5 across the court). A spectator listens in the middle.
 */
export function heardAt(
  at: { x: number; y: number },
  ear: { x?: number; y?: number },
) {
  const dx = at.x - (ear.x ?? MIDDLE.x),
    dy = at.y - (ear.y ?? MIDDLE.y);
  return {
    pan: Math.max(-1, Math.min(1, dx / 700)) * 0.6,
    near: 1 - Math.min(1, Math.hypot(dx, dy) / 1400) * 0.5,
  };
}

/** The sound of a battle event for this player, or null for silence. */
export function eventSound(
  event: GameEvent,
  view: SoundView,
): SoundCall | null {
  const mine = !!view.me && event.owner === view.me;
  const { pan, near } = heardAt(event, view);
  const call = (
    recipe: SfxRecipe,
    key: string,
    gap: number,
    volume: number,
    priority: 1 | 2,
    vary = true,
  ): SoundCall => ({ recipe, key, gap, volume, pan, priority, vary });
  switch (event.kind) {
    case "cast":
    case "beam": {
      if (mine && view.echo) return null;
      const recipe = event.abilityId ? castRecipeOf(event.abilityId) : null;
      if (!recipe) return null;
      // A beam follows its cast: it sounds only if the cast didn't just now.
      const gap = event.kind === "beam" ? 0.3 : 0.06;
      const cast = mine
        ? call(recipe, `cast:${event.owner}`, gap, 1, 2)
        : call(recipe, `cast:${event.owner}`, gap, OTHERS_VOLUME * near, 1);
      return { ...cast, lane: "skills" };
    }
    case "hit":
      return hitCall(event, view, { pan, near });
    case "burst": {
      // Your skill going off again (a field's pulse, a landing, a pound).
      if (!mine) return null;
      const id = event.abilityId ?? "";
      if (id === "gem-bank") return matchCall("heal", "gem-bank");
      let recipe = bursts.get(id);
      if (!recipe) {
        const skill = skillSound(id);
        recipe = castRecipe(
          { element: skill?.ability.element ?? "", kind: "projectile" },
          "basic",
          skill?.voice,
        );
        bursts.set(id, recipe);
      }
      return call(recipe, `burst:${id}`, 0.15, 0.45, 2);
    }
    case "dash":
      return mine && !view.echo ? cueCall("dash") : null;
    case "jump":
    case "land":
      return mine ? cueCall(event.kind) : null;
    case "heal":
      return mine ? matchCall("heal", healPart(event, view)) : null;
    case "orb":
      // Somebody's own: a feather or a bolt that charged them.
      if (event.owner) return mine ? matchCall("heal", "energy") : null;
      return { ...matchCall("orb", orbPart(event), 0.6 * near), pan };
    case "round":
      return matchCall(
        "round",
        `round-${view.round?.went ?? "won"}`,
        view.round?.last ? LAST_ROUND : 1,
      );
    case "hazard":
      return hazardCall(event.abilityId, { pan, near });
    default:
      // Projectile ends and raid impacts sound through hits and the boss's cues.
      return null;
  }
}

/** A cue with a recording in the match's sheet. */
const matchCall = (cue: CueId, part: MatchSoundId, volume = 1): SoundCall => ({
  ...cueCall(cue, volume),
  recorded: { sounds: [{ sheet: "match", part }], volume },
});
/** Under the result's song, which comes in with it. */
const LAST_ROUND = 0.5;
/** The colour the server gives an energy orb (simulation.ts). */
const ENERGY_ORB = 0xffd166;
function orbPart(event: GameEvent): MatchSoundId {
  if (event.abilityId === "gem") return "gem";
  return event.color === ENERGY_ORB ? "orb-energy" : "orb";
}
function healPart(event: GameEvent, view: SoundView): MatchSoundId {
  if (event.abilityId === "gem-pickup") return "gem-pickup";
  if (event.abilityId === "energy-orb") return "energy";
  // A raid's puzzle solved heals nothing.
  return view.raid && !event.value ? "step" : "heal";
}

/** A court's hazard goes off (its warning: game-audio/hazard-audio.ts). */
const HAZARDS: Record<HazardId, CueId> = {
  vent: "hazard-vent",
  pool: "hazard-pool",
  // Synthesized, a rail borrows the burner's.
  rail: "hazard-vent",
  wind: "hazard-wind",
  wall: "hazard-wall",
};
function hazardCall(
  abilityId = "",
  { pan, near }: { pan: number; near: number },
): SoundCall {
  const id = abilityId.replace("hazard-", "");
  const hazard = Object.hasOwn(HAZARDS, id) ? (id as HazardId) : "vent";
  const volume = 0.8 * near;
  return {
    recipe: CUES[HAZARDS[hazard]],
    // One goes off every few seconds somewhere: across the court, hardly heard.
    recorded: {
      sounds: [{ sheet: "courts", part: hazard }],
      volume: 0.8 * near ** 3,
    },
    key: `hazard:${hazard}`,
    gap: 0.2,
    volume,
    pan,
    priority: 1,
    vary: false,
  };
}

/** A hit's sound for this player: who is hit, by whom, and how hard. */
function hitCall(
  event: GameEvent,
  view: SoundView,
  { pan, near }: { pan: number; near: number },
): SoundCall | null {
  const role: HitRole =
    view.me && event.target === view.me
      ? "taken"
      : view.me && event.source === view.me
        ? "dealt"
        : "other";
  const damage = event.value ?? 0,
    miss = !!event.miss;
  // In a raid a fall and a win have sounds of their own (raid-audio.ts).
  const ko = !!event.ko && !view.raid;
  // Burns and other ticks repeat: you hear those on you, at most one a beat
  // (a field's own sound says the rest).
  const chip = damage < CHIP_DAMAGE && !event.ko && !miss;
  if (chip && role !== "taken") return null;
  if (role === "other" && view.raid) return null;
  const parts = [hitPart(role, { damage, ko, miss })];
  if (role !== "other" && !miss && !ko) {
    if (event.combo) parts.push("combo");
    if (event.ambush) parts.push("ambush");
  }
  return {
    recipe: hitRecipe({
      role,
      damage,
      element: skillSound(event.abilityId)?.ability.element,
      ko: !!event.ko,
      miss,
      combo: !!event.combo,
      ambush: !!event.ambush,
    }),
    // A tick stays a tiny synthesized one.
    recorded: chip
      ? undefined
      : {
          sounds: parts.map((part) => ({ sheet: "fight", part })),
          volume:
            role === "other" ? near : role === "taken" ? weight(damage) : 1,
        },
    key: `hit:${event.target ?? ""}${chip ? ":chip" : ""}`,
    gap: chip ? 0.12 : 0.03,
    volume: role === "other" ? OTHERS_HIT * near : 1,
    pan,
    priority:
      role === "taken" && !chip ? 3 : role === "other" && !event.ko ? 1 : 2,
    vary: true,
  };
}
/** A hit on you: a poke 2.5 dB under the usual, a big one 1 dB over. */
const weight = (damage: number) =>
  0.6 + 0.4 * Math.max(0.35, Math.min(1.3, damage / 22));
function hitPart(
  role: HitRole,
  hit: { damage: number; ko: boolean; miss: boolean },
): FightSoundId {
  if (hit.miss) return "miss";
  if (hit.ko)
    return role === "dealt"
      ? "ko-yours"
      : role === "taken"
        ? "ko-you"
        : "ko-other";
  if (role === "taken") return "taken";
  if (role === "other") return "others";
  return hit.damage >= HEAVY_DAMAGE ? "land-heavy" : "land-light";
}
