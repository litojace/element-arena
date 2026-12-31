/**
 * Scenes the owner has said yes to. A locked scene is a finished video: no
 * change to the engine or to another scene films it again, the join takes it as
 * it is. Its lock says which file that is and what was planned in it, so a
 * swapped file or a moved line or sound is found.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** A scene as it was shown for a yes. */
export interface ShownScene {
  scene: number;
  /** The code it was filmed by. */
  commit: string;
  /** Its video's name in the vault, how many frames it has, and its SHA-256. */
  video: string;
  frames: number;
  sha256: string;
  /** What was planned in it (`planStamp`). */
  plan: string;
}
export interface SceneLock extends ShownScene {
  /** The day of the owner's yes, as 2026-12-30. Without it the scene has
   *  passed the lead and the council, and waits for the owner. */
  yes?: string;
  /** Shots of it that may be filmed again: the video stays the scene until the
   *  owner says yes to the one with the new shots. */
  opened?: readonly number[];
}

/** Whether a lock keeps a shot of a scene from being filmed. */
export const keepsShot = (
  locks: readonly SceneLock[],
  scene: number,
  shot: number,
) =>
  locks.some((it) => it.scene === scene && !(it.opened ?? []).includes(shot));

const sha256 = (it: string | Buffer) =>
  createHash("sha256").update(it).digest("hex");
/** Its shots, lines and sounds, with their times. */
export const planStamp = (planned: unknown) =>
  sha256(JSON.stringify(planned)).slice(0, 16);

export const readLocks = (file: string): readonly SceneLock[] =>
  existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];

const told = (it: unknown) => `${JSON.stringify(it, null, 2)}\n`;
const shownFile = (vault: string, scene: number) =>
  join(vault, `scene-${String(scene).padStart(2, "0")}.json`);

/** Beside its video in the vault: what is locked is what was seen, however far
 *  the code has gone on by the day of the yes. */
export const writeShown = (vault: string, shown: Omit<ShownScene, "sha256">) =>
  writeFileSync(
    shownFile(vault, shown.scene),
    told({ ...shown, sha256: sha256(readFileSync(join(vault, shown.video))) }),
  );

const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** Locks what was last shown of a scene; without a day it waits for the
 *  owner's yes, which a second call writes down. Where shots of it were
 *  opened, the yes is for the video with the new ones, and takes the old
 *  one's place. */
export function addLock(
  file: string,
  vault: string,
  scene: number,
  yes?: string,
) {
  const locks = readLocks(file),
    before = locks.find((it) => it.scene === scene),
    reopened = Boolean(before?.opened?.length);
  if (before && (!yes || (before.yes && !reopened)))
    throw new Error(`Scene ${scene} is written down already`);
  if (yes !== undefined && !DAY.test(yes))
    throw new Error(`"${yes}" is no day of a yes, as 2026-12-30`);
  const shown: ShownScene = JSON.parse(
      readFileSync(shownFile(vault, scene), "utf8"),
    ),
    lock: SceneLock = { ...shown, ...(yes ? { yes } : {}) },
    faults = lockFaults(lock, vault, lock.plan);
  if (before && (before.sha256 === lock.sha256) === reopened)
    faults.push(
      reopened
        ? `Scene ${scene}: the vault still has the video from before its shots were opened`
        : `Scene ${scene}: the yes is for another video than the vault's`,
    );
  if (faults.length) throw new Error(faults.join("\n"));
  writeFileSync(
    file,
    told(
      [...locks.filter((it) => it !== before), lock].sort(
        (a, b) => a.scene - b.scene,
      ),
    ),
  );
  return lock;
}

/** What is wrong with a locked scene, if anything. */
export function lockFaults(lock: SceneLock, vault: string, plan: string) {
  const video = join(vault, lock.video),
    faults: string[] = [];
  if (!existsSync(video)) faults.push(`${video} is missing`);
  else if (sha256(readFileSync(video)) !== lock.sha256)
    faults.push(`${video} is not the video that was shown`);
  if (plan !== lock.plan)
    faults.push("its shots, lines or sounds were changed after the yes");
  return faults.map((it) => `Scene ${lock.scene}: ${it}`);
}
