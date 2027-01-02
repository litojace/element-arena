import {
  CHARACTERS,
  hazardIn,
  shiftingRisesIn,
  shiftingUp,
  windBlowing,
  type CourtLayout,
  type Fighter,
  type Hazard,
  type Snapshot,
} from "../../../../packages/shared/src/index";
import { neededFighters, type FighterLook } from "../animation/fighter-loading";
import { reducedMotion, state } from "../app/app-state";
import { courtClock } from "./court-clock";
import { fighterSkillColor } from "../skins/skin-art";
import { ECHO_SKILL_COLOR } from "../spire-art";
import type { Performer } from "../rehearsal/effect-rehearsal";
import { windChevrons } from "../wind-band";

/*
 * What the battle scene draws from a snapshot, outside ArenaScene itself
 * (docs/code-health-plan.md, step C3): which champions a battle needs and
 * how they look, fighters' depth and skill colours, the court's clock, and
 * the court's live layers (wind, shifting ground, hazards) and the combo
 * mark. Moved out of main.ts as they were; they read the shared state
 * (app/app-state.ts) as live imports.
 */

/**
 * The champions a battle needs loaded: those on the court, and a Spire
 * climb's whole roster (its Echoes appear mid-fight, their art must not).
 */
export function sceneFighters(s: Snapshot) {
  return neededFighters([
    ...s.players,
    ...(s.raid?.spire?.roster ?? []).map((character) => ({ character })),
  ]);
}
/** A fighter whose rig the battle draws. */
export type LookedFighter = Pick<
  Fighter,
  "id" | "character" | "championLooks" | "raidBoss" | "body"
>;
/** A champion's own rig, pet and ground: not a boss, nor a story's body. */
export const drawnAsChampion = (p: Pick<Fighter, "raidBoss" | "body">) =>
  !p.raidBoss && !p.body;
/** The Shop skin a fighter's rig wears (as its pose does), or none. */
export function lookOf(p: Pick<Fighter, "character" | "championLooks">) {
  return p.championLooks?.[p.character] ?? null;
}
/**
 * The looks a battle draws: sceneFighters, each in its skin. Not a raid
 * boss's seat: the boss is drawn from its own art (a seat on "terradon",
 * apps/server/src/raid.ts), and its rig was 68 textures, 4.2 MB, in every
 * raid that nothing showed (26 Nov 2026). Nor a story's body that isn't a
 * champion (story/bodies/).
 */
export function sceneLooks(s: Snapshot): FighterLook[] {
  return [
    ...s.players
      .filter(drawnAsChampion)
      .map((p) => ({ character: p.character, look: lookOf(p) })),
    // A Spire climb's Echoes appear mid-fight, in the champion's own look.
    ...(s.raid?.spire?.roster ?? []).map((character) => ({
      character,
      look: null,
    })),
  ];
}
/**
 * The champions whose skill sounds a battle needs, each once: those whose art
 * it draws, so a climb's Echoes have theirs decoded before the fight too.
 */
export const soundedChampions = (s: Snapshot) => [
  ...new Set(sceneLooks(s).map((look) => look.character)),
];
/** A fighter's skill colour: a worn skin's, or the Echoes' violet. */
export function skillColorOf(p: Fighter) {
  return p.echo ? ECHO_SKILL_COLOR : fighterSkillColor(p);
}
type Blow = Pick<Snapshot["events"][number], "source" | "owner">;
/** Who dealt a blow: a hit names them as its source, never as its owner. */
export const dealerOf = (hit: Blow, fighters: readonly Fighter[] = []) =>
  fighters.find((p) => p.id === (hit.source ?? hit.owner));
/** A blow's skill colour, by who dealt it. */
export function hitSkillColor(hit: Blow, fighters?: readonly Fighter[]) {
  const by = dealerOf(hit, fighters);
  return by && skillColorOf(by);
}
/** What all its moves are drawn in: that colour, or its champion's own. */
export function moveColorOf(p: Fighter) {
  return skillColorOf(p) ?? CHARACTERS[p.character].color;
}
/** When a match's effects are rehearsed: all but the fight. The training
 *  match has no phase before it: it loads with its time held. */
export const rehearses = (s: Snapshot) =>
  s.phase === "briefing" ||
  s.phase === "countdown" ||
  s.phase === "intermission" ||
  !!s.practice ||
  !!s.training?.held;
/** Whose effects a match may show, in which colours, each once. */
export function performers(s: Snapshot): Performer[] {
  const all = [
    ...s.players
      .filter((p) => !p.raidBoss)
      .map((p) => ({ champion: p.character, color: moveColorOf(p) })),
    // A Spire climb's Echoes cast in their own colour.
    ...(s.raid?.spire?.roster ?? []).map((champion) => ({
      champion,
      color: ECHO_SKILL_COLOR,
    })),
  ];
  return [
    ...new Map(all.map((by) => [`${by.champion} ${by.color}`, by])).values(),
  ];
}
/** Floors are baked at 2x on dense screens so they stay sharp when zoomed. */
/**
 * Depth for things standing on the court: a narrow band around the rigs'
 * usual depth (2), ordered by ground y, so effects drawn above (3+) and
 * floor marks below (<1) keep their places.
 */
export function fighterDepth(y: number) {
  return 2 + y / 10000;
}
/**
 * Floor (and court block) pixels per world pixel: the battle canvas's own
 * density, in quarter steps. A phone's camera zooms in at most 1.2× (PHONE_PVP_ZOOM) on a
 * screen at most ~930 CSS px wide, so the court never needs more texels than
 * that; a flat 2× cost an iPhone two 23 MB copies of a 3200×1800 floor.
 */
/** The battle canvas's background, where nothing is painted (the scene sets it at create). */
export const ARENA_BACKGROUND = "#142746";
/** Seconds into the live round on the server's clock (-1 when not live). */
export function arenaClock() {
  return state ? courtClock(state) : -1;
}
/** The moving parts of an arena: the shifting block and hazard telegraphs. */
/**
 * A sand band: dust gathers in its strip with arrows the way it will blow,
 * then streaks of sand race along it while it blows.
 */
function drawWind(
  g: Phaser.GameObjects.Graphics,
  h: Hazard,
  t: number,
  time: number,
) {
  const r = h.rect;
  if (!r || !h.push) return;
  const dir = Math.sign(h.push.x) || 1;
  const sand = 0xe0a060,
    light = 0xf6dcae;
  const chevrons = (alpha: number, shift: number) => {
    g.lineStyle(4, light, alpha);
    const cy = r.y + r.h / 2;
    for (const cx of windChevrons(r, shift)) {
      g.beginPath();
      g.moveTo(cx - dir * 14, cy - 16);
      g.lineTo(cx + dir * 6, cy);
      g.lineTo(cx - dir * 14, cy + 16);
      g.strokePath();
    }
  };
  if (windBlowing(h, t)) {
    const since = (t - h.offset) % h.period,
      fade = Math.max(
        0,
        Math.min(1, since / 0.25, ((h.blow ?? 0) - since) / 0.4),
      );
    // Blowing reads at least as clearly as the warning did: the strip stays
    // filled and edged while it carries anyone in it.
    g.fillStyle(sand, 0.3 * fade).fillRect(r.x, r.y, r.w, r.h);
    g.lineStyle(2, light, 0.55 * fade).strokeRect(r.x, r.y, r.w, r.h);
    const speed = Math.abs(h.push.x) * 2.2;
    for (let i = 0; i < 26; i++) {
      const lane = r.y + 8 + ((i * 37) % (r.h - 16)),
        len = 40 + ((i * 53) % 60);
      const off = reducedMotion
        ? (i * 151) % r.w
        : (i * 151 + (time / 1000) * speed * (0.7 + (i % 3) * 0.2)) % r.w;
      const head = dir > 0 ? r.x + off : r.x + r.w - off;
      const tail = Math.max(r.x, Math.min(r.x + r.w, head - dir * len));
      g.lineStyle(2 + (i % 2), light, 0.75 * fade).lineBetween(
        head,
        lane,
        tail,
        lane,
      );
    }
    chevrons(
      0.55 * fade,
      reducedMotion ? 0 : ((time / 1000) * speed * dir + r.w * 4) % (r.w - 60),
    );
    return;
  }
  const next = hazardIn(h, t);
  if (next > h.warn) return;
  // Dust rising: the strip fills and its arrows show which way it will blow.
  const k = 1 - next / h.warn;
  const flicker = reducedMotion
    ? 1
    : 0.8 + 0.2 * Math.sin(time / (90 - 50 * k));
  g.fillStyle(sand, (0.08 + 0.16 * k) * flicker).fillRect(r.x, r.y, r.w, r.h);
  g.lineStyle(2, light, 0.3 + 0.5 * k).strokeRect(r.x, r.y, r.w, r.h);
  chevrons(0.25 + 0.6 * k, 0);
}

export function drawArenaLive(
  g: Phaser.GameObjects.Graphics,
  /** The court being played (the state's own, see layoutOf). */
  arena: CourtLayout,
  t: number,
  time: number,
  /** On a painted court the risen block is its own picture (see updateBlocks). */
  painted = false,
) {
  const wobble = reducedMotion ? 0 : Math.sin(time / 40) * 2;
  if (arena.shifting) {
    const r = arena.shifting.rect;
    if (shiftingUp(arena, t)) {
      if (painted) {
        // Nothing to draw: the block picture stands in its pit.
      } else {
        g.fillStyle(0x10170f, 0.35).fillEllipse(
          r.x + r.w / 2 + 10,
          r.y + r.h + 6,
          r.w + 40,
          34,
        );
        g.fillStyle(0x7f6f55).fillRoundedRect(r.x, r.y, r.w, r.h, 12);
        g.fillStyle(0x968566).fillRoundedRect(
          r.x + 5,
          r.y + 5,
          r.w - 10,
          r.h - 22,
          9,
        );
        g.fillStyle(0xc9b892).fillRoundedRect(
          r.x + 6,
          r.y + 4,
          r.w - 12,
          22,
          8,
        );
        g.lineStyle(2, 0x5e523d, 0.8)
          .lineBetween(r.x + 20, r.y + 40, r.x + 34, r.y + 66)
          .lineBetween(r.x + 34, r.y + 66, r.x + 26, r.y + 86);
      }
    } else {
      const rising = shiftingRisesIn(arena, t);
      if (t >= 0 && rising <= arena.shifting.warn) {
        // About to rise: rumbling outline and dust.
        const a = 0.5 + 0.4 * Math.sin(time / 60);
        g.lineStyle(4, 0xffd65b, a).strokeRoundedRect(
          r.x + wobble,
          r.y,
          r.w,
          r.h,
          12,
        );
        g.fillStyle(0xc9b892, 0.25).fillRoundedRect(r.x, r.y, r.w, r.h, 12);
      }
    }
  }
  if (t < 0) return;
  for (const h of arena.hazards) {
    if (h.kind === "wind") {
      drawWind(g, h, t, time);
      continue;
    }
    const next = hazardIn(h, t);
    if (next > h.warn) continue;
    const k = 1 - next / h.warn; // 0 → 1 as it fires
    const strip = h.rect;
    if (strip) {
      // A rail about to zap: its strip charges up, flickering faster.
      const flicker = reducedMotion
        ? 1
        : 0.75 + 0.25 * Math.sin(time / (70 - 40 * k));
      g.fillStyle(0x7df9ff, (0.14 + 0.3 * k) * flicker).fillRect(
        strip.x - 6,
        strip.y - 6,
        strip.w + 12,
        strip.h + 12,
      );
      g.lineStyle(3, 0x7df9ff, 0.55 + 0.45 * k).strokeRect(
        strip.x - 6,
        strip.y - 6,
        strip.w + 12,
        strip.h + 12,
      );
      g.lineStyle(2, 0xffffff, 0.35 + 0.5 * k).strokeRect(
        strip.x,
        strip.y,
        strip.w,
        strip.h,
      );
      continue;
    }
    const color = h.kind === "vent" ? 0xff7a3d : 0x9fefff;
    g.fillStyle(color, 0.12 + 0.25 * k).fillCircle(h.x, h.y, h.radius);
    g.lineStyle(3, color, 0.5 + 0.5 * k).strokeCircle(
      h.x,
      h.y,
      h.radius * (0.4 + 0.6 * k),
    );
    g.lineStyle(2, 0xffffff, 0.35 + 0.4 * k).strokeCircle(h.x, h.y, h.radius);
  }
}
/** A small spinning target: "this fighter is primed for a combo". */
export function drawComboMark(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  color: number,
  time: number,
  mine: boolean,
  /** Its presence (0..1) as it eases in or out. */
  lit = 1,
) {
  const spin = reducedMotion ? 0 : time / 380;
  const r = mine ? 11 : 9;
  const alpha = (mine ? 0.95 : 0.6) * lit;
  g.lineStyle(2.5, color, alpha).strokeCircle(x, y, r);
  g.fillStyle(0xffffff, alpha).fillCircle(x, y, 2.5);
  for (let k = 0; k < 4; k++) {
    const a = spin + (k * Math.PI) / 2;
    g.lineBetween(
      x + Math.cos(a) * (r - 3),
      y + Math.sin(a) * (r - 3),
      x + Math.cos(a) * (r + 5),
      y + Math.sin(a) * (r + 5),
    );
  }
}
