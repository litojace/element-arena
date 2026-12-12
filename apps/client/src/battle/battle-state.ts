import type { ControlSides, ScreenRect } from "../raid-camera";
import type { AimSpec } from "../touch-aim";

/*
 * What the battle keeps between frames and layouts that several of
 * main.ts's jobs write (docs/code-health-plan.md, step C3): the battle
 * scene, its layout, the touch and pad controls, and the match's
 * performance report. Other modules read these as live imports; only the
 * setters below write them, each giving back the value it set, so a write
 * can be found by name and used where the old assignment was an
 * expression. `scene` and Phaser itself join them when ArenaScene moves
 * here (C3c).
 */

/** Script errors during the match, for its battle-perf report. */
export let matchErrors: number = 0;
export const setMatchErrors = (n: number) => (matchErrors = n);
/** One more script error (the window's error listeners). */
export const countMatchError = () => matchErrors++;

/** The battle quality's still background, as last applied (battle-still). */
export let battleStill: boolean | undefined = undefined;
export const setBattleStill = (value: boolean | undefined) =>
  (battleStill = value);

/** The canvas density the battle quality allowed last frame. */
export let battleDensity: number | undefined = undefined;
export const setBattleDensity = (value: number | undefined) =>
  (battleDensity = value);

/**
 * Our own work in the last frame (ms): Phaser's step from its start to the
 * end of rendering (createGame). In a long frame, short work means the
 * graphics chip set the pace (battle-perf FrameSample.work).
 */
export let frameWork: number | undefined = undefined;
export const setFrameWork = (value: number | undefined) => (frameWork = value);

/** The controller was used last (aim from the right stick, pad labels). */
export let usingPad: boolean = false;
export const setUsingPad = (value: boolean) => (usingPad = value);

/** The arena area under the PvP badge (scheduleBattleLayout keeps it). */
export let badgeClear: { left: number; right: number; bottom: number } | null =
  null;
export const setBadgeClear = (
  value: { left: number; right: number; bottom: number } | null,
) => (badgeClear = value);

/** The local fighter's skills' drag-to-aim specs (touch-aim.ts), by slot. */
export let aimSpecs: AimSpec[] = [];
export const setAimSpecs = (value: AimSpec[]) => (aimSpecs = value);

/** Phones in a raid: where the raid HUD ends, for the camera (game px). */
export let raidCameraHudBottom: number = 0;
export const setRaidCameraHudBottom = (value: number) =>
  (raidCameraHudBottom = value);

/** Phones: each touch control's box over the arena (game px), measured with
 * raidControlSides: a court-wide moment's warnings stay clear of them. */
export let raidControlBoxes: ScreenRect[] = [];
export const setRaidControlBoxes = (value: ScreenRect[]) =>
  (raidControlBoxes = value);

/** Phones: how far the joystick and the skill buttons reach in from each side
 * of the arena (game px). Measured when the battle is laid out
 * (keepControlSides, from fitRenderer and the touch layout), never in a frame
 * once the controls show. */
export let raidControlSides: ControlSides | undefined = undefined;
export const setRaidControlSides = (value: ControlSides | undefined) =>
  (raidControlSides = value);

/** Solo test mode: skills 1-3 cast as their EX version (free with No skill
 * cooldowns, a third of the meter otherwise). This device only. */
export let practiceEx = false;
export const setPracticeEx = (on: boolean) => (practiceEx = on);

/**
 * A solo start, confirmed with its tips on the Raids page, by room code:
 * that room's first briefing needs no "I'm ready" (owner, 6 Dec 2026:
 * straight into the fight). Party starts keep theirs, so nobody is
 * dragged in unready.
 */
export let soloBriefing = "";
export const setSoloBriefing = (code: string) => (soloBriefing = code);

/** Counts results shown: each one's celebration is timed from its own start. */
export let resultSerial = 0;
/** One more result shown: its number. */
export const nextResultSerial = () => ++resultSerial;
