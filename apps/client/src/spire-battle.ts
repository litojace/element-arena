/**
 * The Spire in battle (client): the harmless violet rings where Echoes are
 * about to appear, the HUD line ("Floor 7 · Wave 2/3 · 2 Echoes") and the
 * callout. The overlay cards (briefing, blessings, results) are in
 * spire-ui.ts.
 */
import type Phaser from "phaser";
import type { Snapshot } from "@arena/shared";
import { CHARACTERS } from "@arena/shared";
import {
  SPIRE_ELITE_MECHANICS,
  SPIRE_FLOORS,
  SPIRE_PARTY,
  SPIRE_ZONES,
  spireWaves,
  type SpireFloor,
  type SpireZone,
} from "../../../packages/shared/src/spire";
import { t } from "./i18n";
import { ECHO_SKILL_COLOR } from "./spire-art";
import {
  spireAscendantName,
  spireEliteName,
  spireFloorName,
  spireMechanicBorrowed,
  spireMechanicCue,
} from "./spire-words";

/** A ring where an Echo is about to step out (harmless: a heads-up). */
export function drawSpireCourt(
  g: Phaser.GameObjects.Graphics,
  state: Snapshot,
  reduced = false,
) {
  const s = state.raid?.spire;
  if (!s) return;
  for (const spawn of s.spawns) {
    const left = Math.max(0, spawn.at - state.time);
    const progress = Math.max(
      0,
      Math.min(1, 1 - left / SPIRE_PARTY.materialise),
    );
    const pulse = reduced ? 1 : 0.8 + Math.sin(state.time * 10) * 0.2;
    g.fillStyle(ECHO_SKILL_COLOR, 0.12 * pulse).fillEllipse(
      spawn.x,
      spawn.y + 18,
      96,
      40,
    );
    g.lineStyle(3, ECHO_SKILL_COLOR, 0.85).strokeEllipse(
      spawn.x,
      spawn.y + 18,
      96,
      40,
    );
    // It fills as the Echo takes shape.
    g.lineStyle(4, 0xe6dcff, 0.9)
      .beginPath()
      .arc(
        spawn.x,
        spawn.y - 46,
        14,
        -Math.PI / 2,
        -Math.PI / 2 + progress * Math.PI * 2,
        false,
      )
      .strokePath();
    g.fillStyle(CHARACTERS[spawn.character].color, 0.9).fillCircle(
      spawn.x,
      spawn.y - 46,
      6,
    );
  }
}

/** "Floor 7 · Wave 2/3 · 2 Echoes" (the elite: its name). */
export function spireHudLine(state: Snapshot) {
  const s = state.raid?.spire;
  if (!s) return "";
  if (s.kind === "elite") return t("spire.hud.elite", { floor: s.floor });
  const echoes = s.echoesLeft;
  return t(echoes === 1 ? "spire.hud.wave.one" : "spire.hud.wave.other", {
    floor: s.floor,
    wave: Math.max(1, s.wave),
    waves: s.waves,
    n: echoes,
  });
}
/** "Wave 2/3": what the floor bar on a wave floor counts. */
export function spireWaveLabel(state: Snapshot) {
  const s = state.raid?.spire;
  if (!s || !s.waves) return "";
  return t("spire.hud.waveLabel", {
    wave: Math.min(s.waves, Math.max(1, s.wave)),
    waves: s.waves,
  });
}
/**
 * Share of the floor beaten: each wave is an equal slice of the bar, filled
 * as its Echoes fall (waves before this one, and this one's fallen). Full
 * only when the floor is cleared: the last Echo of the last wave fell.
 */
export function spireFloorProgress(state: Snapshot) {
  const s = state.raid?.spire;
  if (!s || !s.waves) return 0;
  if (s.clearedAt !== undefined) return 100;
  // The floor's waves as the server spawns them (a big party has one more).
  const waves = spireWaves(s.floor, Math.max(1, state.raid?.partySize ?? 1));
  const size = Math.max(1, waves[Math.max(0, s.wave - 1)]?.length ?? 1);
  const fallen = Math.max(0, Math.min(1, 1 - s.echoesLeft / size));
  const done = Math.max(0, s.wave - 1) + fallen;
  // Never full before the server says the floor is cleared.
  return Math.max(0, Math.min(99.5, (done / s.waves) * 100));
}
/** The callout under the Spire's HUD. */
export function spireCue(state: Snapshot) {
  const r = state.raid!,
    s = r.spire!;
  const f = SPIRE_FLOORS[s.floor];
  const zone = f && SPIRE_ZONES[f.zone];
  // The boss's name as players read it (the server sends the English).
  const boss =
    zone && r.name === zone.ascendant ? spireAscendantName(zone) : r.name;
  if (s.clearedAt !== undefined)
    return s.kind === "boss"
      ? t("spire.cue.bossCleared", { boss, floor: s.floor })
      : t("spire.cue.cleared", { floor: s.floor });
  if (state.phase !== "playing")
    return f ? spireFloorName(f, zone) : t("spire.name");
  if (s.kind === "elite") {
    if (r.staggerUntil > state.time) return t("spire.cue.reels");
    const id = SPIRE_FLOORS[s.floor]?.elite?.mechanic ?? "eruption";
    const m = SPIRE_ELITE_MECHANICS[id];
    // (Polarity's countdown is its marks: they stay up after the warning.)
    if (
      r.warnings.some((w) => w.kind === m.attack) ||
      r.bubbles?.length ||
      r.polarities?.some((q) => !q.cancelled)
    )
      return spireMechanicCue(id);
    return t("spire.cue.borrowed", { borrowed: spireMechanicBorrowed(id) });
  }
  // "Shh" opens with no wave in it yet: nothing to say of one.
  if (state.story?.shy && !s.wave) return r.message;
  if (s.spawns.length) return t("spire.cue.spawning");
  if (!s.echoesLeft && s.wave < s.waves) return t("spire.cue.waveBeaten");
  return f && zone ? spireServerLine(r.message, f, zone) : r.message;
}
/**
 * The server's Spire lines (apps/server/src/spire.ts) in the player's
 * language: the server writes them in English, so each is recognised by its
 * exact words for this floor. Any other line (a raid boss's) shows as sent.
 */
function spireServerLine(message: string, f: SpireFloor, zone: SpireZone) {
  const floor = f.floor,
    name = spireFloorName(f, zone);
  if (message === `The Spire · Floor ${floor}: ${f.name}`)
    return t("spire.cue.climbFloor", { floor, name });
  if (message === `Floor ${floor}: ${f.name}`)
    return t("spire.cue.floor", { floor, name });
  if (message === `Floor ${floor}: ${zone.ascendant} waits at the top.`)
    return t("spire.cue.waits", { floor, boss: spireAscendantName(zone) });
  if (f.elite && message === `${f.elite.name} calls for help!`)
    return t("spire.cue.help", { name: spireEliteName(f.elite) });
  return message;
}
