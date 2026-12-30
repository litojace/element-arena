/**
 * Scenes the owner has said yes to. A locked scene is a finished video: no
 * change to the engine or to another scene films it again, the join takes it as
 * it is. Its lock says which file that is and what was planned in it, so a
 * swapped file or a moved line or sound is found.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export interface SceneLock {
  scene: number;
  /** The code it was filmed by. */
  commit: string;
  /** Its video's name in the vault, how many frames it has, and its SHA-256. */
  video: string;
  frames: number;
  sha256: string;
  /** What was planned in it (`planStamp`). */
  plan: string;
  /** The day of the owner's yes, as 2026-12-30. */
  yes: string;
}

const sha256 = (it: string | Buffer) =>
  createHash("sha256").update(it).digest("hex");
/** Its shots, lines and sounds, with their times. */
export const planStamp = (planned: unknown) =>
  sha256(JSON.stringify(planned)).slice(0, 16);

export const readLocks = (file: string): readonly SceneLock[] =>
  existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];

const DAY = /^\d{4}-\d{2}-\d{2}$/;
export function addLock(
  file: string,
  vault: string,
  lock: Omit<SceneLock, "sha256">,
) {
  const locks = readLocks(file);
  if (locks.some((it) => it.scene === lock.scene))
    throw new Error(`Scene ${lock.scene} is locked already`);
  if (!DAY.test(lock.yes))
    throw new Error(`"${lock.yes}" is no day of a yes, as 2026-12-30`);
  const whole = {
    ...lock,
    sha256: sha256(readFileSync(join(vault, lock.video))),
  };
  writeFileSync(
    file,
    `${JSON.stringify(
      [...locks, whole].sort((a, b) => a.scene - b.scene),
      null,
      2,
    )}\n`,
  );
}

/** What is wrong with a locked scene, if anything. */
export function lockFaults(lock: SceneLock, vault: string, plan: string) {
  const video = join(vault, lock.video),
    faults: string[] = [];
  if (!existsSync(video)) faults.push(`${video} is missing`);
  else if (sha256(readFileSync(video)) !== lock.sha256)
    faults.push(`${video} is not the video the owner said yes to`);
  if (plan !== lock.plan)
    faults.push("its shots, lines or sounds were changed after the yes");
  return faults.map((it) => `Scene ${lock.scene}: ${it}`);
}
